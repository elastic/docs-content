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

Understand what your solution needs and how you can reproduce it in {{serverless-short}} before preparing the destination.

## Before you begin [migrate-to-serverless-assess-before-you-begin]

Use credentials with the {{es}} and {{kib}} privileges required to read source data and retrieve the configuration of the assets you plan to migrate.

For example, you can get broad access by [creating a custom role](/deploy-manage/users-roles/cluster-or-deployment-auth/defining-roles.md#managing-custom-roles) with the following privileges.

- `all` cluster privilege.
- `read` and `view_index_metadata` index privileges on `*`.
- {{kib}} `all` base privilege for all spaces.

The `superuser` role is an optional alternative. If you use a narrower role, confirm that it covers the inventory and export operations for those assets.

## Identify your use cases and candidate project type [migrate-to-serverless-use-cases]

Start with how users and applications rely on the source deployment and the workflows the migration must preserve. Identify whether its workloads provide general search and analytics, vector search or AI retrieval, {{observability}}, {{elastic-sec}}, or a combination. Use the [project type comparison](serverless.md#get-started) to identify the candidate project type for each workload.

Classify each workload by its primary purpose, not by an individual feature or asset type. Embeddings, {{ml}}, {{fleet}}, {{agent}}, integrations, and alerting can support several use cases and do not determine the destination on their own.

## Inventory your assets [migrate-to-serverless-inventory]

Identify the data, configuration, integrations, applications, and external dependencies your solution uses. Review the inventory with the people who configure and use each part of the solution.

Focus on user-created resources and customizations, including direct changes to Elastic-managed assets. You generally do not need to inventory or transfer individual managed, system, or internal assets. The destination integrations and components recreate the resources they provide. Record the integrations and versions you use, and check each feature's migration guidance for exceptions.

The following checklist provides a broad reference to the asset types involved in a migration. Mark the items your solution uses and add any resources specific to your environment. For migration procedures and compatibility considerations, refer to [Prepare and test the destination](migrate-to-serverless-prepare.md).

% TODO: Add migration guidance in Prepare for transforms, Watcher, SLOs, Synthetics monitors, reporting schedules, Streams, Attack Discovery, and Endpoint artifacts.

:::{dropdown} Data
- [ ] Regular indices, including mappings and settings.
- [ ] Data streams and backing indices, including the current write index.
- [ ] Index and data stream aliases, including filters and write targets.
- [ ] Stored vectors and `semantic_text` data, including vector mappings and inference references.

Record whether each index or data stream only appends documents or also updates or deletes existing documents. Identify which applications or jobs write to it and how frequently.

Identify stable historical indices and backing indices that no longer receive new documents, updates, or deletes. Use these patterns to plan your data transfer: determine what you can copy during preparation and what needs a final copy or an incremental transfer.
:::

:::{dropdown} Data structures and processing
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
- [ ] Anomaly detection jobs and datafeeds, including source indices and space assignments. Learned model state must be rebuilt.
- [ ] {{ml-cap}} filter lists and calendars, including scheduled events and job associations.
- [ ] Data frame analytics jobs, including source and output indices.
- [ ] Data frame analytics trained models, including model IDs and aliases.
- [ ] Built-in NLP models.
- [ ] Custom NLP models, including vocabularies, model IDs, and deployment IDs.
- [ ] Inference endpoints, including services, settings, model references, and provider credentials.
:::

:::{dropdown} Fleet and integrations
- [ ] Integration packages and versions.
- [ ] Direct modifications to managed integration assets.
- [ ] {{fleet}} outputs and proxies, including defaults and external destinations.
- [ ] Agent policies, including settings and space assignments.
- [ ] Integration policies, including enabled inputs, streams, output assignments, and required credentials.
- [ ] Enrolled {{agent}}s.
:::

:::{dropdown} Security and access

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

Your inventory should identify the specific resources to migrate, their names or IDs, owners, and dependencies.

Identify any requirements that could affect the migration approach, such as performance, compliance, data retention, and acceptable interruption or data loss.

## Check compatibility [migrate-to-serverless-compatibility]

Use [Compare {{ech}} and {{serverless-short}}](differences-from-other-elasticsearch-offerings.md) to check whether your required features and capabilities are available in the destination project. Identify dependencies that need an alternative and any blockers to the migration. The [destination preparation guidance](migrate-to-serverless-prepare.md) explains how to adapt individual resources.

If the source version limits your options for exporting or importing configuration, consider [upgrading the source deployment](/deploy-manage/upgrade.md).

:::{note}
Some source deployments combine use cases that a single destination project cannot support. In that case, evaluate separate destination projects and decide which workloads and assets to migrate to each one. Apply the rest of this guide separately to each destination project.
:::

## Next step

Continue to [Create the destination project](migrate-to-serverless-create-project.md).
