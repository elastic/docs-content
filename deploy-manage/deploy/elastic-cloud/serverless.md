---
mapped_pages:
  - https://www.elastic.co/guide/en/serverless/current/index.html
  - https://www.elastic.co/guide/en/serverless/current/intro.html
applies_to:
  serverless:
products:
  - id: cloud-serverless
type: overview
---

# {{serverless-full}}

{{serverless-full}} lets you run {{es}}, {{vectordb}}, {{observability}}, and Security as fully managed serverless projects - no cluster management, no need to manage underlying infrastructure, no upgrades. Elastic manages the infrastructure so you can focus on your data.


## How {{serverless-short}} works [how-serverless-works]

In {{serverless-short}}, the resource you work with is a _project_, and each project is dedicated to a single use case. Projects belong to an {{ecloud}} organization, where users, roles, and billing are managed.

Serverless projects use the core components of the {{stack}}, such as {{es}} and {{kib}}, and are based on an architecture that decouples compute and storage. Search and indexing operations are separated, which offers high flexibility for scaling your workloads while ensuring a high level of performance. To learn how projects store, index, search, and scale your data, refer to [](/deploy-manage/deploy/elastic-cloud/serverless-architecture.md).

Rather than provisioning resources as needed, {{serverless-short}} scales to your actual usage in real time, so you don't size resources for peak load.

{{serverless-short}} projects are versionless and continuously updated by Elastic, so you don't need to select a {{stack}} version or plan an upgrade. Your connections and configurations are unaffected by updates, and API versioning and quality testing keep your clients compatible. Although the `GET /` root API returns a version number, it is used as a [client compatibility version](/deploy-manage/deploy/elastic-cloud/differences-from-other-elasticsearch-offerings.md#elasticsearch-differences-serverless-version-reporting).

Setup is quick. You sign up for a trial or log in to an existing organization, then create a project in the {{ecloud}} console, and your project is ready in minutes. 

:::{admonition} Not sure which deployment type fits your needs?
Compared to [{{ech}}](/deploy-manage/deploy/elastic-cloud/cloud-hosted.md), [{{ece}}](/deploy-manage/deploy/cloud-enterprise.md), [{{eck}}](/deploy-manage/deploy/cloud-on-k8s.md), and [self-managed clusters](/deploy-manage/deploy/self-managed.md), you don't need to make infrastructure decisions in {{serverless-short}}: there are no node counts, hardware profiles, or {{stack}} versions to select, and no upgrades or snapshots to perform. In exchange, some cluster-level capabilities are unavailable in {{serverless-short}}, such as [{{es}} authentication realms](/deploy-manage/users-roles/cluster-or-deployment-auth/authentication-realms.md), user-initiated snapshots, and custom plugins.

To compare {{serverless-short}} against every other deployment type, review the [detailed deployment comparison](/deploy-manage/deploy/deployment-comparison.md). If you're choosing between {{ech}} and {{serverless-short}} specifically, [compare their core features and capabilities](/deploy-manage/deploy/elastic-cloud.md#general-what-is-serverless-elastic-differences-between-serverless-projects-and-hosted-deployments-on-ecloud), then review the [feature-level comparison](/deploy-manage/deploy/elastic-cloud/differences-from-other-elasticsearch-offerings.md) to check the specific features you depend on.
:::

### Benefits of {{serverless-short}} projects [_benefits_of_serverless_projects]

**Management free:** Elastic manages the underlying Elastic cluster, so you can focus on your data. With serverless projects, Elastic is responsible for automatic upgrades, data backups, and [resilience and business continuity](/deploy-manage/production-guidance/availability-and-resilience/resilience-in-serverless.md).

