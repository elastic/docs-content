---
navigation_title: Architecture
description: Learn how {{serverless-full}} stores, indexes, searches, and scales your data, how this architecture affects the behavior of your projects, and which {{es}} topics Elastic manages for you.
applies_to:
  serverless:
products:
  - id: cloud-serverless
type: overview
---

# {{serverless-full}} architecture [serverless-architecture]

{{serverless-full}} runs {{es}} and {{kib}} on an architecture that Elastic designed for a fully managed service. Compute is separate from storage. Indexing is separate from search. Each project stores its data in the cloud provider's object storage, and search nodes keep recent and frequently queried data in a local cache. Elastic scales each part of the project to match your workload.

All {{serverless-short}} project types use this architecture: {{es-serverless}}, {{es}} {{vectordb}}, {{obs-serverless}}, and {{sec-serverless}}. The project types differ in how search capacity is sized and in which settings you can change.

Many differences between {{serverless-short}} and other deployment types come from this architecture. General {{es}} documentation describes topics such as node discovery, shard allocation, data tiers, and snapshots. These topics apply to clusters that you run yourself. To check how each topic applies to a project, refer to [{{es}} topics that Elastic manages](#serverless-architecture-managed).

The following diagram shows how data moves through a project:

:::{image} /deploy-manage/images/serverless-architecture.png
:alt: Clients send index requests to the indexing tier and search requests to the search tier of a project. The indexing tier persists data to object storage and sends new segments to the search tier. Object storage fills the search tier cache.
:::

## Indexing tier and search tier [serverless-architecture-tiers]

In an {{ech}} deployment or a self-managed cluster, the same nodes usually handle both indexing and search. In {{serverless-short}}, each project has two separate tiers of {{es}} nodes:

* **Indexing tier**: Receives documents, runs ingest pipelines, builds index segments, and writes your data to object storage.
* **Search tier**: Runs queries on your data. Search nodes keep a local cache of search-ready data.

Each tier has its own compute resources, so indexing load and search load don't compete for the same resources. Elastic scales each tier separately, based on that tier's workload.

To monitor each tier in {{es-serverless}} and {{es}} {{vectordb}} projects, use the [Indexing Tier](/deploy-manage/monitor/autoops/indexing-tier-view-autoops-serverless.md) and [Search Tier](/deploy-manage/monitor/autoops/search-tier-view-autoops-serverless.md) views in AutoOps. {{es-serverless}} projects are billed for each tier separately, as [Ingest VCUs and Search VCUs](/deploy-manage/cloud-organization/billing/elasticsearch-billing-dimensions.md#elasticsearch-billing-information-about-the-vcu-types-search-ingest-and-ml).

## How data is stored [serverless-architecture-object-storage]

Each project stores its indexed data in the cloud provider's object storage: Amazon S3, Google Cloud Storage, or Azure Blob Storage. Object storage holds the durable copy of your data. {{es}} nodes keep only part of the data on local disk, as working data or as a cache. Because the cloud provider replicates object storage within the region, {{es}} doesn't need replica shards to protect your data. For details, refer to [](/deploy-manage/production-guidance/availability-and-resilience/resilience-in-serverless.md).

New data moves through a project in the following order:

1. The indexing tier groups incoming writes over a 200 millisecond window, then persists them to object storage. {{es}} acknowledges a write request only after its data is persisted.
2. When an index refreshes, the indexing tier sends the new segments directly to the search tier. New documents become searchable without waiting for the segments to be written to object storage.
3. The indexing tier writes the new segments to object storage. Your data is already durable before this step, because {{es}} persisted each write before it acknowledged the request.

## How data is searched [serverless-architecture-search-cache]

Search nodes keep a local cache of your data on top of object storage. Data in this cache is considered *search-ready*. When a query needs data that isn't in the cache, the search tier fetches the missing segments from object storage in parallel. These queries take longer than queries on search-ready data.

Together, object storage and the cache form your project's [Search AI Lake](https://www.elastic.co/cloud/serverless/search-ai-lake). Because all data is stored in the same object storage, {{serverless-short}} doesn't use [data tiers](/manage-data/lifecycle/data-tiers.md). To control how long data is kept, use the [data stream lifecycle](/manage-data/lifecycle/data-stream.md).

All project types use the same search cache. They differ in how the amount of search-ready data is determined and in how search capacity is sized:

:::{include} /deploy-manage/deploy/elastic-cloud/_snippets/serverless-search-capacity-by-project-type.md
:::

Time series data is any document that has a mapped `@timestamp` field. For details, refer to [](/deploy-manage/deploy/elastic-cloud/project-settings.md#elasticsearch-manage-project-search-ai-lake-settings).

## How projects scale [serverless-architecture-autoscaling]

Elastic scales your project automatically. In each tier, Elastic can add or remove nodes, or change the size of nodes. Scaling decisions are based on metrics from each tier, such as CPU use, memory use, and workload signals from {{es}}. Short fluctuations in load don't trigger scaling.

* **Indexing tier**: Scales with your ingest rate and the volume of incoming data. Ingest pipelines and transforms add to indexing load. Each index also uses a small amount of memory, so the number of indices affects the indexing tier.
* **Search tier**: Scales differently by project type, as described in [How data is searched](#serverless-architecture-search-cache).

Adding capacity takes time. Some project-level limits also apply to keep projects stable, such as a [limit on the number of indices](/deploy-manage/deploy/elastic-cloud/differences-from-other-elasticsearch-offerings.md#elasticsearch-differences-serverless-index-size).

## Behavior to expect in your projects [serverless-architecture-behavior]

The following table describes behavior that results from this architecture, its cause, and what you can do about it:

| Behavior | Cause | What you can do |
| --- | --- | --- |
| A single indexing request takes longer than in {{ech}}. | The indexing tier batches writes and acknowledges each write only after it's persisted to object storage. | Use the [bulk API]({{es-serverless-apis}}operation/operation-bulk) and send requests from more concurrent clients. |
| Search latency increases during a sudden spike in search load. | Adding search capacity takes time. | In {{es-serverless}} projects, set [Minimum Search VCUs](/deploy-manage/deploy/elastic-cloud/project-settings.md#minimum-search-vcus) ahead of an expected peak. In {{es}} {{vectordb}} projects, increase [Search Power](/deploy-manage/deploy/elastic-cloud/project-settings.md#elasticsearch-manage-project-search-power-settings). |
| Queries on older time series data take longer than queries on recent data. | Older data is outside the search-ready window, so the search tier fetches it from object storage. | In {{es-serverless}} projects, increase the [Search Boost Window](/deploy-manage/deploy/elastic-cloud/project-settings.md#elasticsearch-search-boost-window). In {{obs-serverless}} and {{sec-serverless}} projects, contact Elastic Support. |
| A high number of indices increases resource use, even when the ingest rate doesn't change. | Each index uses memory on the indexing tier. | Use fewer, larger indices or data streams. For {{es-serverless}} projects, refer to [Indexing strategies](/deploy-manage/cloud-organization/billing/elasticsearch-billing-dimensions.md#elasticsearch-billing-indexing-strategies). |
| Some settings and APIs aren't available. | Elastic manages node sizing and cluster-level settings to keep projects stable. | Check the [available settings](/deploy-manage/deploy/elastic-cloud/differences-from-other-elasticsearch-offerings.md#elasticsearch-differences-serverless-settings-availability) and [available APIs](/deploy-manage/deploy/elastic-cloud/differences-from-other-elasticsearch-offerings.md#elasticsearch-differences-serverless-apis-availability). |
| You can't convert a deployment into a project, or a project into a different project type. | Projects and deployments store and run data differently. A project's type is fixed when you create the project. | Create a new project and [move your data](/deploy-manage/deploy/elastic-cloud/serverless.md#move-data-to-and-from-serverless). |

## {{es}} topics that Elastic manages [serverless-architecture-managed]

Many {{es}} topics apply only to clusters that you run yourself. If you read general {{es}} documentation, use the following table to check how each topic applies to a {{serverless-short}} project:

| Topic | In {{serverless-short}} |
| --- | --- |
| Hardware, node sizing, and node roles | Elastic sizes and scales the nodes in each tier. You don't choose hardware or node counts. |
| Node discovery and cluster formation | Elastic runs and connects the nodes in each project. |
| Shards, replicas, and shard allocation | Elastic manages sharding. Replicas aren't needed for durability. You can't set custom [routing](/deploy-manage/deploy/elastic-cloud/differences-from-other-elasticsearch-offerings.md#architectural-differences). |
| Data tiers and {{ilm}} | Not used. Use the [data stream lifecycle](/manage-data/lifecycle/data-stream.md) to control retention. |
| Snapshots and restore | Elastic backs up your projects. You can't take your own snapshots. To recover indices or data streams after an accidental deletion or update, use [data recovery](/deploy-manage/tools/data-recovery.md). For an emergency restore, [contact Elastic Support](/troubleshoot/index.md#contact-us). |
| Cross-cluster search and cross-cluster replication | Use [{{cps}}](/deploy-manage/cross-project-search-config.md) to search across projects in your organization. You can't use cross-cluster search between a deployment and a project. Cross-cluster replication isn't available yet. |
| Cluster-level and node-level settings | Elastic manages these settings. You can change some [index-level settings](/deploy-manage/deploy/elastic-cloud/differences-from-other-elasticsearch-offerings.md#elasticsearch-differences-serverless-settings-availability). |
| Upgrades | Projects are versionless. Elastic updates them continuously, and your connections and configurations are unaffected by updates. For details, refer to [How {{serverless-short}} works](/deploy-manage/deploy/elastic-cloud/serverless.md#how-serverless-works). |

For a feature-by-feature comparison with {{ech}}, refer to [](/deploy-manage/deploy/elastic-cloud/differences-from-other-elasticsearch-offerings.md).

## Learn more [serverless-architecture-learn-more]

* [Elastic's journey to build {{serverless-full}}](https://www.elastic.co/blog/journey-to-build-elastic-cloud-serverless): A 2025 blog post about how Elastic built and operates {{serverless-short}}.
* [Stateless: your new state of find with {{es}}](https://www.elastic.co/search-labs/blog/stateless-your-new-state-of-find-with-elasticsearch): A Search Labs blog post about the stateless architecture.
* [Serve more with Serverless](https://www.elastic.co/blog/elastic-serverless-architecture): The 2023 blog post that announced the {{serverless-short}} architecture. Feature availability has changed since this post was published. For current features, refer to [](/deploy-manage/deploy/elastic-cloud/differences-from-other-elasticsearch-offerings.md).
