---
navigation_title: Compare Cloud Hosted and Serverless
mapped_pages:
  - https://www.elastic.co/guide/en/serverless/current/elasticsearch-differences.html
applies_to:
  serverless:
  deployment:
    ess:
products:
  - id: cloud-serverless
---

# Compare {{ech}} and Serverless [elasticsearch-differences]

This guide compares {{ech}} deployments with {{serverless-full}} projects, highlighting key features and capabilities across different project types. Use this information to understand what's available in each deployment option or to plan migrations between platforms.

:::{note}
The following information reflects our strategic goals, plans and objectives and includes estimated release dates, anticipated features and functions, and proposed descriptions for commercial features. All details are for information only and are subject to change in our discretion. Information might be updated, added, or removed from this document as features or products become available, canceled, or postponed.
:::

## Architectural differences

{{serverless-full}} takes a fundamentally different approach to running the {{stack}} compared to {{ech}}:

| **Functionality** | {{ech}} | {{serverless-full}} |
|--------|----------------------|--------------------------|
| **Management model** | Self-service infrastructure | Fully managed service |
| **Project organization** | Single deployments with multiple capabilities | Separate projects for {{es}}, {{es}} {{vectordb}}, Observability, and Security |
| **Scaling** | Manual or automated with configuration | Fully automated |
| **Infrastructure decisions** | User manages capacity | Automatically managed by Elastic |
| **Pricing model** | Based on provisioned resources | Based on usage |
| **Cloud providers** | AWS, Azure, GCP  | AWS, Azure, GCP |
| **Upgrades** | User-controlled timing | Automatically performed by Elastic |
| **User management** | Elastic Cloud-managed and deployment-local users | Elastic Cloud-managed users only. Serverless users are managed at the organization level with SAML authentication support. |
| **Backups** | User-managed with Snapshot & Restore | Automatically backed up by Elastic.<br><br>In case of data loss or corruption, you can request an emergency restore by [contacting Support](/troubleshoot/index.md#contact-us). |
| **Solutions** | Full {{stack}} per deployment | Single solution per project |
| **Cross-origin resource sharing (CORS)** | Supported | Not available. Browser-based applications must route requests through a backend proxy server. |

In Serverless, Elastic automatically manages:

* Cluster scaling and optimization
* Node management and allocation
* Shard distribution and replication
* Resource utilization and monitoring
* High availability and disaster recovery strategies

Because Elastic fully manages sharding, several shard-related operations, including custom routing, are not supported. You can't set a `routing` value on document or search requests, and you can't create indices that require routing with the [`_routing` field](elasticsearch://reference/elasticsearch/mapping-reference/mapping-routing-field.md). This applies to all {{serverless-short}} project types.

For what these differences mean feature by feature, refer to [Compare features](#elasticsearch-differences-serverless-infrastructure-management).

## Plan a migration to {{serverless-short}} [plan-migration-to-serverless]

Moving from {{ech}} to {{serverless-short}} is not an in-place conversion. Create one or more {{serverless-short}} projects, move supported data and configuration, and then direct your applications and ingestion to the destination projects.

Use the comparison tables on this page to identify features, APIs, and settings that you need to adapt. Then follow [Migrate to {{serverless-full}}](migrate-to-serverless.md) to plan the migration, select a data transfer method, move configuration, update applications, and validate the destination projects.

## Compare features [elasticsearch-differences-serverless-infrastructure-management]

$$$elasticsearch-differences-serverless-feature-categories$$$
$$$elasticsearch-differences-serverless-features-replaced$$$
$$$elasticsearch-differences-serverless-feature-planned$$$

### Shared platform capabilities [core-platform-capabilities]

These tables compare {{ech}} deployments and {{serverless-short}} projects for core capabilities that behave the same way across all {{serverless-short}} project types, grouped into [platform and operations](#platform-and-operations), [indexing, search, and analysis](#indexing-search-and-analysis), and [alerting, reporting, and AI](#alerting-and-ai). A few of these capabilities are unavailable in specific project types, as noted in the tables. For capabilities that are specific to an Elastic solution, refer to the table for your solution or project type.

#### Platform and operations [platform-and-operations]

These capabilities cover identity and access, security and networking, infrastructure and scaling, monitoring, and backups.

| **Feature**  | {{ech}} | Serverless projects| Notes  |
|----------|----------------------|--------------------|--------|
| **[API keys](/deploy-manage/api-keys.md)** | ✅ | ✅ | Available across {{ech}} and Serverless using deployment/project and cloud API key types. |
| **Audit logging** | ✅ | ✅ | Available in {{ech}} through [Stack audit logging](/deploy-manage/monitor/stack-audit-logging.md) and the [{{ecloud}} audit trail](/deploy-manage/monitor/cloud-audit-trail.md) ({{fedramp-mod}} only), and in {{serverless-short}} through the [Serverless audit trail](/deploy-manage/monitor/log-delivery/audit-trail.md) |
| **Authentication and SSO** | Deployment-level [authentication realms](/deploy-manage/users-roles/cluster-or-deployment-auth/authentication-realms.md) and organization-level [SAML SSO](/deploy-manage/users-roles/cloud-organization/configure-saml-authentication.md) | Organization-level [user management](/deploy-manage/users-roles/cloud-organization/manage-users.md) and [SAML SSO](/deploy-manage/users-roles/cloud-organization/configure-saml-authentication.md) | Serverless does not provide deployment-level realm configuration. |
| **BYO-Key for encryption at rest** | ✅ | **Planned** | Anticipated in a future release; data in Serverless is stored on cloud-provider encrypted object storage |
| **Cloud provider support** | - AWS <br>- GCP <br>- Azure | - AWS <br>- Azure <br>- GCP | - [{{ech}} regions](cloud://reference/cloud-hosted/regions.md)<br>- [Serverless regions](/deploy-manage/deploy/elastic-cloud/regions.md) |
| **Cluster scaling** | Manual with autoscaling option | Managed | Automatic scaling eliminates capacity planning - [Learn more](https://www.elastic.co/blog/elastic-serverless-architecture) |
| **Custom ML nodes** | ✅ | ✅ (partial) | Custom models on ML nodes are not available in {{vectordb}} projects. |
| **Custom roles** | ✅ | ✅ | Managed through [{{ecloud}} roles](/deploy-manage/users-roles/cloud-organization/user-roles.md) and [{{serverless-short}} custom roles](/deploy-manage/users-roles/serverless-custom-roles.md). |
| **Deployment health monitoring** | [AutoOps](/deploy-manage/monitor/autoops.md) or monitoring cluster | Managed by Elastic | - No monitoring cluster required <br>- Automatically handled by Elastic |
| **Deployment model** | Single deployments with multiple solutions | Separate projects for specific use cases | Fundamental architectural difference - [Learn more](https://www.elastic.co/blog/elastic-serverless-architecture) |
| **Deployment monitoring** | [AutoOps](/deploy-manage/monitor/autoops.md) or monitoring cluster | Managed by Elastic <br><br> [AutoOps](/deploy-manage/monitor/autoops/autoops-for-serverless.md) is also available | Elastic automatically monitors Serverless projects, but you can additionally use AutoOps to [monitor usage patterns and resource consumption](/deploy-manage/monitor/autoops/autoops-for-serverless.md#how-autoops-monitors-your-serverless-short-project).|
| **Hardware configuration** | Limited control | Managed | Hardware choices are managed by Elastic |
| **High availability** | ✅ | ✅ | Automatic resilience. [Learn more](/deploy-manage/production-guidance/availability-and-resilience/resilience-in-serverless.md) |
| **[Native realm authentication](/deploy-manage/users-roles/cluster-or-deployment-auth/native.md)** | ✅ | ❌ | {{serverless-short}} does not support {{es}} authentication realms. User authentication is managed at the [organization level](/deploy-manage/users-roles/cloud-organization.md). |
| **Network security** | ✅ [IP filtering](/deploy-manage/security/ip-filtering-cloud.md)<br><br>✅ [Private connectivity](/deploy-manage/security/private-connectivity.md) (VPCs, PrivateLink)<br><br>✅ [Published static IPs](/deploy-manage/security/elastic-cloud-static-ips.md) | ✅ [IP filtering](/deploy-manage/security/ip-filtering-cloud.md)<br><br>✅ [Private connectivity](/deploy-manage/security/private-connectivity.md) (VPCs, PrivateLink)<br><br>❌ Published static IPs | For Observability projects, private connectivity requires [Observability Complete](/solutions/observability/observability-serverless-feature-tiers.md).<br><br>For Security projects, private connectivity requires [Security Analytics Complete](/solutions/security/security-serverless-feature-tiers.md).<br><br>{{serverless-short}} does not offer public static IP lists. Use private connectivity where supported. |
| **Node management** | User-controlled | Managed | No node configuration access by design |
| **Repository management** | ✅ | Managed | Automatically managed by Elastic |
| **Role-based access control** | ✅ | ✅ | In Serverless, RBAC is managed at organization level with optional project custom roles. |
| **Shard management** | User-configurable | Managed by Elastic | No manual shard allocation in Serverless |
| **[Snapshot/restore](/deploy-manage/tools/snapshot-and-restore.md)** | ✅ User-managed | Managed by Elastic<br><br>**Planned** for user-initiated snapshots | Serverless backups are managed by Elastic, as described in [Architectural differences](#architectural-differences). User-initiated snapshots are anticipated in a future release. |

#### Indexing, search, and analysis [indexing-search-and-analysis]

These capabilities cover how data is ingested, stored, replicated, queried, and managed across its lifecycle.

| **Feature**  | {{ech}} | Serverless projects| Notes  |
|----------|----------------------|--------------------|--------|
| **Behavioral analytics** | ❌ (deprecated in 9.0) | ❌ | Not available in Serverless |
| **[Bulk indexing](https://www.elastic.co/docs/deploy-manage/production-guidance/optimize-performance/indexing-speed#_use_bulk_requests)** | ✅ | ✅ | The baseline write latency in Serverless is 200ms.[^1^](#footnote-1) |
| [**Clone index API**]({{es-apis}}operation/operation-indices-clone) | ✅ | **Planned** | Anticipated in a future release |
| **[Cross-cluster replication](https://www.elastic.co/docs/deploy-manage/tools/cross-cluster-replication)** | ✅ | **Planned** | Anticipated in a future release |
| $$$elasticsearch-differences-custom-plugins-and-bundles$$$ **Custom plugins and bundles** | ✅ | ✅ [Core analysis plugins](elasticsearch://reference/elasticsearch-plugins/analysis-plugins.md#_core_analysis_plugins) (bundled)<br><br>❌ Custom plugin/bundle uploads are not supported<br><br>❌ Custom dictionaries for [language analyzers](elasticsearch://reference/text-analysis/analysis-lang-analyzer.md) are not supported | {{serverless-short}} supports [managed synonym sets and inline rules](#elasticsearch-differences-synonyms) without custom bundles. |
| **Custom routing ([`_routing`](elasticsearch://reference/elasticsearch/mapping-reference/mapping-routing-field.md))** | ✅ | ❌ | Elastic fully manages sharding in {{serverless-short}}, so you can't set custom `routing` values or require routing on an index. |
| **Data lifecycle management** | - [ILM](/manage-data/lifecycle/index-lifecycle-management.md) <br>- [Data stream lifecycle](/manage-data/lifecycle/data-stream.md) | [Data stream lifecycle](/manage-data/lifecycle/data-stream.md) only | - No data tiers in Serverless <br>- Optimized for common lifecycle management needs |
| [**Content crawlers**](/solutions/security/get-started/content-crawlers.md) | ✅ | ✅ | Formerly known as connectors or content connectors |
| [**Elasticsearch for Apache Hadoop**](https://www.elastic.co/elasticsearch/hadoop) | ✅ | ❌ | Not available in Serverless |
| **Enterprise Search (App Search & Workplace Search)** | ❌ (discontinued in 9.0) | ❌ | Not available in Serverless |
| **[Index modes](elasticsearch://reference/elasticsearch/index-settings/index-modules.md#index-mode-setting)** | ✅ | ✅ (partial)  | {{vectordb}} projects support `vectordb_document` only |
| [**`join` fields**](elasticsearch://reference/elasticsearch/mapping-reference/parent-join.md) | ✅ | ❌ | Not available in Serverless<br><br>The alternative for this in Serverless is the ES\|QL [`LOOKUP JOIN`](elasticsearch://reference/query-languages/esql/commands/lookup-join.md) command, which requires `lookup` index mode (unavailable in {{vectordb}} projects) |
| [**Reindexing from remote**](/manage-data/migrate/migrate-data-using-reindex-api.md) | ✅ | ✅ | |
| [**Scripted metric aggregations**](elasticsearch://reference/aggregations/search-aggregations-metrics-scripted-metric-aggregation.md) | ✅ | ❌ | Not available in Serverless<br>The alternative for this in Serverless is [ES|QL](elasticsearch://reference/query-languages/esql.md) |
| **Search across clusters or projects** | ✅ As [cross-cluster search](/explore-analyze/cross-cluster-search.md) | ✅ As [cross-project search](/deploy-manage/cross-project-search-config.md) | |
| $$$elasticsearch-differences-synonyms$$$ [**Synonyms**](/solutions/search/full-text/search-with-synonyms.md) | Managed synonym sets at search time<br>File-based and inline rules at index or search time | Managed synonym sets at search time through the [synonyms API]({{es-serverless-apis}}group/endpoint-synonyms)<br>Inline rules at index or search time | File-based rules are unavailable in {{serverless-short}}. |
| **Web crawler** | ❌ (Managed Elastic Crawler discontinued with Enterprise Search in 9.0) | Self-managed only | Use [**self-managed crawler**](https://github.com/elastic/crawler). |

^1^ $$$footnote-1$$$ In {{serverless-short}}, Elastic ensures [data durability](/deploy-manage/production-guidance/availability-and-resilience/resilience-in-serverless.md#resilience-serverless-data-durability) by storing indexed data in an [object store](https://www.elastic.co/blog/elastic-serverless-architecture) rather than local replicas. Writes are batched over a 200ms window to ensure durability while optimizing performance and cost, which means that single-document indexing can appear slower than in {{ech}}. However, this design makes {{serverless-short}} more scalable and resilient to high indexing loads without relying on in-cluster replication for fault tolerance. Because of a higher baseline write latency, {{serverless-short}} indexing can be scaled by increasing concurrent indexing clients.

#### Alerting, reporting, and AI [alerting-and-ai]

These capabilities cover alerting, notifications, reporting, and AI-assisted experiences.

| **Feature**  | {{ech}} | Serverless projects| Notes  |
|----------|----------------------|--------------------|--------|
| [**Agent Builder**](/explore-analyze/ai-features/elastic-agent-builder.md) | ✅ | ✅ | The AI Agent chat experience that Agent Builder powers is the default in all project types. |
| **Email service** | ✅ | ✅ | Preconfigured email connector available - [Learn more about limits and usage](/deploy-manage/deploy/elastic-cloud/tools-apis.md#elastic-cloud-email-service) |
| [**Kibana Alerts**](/deploy-manage/monitor/monitoring-data/configure-stack-monitoring-alerts.md) | ✅ | ✅ | |
| **[Reporting](/explore-analyze/report-and-share.md)** | ✅ All report types and file formats | ✅ Discover CSV, Lens CSV, Discover session JSON, Dashboard JSON<br><br>❌ Dashboard and visualization PDF and PNG | |
| [**Watcher**](/explore-analyze/alerting/watcher.md) | ✅ | ❌ | Use **Kibana Alerts** instead, which provides rich integrations across use cases |

### {{es}} [elasticsearch]

{{serverless-short}} {{es}} projects are the general-purpose project type, built for mixed lexical, semantic, time series, and analytics workloads rather than a single use case. They support every capability listed in [Shared capabilities](#core-platform-capabilities), so only the following capabilities behaves differently than in {{ech}}.

| **Feature** | {{ech}} | Serverless Elasticsearch projects | Serverless notes |
|---------|----------------------|-----------------------------------|------------------|
| [**Search applications**](/solutions/elasticsearch-solution-project/search-applications.md) |  ✅ UI <br><br>✅ APIs<br><br>✅ Maintenance mode (beta) | ❌ UI<br><br>✅ API<br><br>✅ Maintenance mode (beta) | UI not available in Serverless |
| **[Managed {{es}} _bulk endpoint](/reference/managed-inputs/elasticsearch-bulk.md)** | ✅ | ✅ | |
| **[Managed OTLP Endpoint](/reference/managed-inputs/managed-otlp-endpoint.md)** | ✅ | ✅ | |
| **[Managed Prometheus Remote Write endpoint](/reference/managed-inputs/prometheus-remote-write.md)** | ✅ | ✅ | |

### {{es}} {{vectordb}} [elasticsearch-vector-database]

The {{vectordb}} project type is optimized for vector workloads, with a vector-tuned default configuration, a hardware profile suited to embeddings, streamlined access to {{infer}}, and pricing built for vector storage and search. Configuration is intentionally narrower as a result.

The following table lists those differences against {{ech}}. Capabilities that behave the same in all project types are listed in [Shared capabilities](#core-platform-capabilities).

| **Feature** | {{ech}} | Serverless {{es}} {{vectordb}} projects | Serverless notes |
|---------|----------------------|-----------------------------------|------------------|
| **Custom ML nodes** | ✅ | ❌ | Custom models on ML nodes are not available in {{vectordb}}. Use the {{es}} project type if you need them. |
| **[Index modes](elasticsearch://reference/elasticsearch/index-settings/index-modules.md#index-mode-setting)** | ✅ All index modes |  [`vectordb_document`](elasticsearch://reference/elasticsearch/mapping-reference/dense-vector.md#dense-vector-vectordb-document-mode) only | `vectordb_document` is applied automatically to new indices and is the only mode supported in {{vectordb}}.<br><br>Use the {{es}} project type for logs, analytics, metrics, or ES\|QL [`LOOKUP JOIN`](elasticsearch://reference/query-languages/esql/commands/lookup-join.md) workloads. |
| [**Search applications**](/solutions/elasticsearch-solution-project/search-applications.md) | - UI and APIs <br>- Maintenance mode (beta) | ❌ | Not available. Use the {{es}} project type if you need search applications. |

### Observability

This table compares the {{observability}} solution on {{ech}} deployments with Observability Complete {{serverless-short}} projects for capabilities that are specific to this project type, or that work differently here than in other project types. Capabilities that behave the same in all project types are listed in [Shared capabilities](#core-platform-capabilities). For more information on Observability Logs Essentials Serverless projects, refer to [Observability feature tiers](../../../solutions/observability/observability-serverless-feature-tiers.md).

| **Feature** | {{ech}} | Serverless Observability Complete projects | Serverless notes |
|---------|----------------------|-----------------------------------|------------------|
| [**Agent Builder**](/solutions/observability/ai/agent-builder-observability.md) | ✅ | ✅ | The default AI chat experience. |
| [**AI Assistant**](/solutions/observability/ai/observability-ai-assistant.md) | ✅ (deprecated in 9.4) | ✅ (deprecated) | The {{obs-ai-assistant}} is deprecated. Use [Agent Builder](/solutions/observability/ai/agent-builder-observability.md) instead. [Learn how to migrate](/explore-analyze/ai-features/ai-chat-experiences/ai-agent-or-ai-assistant.md). |
| **APM integration** | ✅ | ✅ | Use **Managed Inputs** (supports Elastic APM and OTLP protocols) <br> Refer to [Managed OTLP endpoint](/reference/managed-inputs/managed-otlp-endpoint.md) for OTLP data ingestion |
| [**APM Agent Central Configuration**](/solutions/observability/apm/apm-server/apm-agent-central-configuration.md) | ✅ | ❌ | Not available in Serverless |
| [**APM Tail-based sampling**](/solutions/observability/apm/transaction-sampling.md#apm-tail-based-sampling) | ✅ | ❌ | - Not available in Serverless <br>- Consider **OpenTelemetry** tail sampling processor as an alternative |
| [**Android agent/SDK instrumentation**](apm-agent-android://reference/edot-android/index.md) | ✅ | ✅ | |
| [**AWS Firehose integration**](/solutions/observability/cloud/monitor-amazon-web-services-aws-with-amazon-data-firehose.md) | ✅ | ✅ | |
| [**Custom roles for Kibana Spaces**](/deploy-manage/manage-spaces.md#spaces-control-user-access) | ✅ | ✅ | |
| [**{{edot}} Central Configuration**](opentelemetry://reference/central-configuration.md) | ✅ | ❌ | |
| [**Elastic Cloud Forwarder**](opentelemetry://reference/edot-cloud-forwarder/index.md) | ✅ | ✅ | |
| [**{{edot}} Tail-based sampling**](elastic-agent://reference/edot-collector/config/tail-based-sampling.md) | ✅ | ✅ | |
| **[Elastic Serverless Forwarder](elastic-serverless-forwarder://reference/index.md)** | ✅ | ❌ | |
| **[Elastic Synthetics Private Locations](/solutions/observability/synthetics/monitor-resources-on-private-networks.md#synthetics-private-location-add)** | ✅ | ✅ | |
| **[Fleet Agent policies](/reference/fleet/agent-policy.md)** | ✅ | ✅ | |
| **[Fleet server](/reference/fleet/fleet-server.md)** | - Self-hosted <br>- Hosted | ✅ | Fully managed by Elastic |
| [**Index lifecycle management**](/manage-data/lifecycle/index-lifecycle-management.md) | ✅ | ❌ | Use [**Data stream lifecycle**](/manage-data/lifecycle/data-stream.md) instead |
| **[iOS agent/SDK instrumentation](apm-agent-ios://reference/edot-ios/index.md)** | ✅ | ✅ | |
| **[Kibana Alerts](/deploy-manage/monitor/monitoring-data/configure-stack-monitoring-alerts.md)** | ✅ | ✅ | |
| **[LogsDB index mode](/manage-data/data-store/data-streams/logs-data-stream.md)** | ✅ | ✅ | - Reduces storage footprint <br> - Enabled by default <br>- Cannot be disabled |
| **[Logs management](/solutions/observability/logs.md)** | ✅ | ✅ | |
| **[Managed {{es}} _bulk endpoint](/reference/managed-inputs/elasticsearch-bulk.md)** | ✅ | ✅ | |
| **[Managed OTLP Endpoint](/reference/managed-inputs/managed-otlp-endpoint.md)** | ✅ | ✅ | |
| **[Managed Prometheus Remote Write endpoint](/reference/managed-inputs/prometheus-remote-write.md)** | ✅ | ✅ | |
| **[Metrics monitoring](/solutions/observability/apm/metrics.md)** | ✅ | ✅ | |
| **[Observability SLO](/solutions/observability/incident-management/service-level-objectives-slos.md)** | ✅ | ✅ | |
| [**Real User Monitoring (RUM)**](/solutions/observability/applications/user-experience.md) | ✅ | **Planned** | Anticipated in a future release |
| **[Universal Profiling](/solutions/observability/infra-and-hosts/get-started-with-universal-profiling.md)** | ✅ | ❌ | Not available in Serverless |
| **Uptime monitoring** | ❌ | ❌ | - Deprecated in all deployment types <br>- Use [**Synthetics app**](/solutions/observability/synthetics/index.md) instead |

### Security

This table compares the Security solution on {{ech}} deployments with {{serverless-short}} Security projects for capabilities that are specific to this project type, or that work differently here than in other project types. Capabilities that behave the same in all project types are listed in [Shared capabilities](#core-platform-capabilities).

| **Feature** | {{ech}} | Serverless Security projects | Serverless notes |
|---------|---------------------|------------------------------|------------------|
| **[Entity analytics](/solutions/security/advanced-entity-analytics.md)** | ✅ | ✅ | |
| **[Agent Builder](/solutions/security/ai/agent-builder/agent-builder.md)** | ✅ | ✅ | The default AI chat experience. |
| **[AI Assistant](/solutions/security/ai/ai-assistant.md)** | ✅ (deprecated in 9.6) | ✅ (deprecated) | AI Assistant for Security is deprecated. Use [Agent Builder](/solutions/security/ai/agent-builder/agent-builder.md) instead. [Learn how to migrate](/explore-analyze/ai-features/ai-chat-experiences/ai-agent-or-ai-assistant.md). |
| **[Cloud Security](/solutions/security/cloud.md)** | ✅ | ✅ | |
| [**Defend for Containers integration**](https://www.elastic.co/guide/en/security/8.18/d4c-overview.html) | ✅ (deprecated in 9.0) | ❌ | Not available in Serverless |
| **[Endpoint security](/solutions/security/configure-elastic-defend.md)** | ✅ | ✅ | |
| **[Kibana Alerts](/deploy-manage/monitor/monitoring-data/configure-stack-monitoring-alerts.md)** | ✅ | ✅ | |
| **Kibana navigation** | Standard layout | Different layout | UI differences in Security projects |
| **[LogsDB](/manage-data/data-store/data-streams/logs-data-stream.md)** | Optional | ✅ | - Enabled by default <br>- Cannot be disabled |
| **[Managed {{es}} _bulk endpoint](/reference/managed-inputs/elasticsearch-bulk.md)** | ✅ | ❌ | |
| **[Managed OTLP Endpoint](/reference/managed-inputs/managed-otlp-endpoint.md)** | ✅ | ✅ | |
| **[Managed Prometheus Remote Write endpoint](/reference/managed-inputs/prometheus-remote-write.md)** | ✅ | ✅ | |
| **SIEM capabilities** | ✅ | ✅ | Core functionality supported |

## Serverless index sizing and project limits [elasticsearch-differences-serverless-index-size]

{{es}} uses sharding to distribute the data in your index across the cluster, which helps support growing data volumes and load. In {{serverless-full}}, sharding is fully managed for you and automatically adjusts to suit your needs. 

These best practices help you build an indexing and data lifecycle strategy that scales with your data over time:
 * Avoid large numbers of very small or empty indices where possible. Each index has a resource cost within your project and the service must scale its capacity to accommodate. If your design follows this pattern, consider organizing your data into fewer indices.
 * Avoid designs where each index grows to many terabytes, which can result in performance trade-offs. Consider creating multiple smaller indices that you can query using an [alias](/manage-data/data-store/aliases.md) or naming pattern.
 * Use a data stream instead of a single index when [appropriate](/manage-data/data-store/data-streams.md#should-you-use-a-data-stream), and take advantage of the [data stream lifecycle](/manage-data/lifecycle/data-stream.md) to manage data retention. Avoid date-based naming patterns with data streams, and let the lifecycle age out data automatically.

### Project limits

The following limits apply to {{serverless-full}} projects and organizations:

| Limit | Value | Adjustable |
| :--- | :--- | :--- |
| Number of indices per project | 15,000 | Yes |
| Number of projects per organization | 500 | Yes |
| Data size per {{es}} {{vectordb}} project | 1 TB | No |

Limits marked as adjustable can be increased by request. To request a limit increase, [open a support case](/troubleshoot/index.md#contact-us), and include your preferred new value and a brief description of your use case. Providing meaningful details around your use case and desired outcome ensures that Elastic can make recommendations that best suit your workload.

## Available {{es}} APIs [elasticsearch-differences-serverless-apis-availability]

In {{serverless-full}}, access is limited to a subset of {{es}} APIs, as Elastic manages the underlying infrastructure. These restrictions help maintain cluster stability, availability, and data integrity, ensuring reliable operation of Serverless projects.

The following {{es}} APIs are not available in {{serverless-full}}:


Infrastructure operations
:   * All `_nodes/*` operations
* All `_cluster/*` operations
* Most `_cat/*` operations, except for index-related operations such as `/_cat/indices` and `/_cat/aliases`

Storage and backup
:   * All `_snapshot/*` operations
* Repository management operations

Index management
:   * `indices/close` operations
* `indices/open` operations
* Recovery and stats operations
* Force merge operations

When attempting to use an unavailable API, you'll receive this error:

```json
{
 "error": {
   "root_cause": [
     {
       "type": "api_not_available_exception",
       "reason": "Request for uri [/<API_ENDPOINT>] with method [<METHOD>] exists but is not available when running in serverless mode"
     }
   ],
   "status": 410
 }
}
```

::::{tip}
Refer to the [{{es-serverless}} API reference]({{es-serverless-apis}}) for a complete list of available APIs.
::::

### Version reporting in the root API [elasticsearch-differences-serverless-version-reporting]

:::{include} /deploy-manage/deploy/_snippets/serverless-version-reporting.md
:::

## Available {{es}} settings [elasticsearch-differences-serverless-settings-availability]

In {{serverless-full}} projects, configuration available to users is limited to certain [index-level settings](elasticsearch://reference/elasticsearch/index-settings/index.md), while Elastic manages cluster-level and node-level settings to maintain stability, availability, performance, and data integrity. These restrictions help ensure the reliability of Serverless projects.

Available settings
:   **Index-level settings**: Settings that control how documents are processed, stored, and searched are available to end users. These include:

    * Analysis configuration
    * Mapping parameters
    * Search/query settings
    * Indexing settings such as `refresh_interval`

  Some settings might have different default values or value constraints in {{serverless-short}}. This information is documented in the [settings reference](elasticsearch://reference/elasticsearch/index-settings/index.md).

Managed settings
:   **Infrastructure-related settings**: Settings that affect cluster resources or data distribution are not available to end users. These include:

    * Node configurations
    * Cluster topology
    * Shard allocation
    * Resource management

When attempting to use an unavailable index setting, you'll receive this error:

```json
{
    "error": {
        "root_cause": [
            {
                "type": "illegal_argument_exception",
                "reason": "Settings [xyz] are not available when running in serverless mode"
            }
        ],
        "type": "illegal_argument_exception",
        "reason": "Settings [xyz] are not available when running in serverless mode"
    },
    "status": 400
}
```

## Learn more

- [{{serverless-full}} roadmap](https://www.elastic.co/cloud/serverless/roadmap): See upcoming features and development plans for the Serverless platform. The roadmap primarily focuses on platform capabilities rather than project-specific features.
- [Elasticsearch Serverless API reference]({{es-serverless-apis}}): Check out the complete list of available APIs in {{serverless-full}}.
- [Project settings](/deploy-manage/deploy/elastic-cloud/project-settings.md): Configure project settings in {{serverless-full}}.
- [Serverless regions](/deploy-manage/deploy/elastic-cloud/regions.md): Choose the right region for your {{serverless-full}} project.
- [Resilience in Serverless](/deploy-manage/production-guidance/availability-and-resilience/resilience-in-serverless.md): Learn how {{serverless-full}} handles data durability, availability, and data recovery.
- [{{ecloud}} pricing](https://www.elastic.co/pricing/): Understand pricing for {{ech}} and Serverless projects
  - [Serverless project billing](/deploy-manage/cloud-organization/billing/serverless-project-billing-dimensions.md): Understand billing dimensions for Serverless projects.
  - [{{ech}} billing](/deploy-manage/cloud-organization/billing/cloud-hosted-deployment-billing-dimensions.md): Understand billing dimensions for {{ech}} deployments.
