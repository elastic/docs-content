---
navigation_title: Limitations
description: What Streams can't do yet when it ingests, processes, and routes data before Elasticsearch, from delivery and monitoring to sources and destinations.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Streams limitations

Ingesting, processing, and routing data before it reaches {{es}}, with sources, pipelines, routers, and destinations on the Streams Map, is new, and some capabilities are incomplete. This page lists what to expect, so you can decide what to send through a stream and what to keep on your existing path. For data you rely on, keep your current ingest path in place and send a copy to a source.

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

For how the building blocks fit together, refer to [How Streams works](get-started/how-streams-work.md). For problems with a stream you've already built, refer to [Troubleshoot Streams](troubleshooting.md).

## Availability [streams-limitations-availability]

The preview is limited in where it runs and in what you can rely on:

* Ingesting, processing, and routing data before it reaches {{es}} is available on {{serverless-full}} {{es}}, Observability, and Security projects only, and Elastic enables it per project. Refer to [Availability](index.md#streams-availability).
* Features and the API can change without notice, including in ways that aren't backward compatible. The processors, source types, and destination types are all experimental.
* Classic streams aren't migrated into the new model. They keep working as before and don't appear on the Streams Map. Refer to [Streams Map and classic streams compared](index.md#streams-map-and-classic).

## Data handling [streams-limitations-data]

These limitations affect whether, and how many times, a record reaches its destination:

* Delivery is best effort. If an Elastic-managed collector restarts while data is buffered, that data is lost. If a destination rejects data, those records are dropped once its retries are exhausted, and the failing destination doesn't block the stream. Refer to [When a destination can't store data](destinations.md#streams-destinations-cant-store).
* Duplicates are possible. When Streams retries a failed write, records that were already stored can be stored again. Metrics written to time series data streams are deduplicated by {{es}}. Logs and traces aren't, unless the documents carry their own `_id`.
* A source acknowledges data as soon as it's accepted, before processing and delivery finish. A shipper isn't told when its data is dropped later.
* Records that a source accepts while it isn't connected to a destination are dropped. They aren't kept for a destination you connect later.
* Changes you save apply to live data immediately. There's no way to test a processor or a routing rule against sample data, no draft mode, and no version history.
* Processing is stateless and per record. Multi-line assembly, for example of stack traces, has to happen in the shipper.

## Monitoring [streams-limitations-monitoring]

The Streams Map tells you whether data flows, but not much more. For the details and the reasons, refer to [What isn't reported](monitor-streams.md#streams-monitor-not-reported).

* Statistics are limited to a rate per node and, on pipeline and destination nodes, an average duration.
* Only a destination's authentication and authorization failures are reported. Records a processor dropped, records that matched no routing rule, requests a source refused, and other destination rejections aren't counted.
* There's no end-to-end latency figure for a stream.
* Router nodes show no statistics per rule.
* A source that isn't connected to any destination still accepts records and drops them, and its node still shows a rate.
* There's no alerting on stream health.

## Sources [streams-limitations-sources]

These limitations affect what a source can receive, and from which shippers:

* Source types are **OTLP endpoint**, **Prometheus Remote Write**, and **Managed _bulk**. There's no syslog, TCP, Fluent Forward, generic HTTP, Kinesis Firehose, or Kafka source.
* Sources don't pull data. Sources that poll S3 buckets, HTTP APIs, or other systems aren't available.
* A source accepts only the signals selected when it's created, and its type and name can't be changed afterwards.
* OTLP is accepted over HTTP only. OTLP over gRPC isn't supported.
* A Prometheus Remote Write source accepts Remote Write 1.0 only. Remote Write 2.0 isn't supported.
* A Managed _bulk source accepts only `create` actions, and only for index names that start with `logs-`, `metrics-`, or `traces-`. Refer to [What the source accepts](sources/elasticsearch-bulk.md#streams-bulk-source-accepts).
* Logstash can't send to a Managed _bulk source, Beats and standalone {{agent}} are expected to fail the same way, and Fleet-managed {{agent}} can't send to any source. OpenTelemetry Collectors, including {{agent}} in OpenTelemetry mode, and Prometheus servers can.
* Your project's existing managed OTLP and bulk endpoints, the ones that integrations and {{agent}} policies use, don't appear on the Streams Map, and the data they receive can't be processed or routed with Streams.

For what each source type accepts, refer to [Sources](sources.md).

## Processing [streams-limitations-processing]

These limitations affect what a pipeline can do to a record:

* The processors are limited to those listed in [Available processors](processors/index.md#streams-processors-available), and the list can change without a {{kib}} release.
* There are no dedicated parsing processors, such as Grok, Dissect, JSON, key-value, CSV, or date parsing, and no enrichment processors, such as GeoIP or lookups. For parsing, write OTTL statements in a [Transform](processors/transform.md) processor, for example with `ParseJSON` or `ExtractPatterns`.
* Processor conditions and Transform statements are written in OpenTelemetry Transformation Language (OTTL) in a free-text field, with no autocompletion. You need to know OTTL syntax and the OTLP data model to write them. Refer to [Fields and conditions](fields-and-conditions.md).
* {{es}} ingest pipelines and integration pipelines can't run inside a Streams pipeline. They still run in {{es}} when the data is indexed, after Streams.

For what the processors do, refer to [Process data](process-data.md).

## Routing [streams-limitations-routing]

These limitations affect what a router can do with a record:

* Each routing rule sends to one target. You can draw one line from a rule on the Map.
* A copy rule needs a condition, and only the last rule, the default move rule, can have none. The routing panel accepts a copy rule without a condition, but the save then fails. Refer to [How routing rules work](route-data.md#streams-route-rules).
* Rules can't be named. They're labeled by position, so the label changes when you reorder them. Refer to [Read the Map](streams-map.md#streams-map-read).
* Deleting a destination deletes every routing rule whose only target it was, without listing the rules in the confirmation. Refer to [Manage destinations](destinations.md#streams-destinations-manage).
* Records that match no rule are dropped.
* There's no discard destination. To drop data on purpose, filter it out with a [Filter](processors/filter.md) processor or leave it unmatched.
* Routing rules can be viewed only on the Map, router by router. There's no list of all routing rules in the project.

For how routing works, refer to [Route data](route-data.md).

## Destinations [streams-limitations-destinations]

These limitations affect where data can go and what you can change after creating a destination:

* Destination types are **Local Elasticsearch**, **Remote Elasticsearch**, and **External storage**, which writes to Amazon S3. Other object stores, such as Azure Blob Storage and Google Cloud Storage, aren't available.
* Destinations can't be edited after you create them. Refer to [Manage destinations](destinations.md#streams-destinations-manage).
* In Automatic mode, a destination writes only to data streams that match `logs-*-*`, `metrics-*-*`, and `traces-*-*`. Write patterns can narrow this, but the signal prefix is fixed, and index names can't be built from field values.
* In Fixed index per signal mode, you enter a dataset and a namespace for logs, metrics, and traces, not an arbitrary index name. Refer to [Data stream names by mode and source](destinations/elasticsearch.md#streams-es-destination-names).
* Remote Elasticsearch destinations must be {{ecloud}} deployments, {{ech}} on 9.5.0 or later or {{serverless-short}}, at an `https://` endpoint on an Elastic Cloud domain. Self-managed clusters are rejected, and a deployment behind traffic filters or private link isn't reachable from Streams. Refer to [Before you begin](destinations/remote-elasticsearch.md#streams-remote-es-prereqs).
* Amazon S3 destinations write newline-delimited JSON only. Parquet isn't available.
* Remote Elasticsearch and Amazon S3 destinations don't list what they've written. Check for the data on the remote side.
* The index details that a Local Elasticsearch destination opens are read-only. To change retention, mappings, or ingest pipelines, select **Manage in Stack Management** or use classic streams.

For what each destination type accepts and how it's set up, refer to [Destinations](destinations.md), [Remote Elasticsearch destination](destinations/remote-elasticsearch.md), and [Amazon S3 destination](destinations/s3.md).

## Operations and access control [streams-limitations-operations]

These limitations affect how you operate Streams and who can change it:

* A project has one Streams configuration, shared by all {{kib}} spaces. Separate configurations per space or team aren't available.
* Everyone with the **All** privilege edits that one configuration, and the last save overwrites earlier ones. Coordinate edits with your team.
* Creating sources and Local Elasticsearch destinations requires {{es}} privileges on your user account, because Streams creates their API keys on your behalf and a key can't hold a privilege its creator lacks. The **Streams V2** feature privilege on its own isn't enough. The **Admin** role has what's needed. Refer to [Privileges and API keys](security.md#streams-security-view-edit).
* There's no public API for sources, pipelines, routers, and destinations, and no export or import of the configuration. The Streams APIs that exist manage classic streams.
