---
navigation_title: Assess your existing solution
description: Assess your existing solution and inventory the assets and compatibility requirements for a Serverless migration.
applies_to:
  serverless: ga
products:
  - id: cloud-serverless
type: how-to
---

# Assess your existing solution [migrate-to-serverless-assess]

**Serverless migration process**

:::{image} /deploy-manage/images/serverless-migration-navigation-grouped-assess.svg
:alt: Assess, create project, prepare and test, and switch to production. The preparation cycle runs from Prepare to Transfer data to Test and validate and back to Prepare. Assess is the current phase.
:::

Previous: [Migration overview](migrate-to-serverless.md) · Next: [Create project](migrate-to-serverless-create-project.md)

* * *

Review how people and applications use your existing solution, which components and resources it relies on, and how they work together. Use this assessment to identify which {{serverless-short}} project type could support your solution, determine what you can transfer and what you need to recreate or adapt, and flag anything that could block the migration.

## Before you begin [migrate-to-serverless-assess-before-you-begin]

Use credentials with the {{es}} and {{kib}} privileges required to read source data and retrieve the configuration of the assets you plan to migrate.

For example, you can get broad access by [creating a custom role](/deploy-manage/users-roles/cluster-or-deployment-auth/defining-roles.md#managing-custom-roles) with the following privileges.

- `all` cluster privilege.
- `read` and `view_index_metadata` index privileges on `*`.
- {{kib}} `all` base privilege for all spaces.

The `superuser` role is an optional alternative. If you use a narrower role, confirm that it covers the inventory and export operations for those assets.

## Identify your use cases and candidate project type [migrate-to-serverless-use-cases]

Identify the main use cases your solution supports: general search and analytics, vector search or AI retrieval, {{observability}}, {{elastic-sec}}, or a combination. Use the [project type comparison](serverless.md#get-started) to identify the candidate project type for each workload.

Classify each workload by its primary purpose, not by an individual feature or asset type. Embeddings, {{ml}}, {{fleet}}, {{agent}}, integrations, and alerting can support several use cases and do not determine the destination on their own.

## Inventory your assets [migrate-to-serverless-inventory]

Identify the data, configuration, integrations, applications, and external dependencies your solution uses. Record each resource's name or ID, owner, and dependencies.

Focus on user-created resources and customizations, including direct changes to Elastic-managed assets. The destination integrations and components recreate the resources they provide, so you can generally omit those managed, system, or internal assets from your inventory and transfer.

Use the checklists that apply to your solution and add any resources they don't cover. For help with specific assets, including managed assets that need special handling, refer to [Prepare and test the destination](migrate-to-serverless-prepare.md). Look for **Identify** instructions to find source resources and retrieve their configuration.

% TODO: Add migration guidance in Prepare for transforms, Watcher, SLOs, Synthetics monitors, reporting schedules, Streams, Attack Discovery, and Endpoint artifacts.

:::{dropdown} Data
- [ ] Regular indices, including mappings and settings. Exclude system and internal indices.
- [ ] Data streams and backing indices, including the current write index. Include data streams that store data collected by your integrations. Exclude system and internal data streams.
- [ ] Index and data stream aliases, including filters and write targets.
- [ ] Stored vectors and `semantic_text` data, including vector mappings and inference references.

Record which applications or jobs write to each index or data stream, how often they write, and whether they only add documents or also update or delete existing ones.

Identify stable historical indices and backing indices that no longer receive new documents, updates, or deletes. Use these patterns to plan your data transfer: determine what you can copy during preparation and what needs a final copy or an incremental transfer.
:::

:::{dropdown} Data structures and processing

Related procedures: [Prepare data structures and processing](migrate-to-serverless-prepare.md#migrate-to-serverless-set-up).

- [ ] Stored scripts and search templates.
- [ ] API-managed synonym sets.
- [ ] {applies_to}`serverless: unavailable` File-based or index-time synonyms. Convert to API-managed search-time synonym sets or adapt the analyzers.
- [ ] Enrich policies and reference data.
- [ ] Custom ingest pipelines and `@custom` extensions, including referenced scripts, enrich policies, and inference endpoints.
- [ ] Custom component templates, including integration `@custom` components.
- [ ] Composable index templates, including patterns, priorities, component order, and data stream configuration.
- [ ] {applies_to}`serverless: unavailable` Legacy index templates still in use. Convert to composable index templates.
- [ ] {applies_to}`serverless: unavailable` {{ilm-cap}} policies, data tiers, and lifecycle actions. Use data stream lifecycle for retention and downsampling where applicable.
- [ ] Transforms.
:::

:::{dropdown} Kibana objects and solution configuration

Related procedures: [Migrate content and configuration in {{kib}}](migrate-to-serverless-prepare.md#migrate-to-serverless-kibana).

**Content and automation**

- [ ] Spaces, including IDs, settings, and access requirements.
- [ ] Dashboards, visualizations, and maps.
- [ ] Discover sessions, data views, saved queries, tags, and annotation groups.
- [ ] Cases, including comments, configuration, attachments, related alerts, and Timelines.
- [ ] Connectors, including IDs, secrets, and authorization.
- [ ] Maintenance windows, including schedules, recurrence, filters, and rule-category restrictions.
- [ ] User-managed workflows, including triggers, schedules, connectors, and dependencies.
- [ ] Reporting schedules.
- [ ] {applies_to}`serverless: unavailable` {{es}} watches. Replace with {{kib}} alerting rules where applicable.

**Observability configuration**

- [ ] Observability rules, including actions and referenced {{ml}} jobs.
- [ ] SLOs.
- [ ] Synthetics monitors.
- [ ] Streams.

**Security configuration**

- [ ] Security detection rules, including actions and referenced data views and {{ml}} jobs.
- [ ] Rule exception lists, value lists, and Endpoint exceptions.
- [ ] Attack Discovery schedules and alert selection settings.
- [ ] Endpoint artifacts, including trusted applications, event filters, and blocklist entries.
:::

:::{dropdown} AI and machine learning

Related procedures: [Prepare AI and {{ml}} resources](migrate-to-serverless-prepare.md#migrate-to-serverless-inference).

- [ ] Anomaly detection jobs and datafeeds, including source indices and space assignments. Learned model state must be rebuilt.
- [ ] {{ml-cap}} filter lists and calendars, including scheduled events and job associations.
- [ ] Data frame analytics jobs, including source and output indices.
- [ ] Data frame analytics trained models, including model IDs and aliases.
- [ ] Built-in NLP models.
- [ ] Custom NLP models, including vocabularies, model IDs, and deployment IDs.
- [ ] Inference endpoints, including services, settings, model references, and provider credentials.
:::

:::{dropdown} Fleet and integrations

Related procedures: [Configure {{fleet}} and integrations](migrate-to-serverless-prepare.md#migrate-to-serverless-configure-fleet).

- [ ] Integration packages and versions.
- [ ] Direct modifications to managed integration assets.
- [ ] {{fleet}} outputs and proxies, including defaults and external destinations.
- [ ] Agent policies, including settings and space assignments.
- [ ] Integration policies, including enabled inputs, streams, output assignments, and required credentials.
- [ ] Enrolled {{agent}}s.
:::

:::{dropdown} Security and access

Related procedures: [Configure security and access](migrate-to-serverless-prepare.md#migrate-to-serverless-access).

**Users and roles**

- [ ] Cloud organization users and access assignments, where applicable.
- [ ] {applies_to}`serverless: unavailable` Deployment-local users. Replace with organization users.
- [ ] Custom roles and their assignments.

**Service accounts and API keys**

- [ ] User-managed service accounts, including assigned roles and the workloads that use them.
- [ ] API keys.

**External authentication**

- [ ] {applies_to}`serverless: unavailable` Authentication realms and role mappings. Configure authentication at the organization level.

**Network security**

- [ ] Network policies, firewall rules, and allowlists.
- [ ] Private connectivity and proxies.

**Remote clusters**

- [ ] {applies_to}`serverless: unavailable` Remote cluster connections and cross-cluster searches. Review whether cross-project search can replace the searches your solution needs.
- [ ] {applies_to}`serverless: unavailable` Cross-cluster replication.
:::

:::{dropdown} Applications and ingestion tools
- [ ] Applications and client libraries, including versions.
- [ ] Beats, {{ls}}, OpenTelemetry, APM, and standalone agents.
- [ ] Content connectors and crawlers.
- [ ] Scheduled jobs and administrative scripts that create, update, or delete source data or configuration.

Identify where each client's endpoints and credentials are configured and who can change them.
:::

Review the inventory with the people who configure and use each part of the solution. Record any requirements that could affect your migration approach, such as performance, compliance, data retention, and how much interruption or data loss your solution can tolerate.

## Check compatibility [migrate-to-serverless-compatibility]

Use [Compare {{ech}} and {{serverless-short}}](differences-from-other-elasticsearch-offerings.md) to check whether your required features and capabilities are available in the destination project. Identify dependencies that need an alternative and any blockers to the migration. The [destination preparation guidance](migrate-to-serverless-prepare.md) explains how to adapt individual resources.

If the source version limits your options for exporting or importing configuration, consider [upgrading the source deployment](/deploy-manage/upgrade.md).

:::{note}
Some source deployments combine use cases that a single destination project cannot support. In that case, evaluate separate destination projects and decide which workloads and assets to migrate to each one. Apply the rest of this guide separately to each destination project.
:::

## Next step

Continue to [Create the destination project](migrate-to-serverless-create-project.md).