**Autoscale:** To meet your performance requirements, the system automatically adjusts to your workloads. For example, when you have a short-term spike on the data you ingest, more resources are allocated for that period of time. When the spike is over, the system uses less resources, without any action on your end. Some project-level limits apply to ensure performance and stability, including a [limit on the number of indices per project](/deploy-manage/deploy/elastic-cloud/differences-from-other-elasticsearch-offerings.md#elasticsearch-differences-serverless-index-size) that can be adjusted by request.

**Optimized data storage:** Your data is stored in cost-efficient, general storage. A cache layer is available on top of the general storage for recent and frequently queried data that provides faster search speed. The size of the cache layer and the volume of data it holds depend on [settings](/deploy-manage/deploy/elastic-cloud/project-settings.md) that you can configure for each project.

**Dedicated experiences:** All serverless solutions are built on the Elastic platform and include the core capabilities of the {{stack}}. They also each offer a distinct experience and specific capabilities that help you focus on your data, goals, and use cases.

**Pay per usage:** Each serverless project type includes product-specific and usage-based pricing.

**Data and performance control**. Control your project data and query performance against your project data.
  * **Data:** Choose the data you want to ingest and the method to ingest it. By default, data is stored indefinitely in your project, and you define the retention settings for your data streams.
  * **Performance:** For granular control over costs and query performance against your project data, serverless projects come with a set of predefined settings you can edit.


## Deploy a {{serverless-short}} project [deploy-a-serverless-project]

This section covers the tasks you perform to create, configure, and manage serverless projects. Start with the following steps to get a project running, then use the configuration pages to tune the project to your workload.

### Get started [get-started]

Choose the project type that matches your use case, select a feature tier if your project type has one, create the project, then connect to it.

::::::{stepper}

:::::{step} Choose a project type

Each {{serverless-short}} project is purpose-built for a specific use case. {{es}}, Observability, and Security projects correspond to the same [solutions](/solutions/index.md) available on other deployments; {{es}} {{vectordb}} is an additional {{serverless-short}}-only project type.

| Project type | Use case | What you get |
| --- | --- | --- |
| [{{es-serverless}}](/solutions/elasticsearch-solution-project.md) | You're building search-powered applications and want to define your own mappings, index settings, and queries | Search and analytics across structured data, logs, metrics, documents, and vectors, with UI tools such as Agent Builder and query rules |
| [{{es}} {{vectordb}}](/solutions/vector-database.md) | You're building semantic search, RAG, or other AI-powered retrieval on embeddings | Built-in models and vector-optimized defaults, plus compressed vector storage and pricing that follows storage and reserved search capacity rather than query volume |
| [{{obs-serverless}}](/solutions/observability.md) | You're monitoring the health and performance of your own applications and infrastructure | Logs, metrics, traces, and APM data with prebuilt dashboards, SLOs, and alerting |
| [{{sec-serverless}}](/solutions/security.md) | You're detecting, investigating, and responding to security threats | SIEM with prebuilt and custom detection rules, dashboards, and investigation tools. Endpoint protection and cloud protection are optional add-ons |

::::{tip}
Not sure which to choose? Start with the {{es}} solution for general-purpose search and analytics if you don't need the additional features of {{product.observability}}, {{product.security}}, or the preconfigured defaults of {{es}} {{vectordb}}.
::::

:::::

:::::{step} Choose a feature tier

{{obs-serverless}} and {{sec-serverless}} projects have feature tiers. The tier determines which capabilities are available and how the project is billed. Compare the [{{observability}} tiers](/solutions/observability/observability-serverless-feature-tiers.md) and the [Security tiers](/solutions/security/security-serverless-feature-tiers.md) before you create the project. You can change the tier later in [project settings](/deploy-manage/deploy/elastic-cloud/project-settings.md#project-features-add-ons).

:::::

:::::{step} Create your project

[Create a serverless project](/deploy-manage/deploy/elastic-cloud/create-serverless-project.md) in the {{ecloud}} console, either as part of a free trial or in an existing organization.

You choose the cloud provider and a [region](/deploy-manage/deploy/elastic-cloud/regions.md) during setup, which is the geographic location of the data center that hosts your project. The region determines where your data resides and affects latency relative to your clients, data sources, and other connected services. You cannot change the region after the project is created.

A project's type is fixed after you create it, but you can create as many projects as you need. That means you can create one project of each type to [evaluate](/get-started/evaluate-elastic.md) them side by side, then delete the ones you don't keep.

:::::

:::::{step} Connect to your project

To send data to your project or query it from your own applications, point your clients, tools, and data shippers at it. Find your [project connection details](/deploy-manage/deploy/elastic-cloud/find-connection-details-serverless.md): the {{es}} endpoint and an API key, which together authenticate every request. {{serverless-short}} does not support username and password authentication for these connections.

:::::

::::::

### Configure and manage your project

Review these pages to learn about the settings you can control and the tools you can use to manage projects at scale.

* [](/deploy-manage/deploy/elastic-cloud/regions.md): Check which AWS, Azure, and GCP regions are currently available for serverless projects.
* [](/deploy-manage/deploy/elastic-cloud/project-settings.md): Configure project settings, feature tiers, tags, and connection aliases. These settings are your main controls over data retention, query performance, and cost.
* [](/deploy-manage/deploy/elastic-cloud/manage-serverless-projects-using-api.md): Create and manage projects programmatically with the [{{serverless-full}} API]({{cloud-serverless-apis}}), for provisioning at scale or as part of your own automations. Calls are authenticated with an [{{ecloud}} API key](/deploy-manage/api-keys/elastic-cloud-api-keys.md).
* [](/deploy-manage/deploy/elastic-cloud/tools-apis.md): Find the APIs, clients, and tools available to your project, including the {{es}} and {{kib}} {{serverless-short}} APIs and Terraform provisioning.

## Move data to and from {{serverless-short}} [move-data-to-and-from-serverless]

If you already have an Elastic cluster or deployment, and you want to move to {{serverless-short}}, then you can migrate your data.

Because versioned {{stack}} clusters and deployments use a different architecture from {{serverless-short}}, you can't convert directly to a {{serverless-short}} project. Instead, you can migrate your documents into a new project. [Other types of data](/manage-data/migrate.md#migration-data-types) need to be recreated in your project.

* [](/manage-data/migrate/migrate-data-using-reindex-api.md): Copy documents into a project with the [reindex API]({{es-serverless-apis}}operation/operation-reindex), using your existing deployment as the remote source.
* [](/manage-data/migrate/migrate-with-logstash.md): Move data to and from {{serverless-short}} projects using {{ls}} with {{es}} input and output plugins.


## Operate and secure your projects

After you create your project, review the following sections to learn how to administer, secure, and monitor your project, optimize it for performance and cost, and get support.

### Billing and pricing

The dimensions you're charged for depend on the project type and feature tier you select, so review the billing dimensions for your project type to understand what drives your costs.

* [](/deploy-manage/cloud-organization/billing/serverless-project-billing-dimensions.md): Learn about the usage dimensions you're charged for so you can estimate cost and control usage.
* Pricing for [{{es-serverless}}](https://www.elastic.co/pricing/serverless-search), [{{es}} {{vectordb}}](https://cloud.elastic.co/pricing/serverless?s=vectordb), [{{observability}}](https://www.elastic.co/pricing/serverless-observability), and [{{sec-serverless}}](https://www.elastic.co/pricing/serverless-security).
* [](/deploy-manage/monitor/autoops/autoops-for-serverless.md): Monitor usage patterns and billing dimensions in your project.

### Secure and control access

Control who can reach your organization and projects, from user accounts and programmatic access through to network-level restrictions.

* [](/deploy-manage/cloud-organization.md): Learn how your projects, members, and account settings are grouped under one {{ecloud}} organization.
* [](/deploy-manage/users-roles/cloud-organization.md): Learn how user access works in your organization, including invitations, roles, and SSO. Users are authenticated at the organization level, because {{serverless-short}} does not support [{{es}} authentication realms](/deploy-manage/users-roles/cluster-or-deployment-auth/authentication-realms.md).
* [](/deploy-manage/users-roles/serverless-custom-roles.md): Create project-level roles for more tailored access.
* [](/deploy-manage/api-keys/serverless-project-api-keys.md): Authenticate applications, service accounts, and automation against a single project's APIs.
* [](/deploy-manage/api-keys/elastic-cloud-api-keys.md): Authenticate against organization-level APIs, or create one key that spans multiple projects. These keys are required for the {{serverless-full}} API and for {{cps}}.
* [](/deploy-manage/app-connections.md): Let users authorize external applications to act on their behalf with OAuth 2.1, instead of static API keys. Currently supported for MCP clients connecting to the {{agent-builder}} MCP server.
* [](/deploy-manage/security/ip-filtering-cloud.md): Limit how your projects can be accessed by IP address.
* [](/deploy-manage/security/private-connectivity.md): Connect to your projects over your cloud provider's private network. Projects support AWS PrivateLink, Azure Private Link, and GCP Private Service Connect.
* [](/deploy-manage/cross-project-search-config.md): Set up {{cps}} so projects in your organization can search each other's data, and control the scope and access of those searches.
* [Browser access requirements](/deploy-manage/deploy/elastic-cloud.md#browser-access): Allow required domains, including `kibana.estccdn.com`. If this domain is blocked, {{kib}} might appear as a blank page.
* [Elastic Trust Center](https://www.elastic.co/trust): Compliance and privacy standards for the Elastic platform.

### Monitor and get support

Elastic operates and monitors the infrastructure behind your project, so your own monitoring focuses on project usage, performance, and service availability rather than cluster internals.

* [](/deploy-manage/monitor/autoops/autoops-for-serverless.md): View health, performance, and usage data for your project.
* [](/deploy-manage/cloud-organization/service-status.md): Check current availability and subscribe to updates when a cloud region is affected.
* [Raise a support case](/troubleshoot/index.md#contact-us): Raise a case for your subscription as you do today. In the body of the case, mention you are working with a {{serverless-short}} project.
Elastic backs up your projects and is responsible for business continuity, so you are unable to request project backups or take your own snapshots. If you experience data loss or corruption, you can request an emergency restore by [contacting Support](/troubleshoot/index.md#contact-us).

## Learn more

Use these resources to go deeper on how {{serverless-short}} is built, what's planned, and how projects compare to other deployment types.

* [](/deploy-manage/deploy/elastic-cloud/serverless-faq.md): Find answers to common questions about pricing, regions, moving data, backups, authentication, converting between project types, and support.
* [](/deploy-manage/deploy/elastic-cloud/serverless-architecture.md): Learn how projects store, index, search, and scale your data, and which {{es}} concepts Elastic manages for you.
* [{{serverless-full}} architecture blog](https://www.elastic.co/blog/elastic-cloud-serverless): More background on the product and architecture.
* [{{serverless-full}} roadmap](https://github.com/orgs/elastic/projects/2066/views/2?sliceBy%5Bvalue%5D=Serverless&filterQuery=): Upcoming features.
