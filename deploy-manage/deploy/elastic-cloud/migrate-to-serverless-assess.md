---
navigation_title: Assess your existing environment
description: Assess your existing environment and inventory the assets and compatibility requirements for a Serverless migration.
applies_to:
  serverless: ga
products:
  - id: cloud-serverless
type: how-to
---

# Assess your existing environment [migrate-to-serverless-assess]

![Serverless migration process, step 1 of 4. Assess is the current phase, followed by Create project, Prepare and test, and Switch to production. The preparation cycle runs from Prepare to Transfer data to Test and validate and back to Prepare.](/deploy-manage/images/serverless-migration-navigation-grouped-assess.svg)

Previous: [Migration overview](migrate-to-serverless.md) · Next: [2. Create project](migrate-to-serverless-create-project.md)

* * *

Review how people and applications use Elastic in your existing environment and which resources and dependencies support those use cases. Use this assessment to determine what you can transfer, what you need to recreate or adapt, and what could block the migration to {{serverless-short}}.

## Before you begin [migrate-to-serverless-assess-before-you-begin]

Use credentials with the {{es}} and {{kib}} privileges required to read source data and retrieve the configuration of the assets you plan to migrate.

For example, you can get broad access by [creating a custom role](/deploy-manage/users-roles/cluster-or-deployment-auth/defining-roles.md#managing-custom-roles) with the following privileges.

- `all` cluster privilege.
- `read` and `view_index_metadata` index privileges on `*`.
- {{kib}} `all` base privilege for all spaces.

The `superuser` role is an optional alternative. If you use a narrower role, confirm that it covers the inventory and export operations for those assets.

## Identify your use cases [migrate-to-serverless-use-cases]

Identify the main use cases you need to support, such as general search and analytics, vector search or AI retrieval, {{observability}}, and {{elastic-sec}}.

Classify each workload by its primary purpose, not by an individual feature or asset type. Embeddings, {{ml}}, {{fleet}}, {{agent}}, integrations, and alerting can support several use cases and do not determine the destination on their own.

## Inventory your assets [migrate-to-serverless-inventory]

For each workload you identified, list the resources it relies on. Copy this header into a spreadsheet or document and add a row for each resource you need to track.

```text
Resource type | Name or ID | Workload | Owner | Dependencies | Migration notes
```

Adapt the suggested columns to your needs. For example, you can use the Dependencies column to record the names or IDs of resources or services that an asset relies on or is directly linked to. These references show how the assets in your inventory relate to one another.

Use the Migration notes column to record what you plan to do with an asset or what you still need to decide. For example, note when an asset needs to be converted to a supported type during migration.

:::{important}
Include the data you need to keep and the configuration you created or customized, including changes to Elastic-managed assets. You can generally omit system and internal assets, along with unmodified assets that will be available in the new project, such as templates and ingest pipelines installed by an integration.
:::

Use only the sections that apply to your environment. The inventory covers resources across different Elastic use cases.

% TODO: Add migration guidance in Prepare for transforms, Watcher, SLOs, Synthetics monitors, reporting schedules, Streams, Attack Discovery, and Endpoint artifacts.

:::{dropdown} Data

To identify the data you need to migrate, review the **Indices** and **Data Streams** tabs in [**Index Management**](/manage-data/data-store/perform-index-operations.md#navigate-the-index-management-page) in the source {{kib}}, or use the [cat indices API]({{es-apis}}operation/operation-cat-indices) and [get data streams API]({{es-apis}}operation/operation-indices-get-data-stream).

- Regular indices that contain data you need in the new project. Exclude system and internal indices.
- Data streams, including those that store data collected by your integrations. Open each stream to list its backing indices, including the current write index. Exclude system and internal data streams.
- Index and data stream aliases your workloads use, including their write targets. Use the [get aliases API]({{es-apis}}operation/operation-indices-get-alias) to find them.

Record which applications or jobs write to each index or data stream, how often they write, and whether they only add documents or also update or delete existing ones. This helps you identify the clients involved and plan the switch to production later in the migration.

If your workloads use stored vectors or `semantic_text`, flag the affected indices and data streams in your inventory. Record any inference endpoints or models they depend on. For guidance on identifying these dependencies and verifying them in the new project, refer to [Inference endpoints in Prepare](migrate-to-serverless-prepare.md#migrate-to-serverless-inference-endpoints).

Identify stable historical indices and backing indices that no longer receive new documents, updates, or deletes. Decide which data you need in the new project based on your workloads and retention requirements. For the data you plan to transfer, use these write patterns to determine what you can copy during preparation and what needs a final copy or an incremental transfer.
:::

:::{dropdown} Data structures and processing

To inventory the resources that define your data schema or process your data, start in **{{stack-manage-app}}** in the source {{kib}}. For examples of retrieving these resources through APIs, refer to [Prepare data structures and processing](migrate-to-serverless-prepare.md#migrate-to-serverless-set-up).

- In **Index Management**, review the following resources.

    - In **Index Templates**, list the composable index templates you created or modified. Omit unmodified templates provided by integrations.
    - In the **Legacy index templates** section of Index Templates, list the templates you still use. During migration, any templates you need in the new project must be converted to [composable index templates](migrate-to-serverless-prepare.md#migrate-to-serverless-legacy-templates).
    - In **Component Templates**, list the component templates you created or modified, including any `@custom` components for integrations. Omit unmodified component templates provided by integrations.
    - In **Enrich Policies**, list the policies you use and the indices that supply their reference data.

- In **Ingest Pipelines**, list the pipelines you created or modified, including any `@custom` pipelines for integrations. Omit unmodified default pipelines provided by integrations.
- In **Transforms**, list the transforms you use.
- If you use stored scripts or search templates and know their IDs, retrieve them with the [get stored script API]({{es-apis}}operation/operation-get-script). If you're unsure what's stored in the source deployment, refer to [Stored scripts and search templates in Prepare](migrate-to-serverless-prepare.md#migrate-to-serverless-scripts).
- If you use [synonyms](/solutions/search/full-text/search-with-synonyms.md), inventory the managed sets, inline rules, and file-based rules you want to keep. File-based rules must be converted to a supported type during migration. For details, refer to [Synonyms in Prepare](migrate-to-serverless-prepare.md#migrate-to-serverless-synonyms).
- In **Index Lifecycle Policies**, list the {{ilm-cap}} policies you use and note any workloads that depend on data tiers or lifecycle actions. In {{serverless-short}}, data stream lifecycle replaces ILM for retention and downsampling. For guidance on adapting your lifecycle settings during migration, refer to [Lifecycle policies in Prepare](migrate-to-serverless-prepare.md#migrate-to-serverless-lifecycle).
:::

:::{dropdown} Kibana objects and configuration

Review the content and features you use in each source {{kib}} space. For guidance and APIs to identify content and export supported objects, refer to [Migrate content and configuration in {{kib}}](migrate-to-serverless-prepare.md#migrate-to-serverless-kibana).

**Content and automation**

- In **Spaces**, list the spaces you need in the new project.
- In **{{saved-objects-app}}**, list the dashboards, visualizations, maps, Discover sessions, data views, saved queries, tags, and annotation groups you rely on.
- In **Cases**, list the cases you need to retain. In **Timelines**, list any saved timelines you need to keep.
- In **{{connectors-ui}}**, list the connectors your rules, workflows, and other features use.
- In **Maintenance Windows** and **Workflows**, list the windows and user-managed workflows you use.
- In **Reporting** → **Schedules**, list the reporting schedules you need to keep.
- In **Watcher**, list the {{es}} watches you rely on. Watcher is unavailable in {{serverless-short}}. When you [check compatibility](#migrate-to-serverless-compatibility), evaluate whether {{kib}} alerting rules can replace those watches and flag any required watch without a viable replacement as a potential blocker.

**Observability configuration**

- In **{{rules-ui}}**, list the Observability rules you use, or use the [get rules API]({{kib-apis}}operation/operation-get-alerting-rules-find).
- Review **SLOs**, **Synthetics**, and **Streams** to list the service-level objectives, synthetic monitors, and streams you use. Include monitors managed from a [Synthetics project](/solutions/observability/synthetics/create-monitors-with-projects.md).

**Security configuration**

- In **{{siem-rules-ui}}** (**Rules** in earlier versions), list the detection rules you rely on and their rule exceptions. Use **Shared exception lists** and **Manage value lists** to identify the shared lists, Endpoint exceptions, and value lists in use.
- In the Attack Discovery scheduling view, list the schedules you use. Find this view from [**Attacks**](/solutions/security/ai/attack-discovery/schedule-runs-from-attacks-page.md) or **Attack Discovery**, depending on your version.
- In **Artifacts** or the individual **Trusted applications**, **Event filters**, and **Blocklist** pages, depending on your version, list the Endpoint artifacts your policies use.

**Search configuration**

- In **Query Rules** under **Relevance**, list the rulesets your workloads use, or use the [list query rulesets API]({{es-apis}}operation/operation-query-rules-list-rulesets). Note which queries reference them.
- In **Search Applications** under **Build**, where available, list the applications you rely on and the indices they search. You can also find them with the [list search applications API]({{es-apis}}operation/operation-search-application-list).
- If you use [App Search](https://www.elastic.co/guide/en/app-search/current/index.html) or [Workplace Search](https://www.elastic.co/guide/en/workplace-search/current/index.html), list the workloads that depend on them. Both products are unavailable in {{serverless-short}}, so flag those dependencies for compatibility review. For alternatives, refer to the [Enterprise Search migration guidance](https://www.elastic.co/guide/en/enterprise-search/current/upgrading-to-9-x.html).
:::

:::{dropdown} AI and machine learning

In the source {{kib}}, start in **Machine Learning** to inventory the jobs and trained models you use. For API options and migration details, refer to [Prepare AI and {{ml}} resources](migrate-to-serverless-prepare.md#migrate-to-serverless-inference).

- In **Anomaly Detection Jobs**, list the jobs you need and their datafeeds. In **Anomaly Detection** → **Settings**, list the filter lists and calendars those jobs use.
- In **Data Frame Analytics Jobs**, list the analytics jobs you use.
- In **{{models-app}}**, list the models your workloads use, including models trained by data frame analytics jobs and built-in or custom NLP models.
- List the inference endpoints your workloads use from **Elastic Inference** and **External Inference** (**Inference endpoints** in earlier versions), or use the [get inference endpoints API]({{es-apis}}operation/operation-inference-get).
- If you use [Elastic Agent Builder](/explore-analyze/ai-features/elastic-agent-builder.md), list the custom agents and tools you want to keep in each space. Note which tools each agent uses.
:::

:::{dropdown} Fleet and integrations

If you use {{fleet}} or Elastic integrations, identify the resources you need in the source {{kib}}.

- In **Integrations** → **Installed integrations**, list the integrations you use.
- In **{{fleet}}** → **Agent policies**, list the policies you use and the integrations each one includes.
- In **{{fleet}}** → **Settings**, list the configured outputs.
- In **{{fleet}}** → **Agents**, list the enrolled {{agent}}s you need to move.

For API-based discovery and migration details, see [Configure {{fleet}} and integrations](migrate-to-serverless-prepare.md#migrate-to-serverless-configure-fleet).
:::

:::{dropdown} Security and access

Some security and access features in your source deployment are unavailable in {{serverless-short}}. Note which features you can adapt or leave out, and flag any required capability without a viable alternative as a potential blocker. For migration options, refer to [Configure security and access](migrate-to-serverless-prepare.md#migrate-to-serverless-access).

**Users and roles**

- In the source {{kib}}, go to **Users** and list the [native users](/deploy-manage/users-roles/cluster-or-deployment-auth/native.md#managing-native-users) who still need access. If you use the [file realm](/deploy-manage/users-roles/cluster-or-deployment-auth/file-based.md), review its configuration for any other accounts you need. These deployment-local accounts are unavailable in {{serverless-short}}, so evaluate [organization users and project roles](migrate-to-serverless-prepare.md#migrate-to-serverless-users-and-roles) for people and [project API keys](migrate-to-serverless-prepare.md#migrate-to-serverless-application-api-keys) for applications.
- In **Roles** or the source deployment's role configuration, list the custom roles you use and who needs them.
- For an {{ech}} source deployment, use **Organization** → **Members** in the {{ecloud}} console to identify which organization users have access to that deployment and which roles grant it.

**Service accounts and API keys**

- In **Service accounts**, list the user-managed service accounts in use and their workloads. In {{serverless-short}}, these accounts are limited to {{kib}} applications. For external applications, evaluate [project API keys](migrate-to-serverless-prepare.md#migrate-to-serverless-application-api-keys).
- In **API keys**, list the keys your workloads rely on and record which clients use each key.

**External authentication**

- In the source deployment's {{es}} configuration, identify the external authentication realms you use. Review **Role mappings** and any file-based mappings for those realms. Deployment-level authentication realms are unavailable in {{serverless-short}}. If your identity provider supports SAML 2.0, evaluate [organization-level SAML SSO](migrate-to-serverless-prepare.md#migrate-to-serverless-external-authentication). Flag any required authentication flow without a viable alternative as a potential blocker.

**Network security**

- Review the source deployment's network controls. For {{ech}}, start with [**Network security**](/deploy-manage/security/network-security-policies.md#review-the-policies-associated-with-a-resource) in the {{ecloud}} console. In your own network infrastructure, identify any firewall rules, allowlists, private connections, and proxies that clients rely on.

**Remote clusters**

- In **Remote Clusters**, list the connections you use and identify the workloads that search across them. Remote cluster connections to {{stack}} deployments are unavailable in {{serverless-short}}. If all participating deployments can move to compatible projects in the same {{ecloud}} organization, evaluate [cross-project search](migrate-to-serverless-prepare.md#migrate-to-serverless-remote-clusters). Flag any required cross-cluster searches without a viable alternative as potential blockers.
- In **Cross Cluster Replication**, list the follower indices and auto-follow patterns your workloads depend on. Cross-cluster replication is unavailable in {{serverless-short}} and has no direct replacement. Flag any requirement that depends on it as a potential blocker.
:::

:::{dropdown} Applications and ingestion tools

List the application clients and ingestion tools that connect to your source deployment. For each client, record where its connection settings are configured and who can update them when you switch to production. Include the following clients where applicable.

- Applications that query or write to the source. Record the {{es}} client library and version if you know them.
- Ingestion tools that send data to the source, such as Beats, {{ls}}, OpenTelemetry collectors, APM services, and standalone {{agent}}s.
- Content connectors and crawlers that index data in the source.
- Scheduled jobs and administrative scripts that change source data or configuration.

For guidance on updating client connections, refer to [Prepare client applications and ingestion tools](migrate-to-serverless-prepare.md#migrate-to-serverless-prepare-clients).
:::

## Check compatibility [migrate-to-serverless-compatibility]

Use your inventory to decide whether {{serverless-short}} can meet your environment's requirements.

### Review capabilities and alternatives

Use the {{serverless-short}} column in [Compare features](differences-from-other-elasticsearch-offerings.md#elasticsearch-differences-serverless-infrastructure-management) as a starting point for checking the capabilities in your inventory, regardless of your source deployment type.

- Compare the number of indices and volume of data you plan to migrate with the [index sizing guidance and project limits](differences-from-other-elasticsearch-offerings.md#elasticsearch-differences-serverless-index-size).
- Check the [available {{es}} APIs](differences-from-other-elasticsearch-offerings.md#elasticsearch-differences-serverless-apis-availability) for operations your clients and automation rely on. For specific operations, refer to the [{{es-serverless}} API reference]({{es-serverless-apis}}) or the [{{kib}} {{serverless-short}} API reference]({{kib-serverless-apis}}).
- Review the [available {{es}} settings](differences-from-other-elasticsearch-offerings.md#elasticsearch-differences-serverless-settings-availability). To check a specific index setting, use the [list of supported index settings](elasticsearch://reference/elasticsearch/index-settings/serverless.md).
- If a workload relies on a model deployed on {{ml}} nodes, check which {{serverless-short}} project types can host it. For search workloads, refer to the [comparison of {{es}} and {{es}} {{vectordb}}](/solutions/vector-database.md#when-to-use-this-project-type).

Review the resources you flagged in your inventory, along with any other limitations you find. For documented alternatives, refer to [Prepare the destination](migrate-to-serverless-prepare.md). In your inventory's Migration notes, record whether you can use an alternative or leave out the capability. If an alternative needs testing, record what you need to verify.

If your data must stay in a specific region, check the [available {{serverless-short}} regions](regions.md). If a workload requires uninterrupted ingestion, record that constraint for production planning.

### Decide whether to migrate

A required capability without a viable alternative can block the migration. A partial migration is an option if the rest of your environment can run in {{serverless-short}} and you can keep the affected workloads on the source deployment, move them elsewhere, or retire them.

For example, the following requirements can block a migration.

- **Watcher.** A critical watch relies on logic that {{kib}} alerting rules can't reproduce, and redesigning it is outside the scope of the migration.
- **External authentication.** A required sign-in flow depends on a deployment-level realm, and [organization-level SAML SSO](migrate-to-serverless-prepare.md#migrate-to-serverless-external-authentication) can't meet that requirement.
- **Cross-cluster search.** A workload depends on live cross-cluster searches over data that must remain in a self-managed cluster. [Cross-project search](/deploy-manage/cross-project-search-config.md#cps-compatibility) runs only across compatible {{serverless-short}} projects.

% TODO: Consider explaining here which source versions this guide covers and how the source version affects migration.
% Aim to help readers find a migration path regardless of their source version. Document version-specific API limits and verified alternatives, such as manual recreation.
% When viable, recommend upgrading the source deployment to the latest 9.x release for the best compatibility with the API-based export and import procedures in this guide.
% For migrations from Elastic Stack 8.x, call out features that are unavailable in Serverless and link to migration guidance where it exists.

## Next step

If you decide to migrate, continue to [Create the destination project](migrate-to-serverless-create-project.md).
