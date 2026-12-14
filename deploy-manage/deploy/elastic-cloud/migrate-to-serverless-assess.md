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

Review how people and applications use Elastic in your existing environment and which resources and dependencies support those use cases. Use this assessment to identify a candidate {{serverless-short}} project type, determine what you can transfer and what you need to recreate or adapt, and identify anything that could block the migration.

## Before you begin [migrate-to-serverless-assess-before-you-begin]

Use credentials with the {{es}} and {{kib}} privileges required to read source data and retrieve the configuration of the assets you plan to migrate.

For example, you can get broad access by [creating a custom role](/deploy-manage/users-roles/cluster-or-deployment-auth/defining-roles.md#managing-custom-roles) with the following privileges.

- `all` cluster privilege.
- `read` and `view_index_metadata` index privileges on `*`.
- {{kib}} `all` base privilege for all spaces.

The `superuser` role is an optional alternative. If you use a narrower role, confirm that it covers the inventory and export operations for those assets.

## Identify your use cases and candidate project type [migrate-to-serverless-use-cases]

Identify the main use cases you need to support, such as general search and analytics, vector search or AI retrieval, {{observability}}, and {{elastic-sec}}. Use the [project type comparison](serverless.md#get-started) to identify the candidate project type for each workload.

Classify each workload by its primary purpose, not by an individual feature or asset type. Embeddings, {{ml}}, {{fleet}}, {{agent}}, integrations, and alerting can support several use cases and do not determine the destination on their own.

## Inventory your assets [migrate-to-serverless-inventory]

Identify the data, configuration, integrations, applications, and external dependencies you rely on. Record each resource's name or ID, owner, and dependencies.

Focus on resources you created or customized, including direct changes to Elastic-managed assets. You can generally leave out system and internal assets, along with unmodified assets that Elastic or your integrations provide in the new project. For example, when you install an integration in the new project, it installs its managed templates and ingest pipelines.

Use the checklists that apply to your environment and add any other resources you rely on. For help with specific assets, including managed assets that need special handling, refer to [Prepare the destination](migrate-to-serverless-prepare.md). Look for **Identify** instructions to find source resources and retrieve their configuration.

% TODO: Add migration guidance in Prepare for transforms, Watcher, SLOs, Synthetics monitors, reporting schedules, Streams, Attack Discovery, and Endpoint artifacts.

:::{dropdown} Data
- [ ] Regular indices, including mappings and settings. Exclude system and internal indices.
- [ ] Data streams and backing indices, including the current write index. Include data streams that store data collected by your integrations. Exclude system and internal data streams.
- [ ] Index and data stream aliases, including filters and write targets.
- [ ] Stored vectors and `semantic_text` data, including vector mappings and inference references.

Record which applications or jobs write to each index or data stream, how often they write, and whether they only add documents or also update or delete existing ones.

Identify stable historical indices and backing indices that no longer receive new documents, updates, or deletes. Decide which data you need in the new project based on your workloads and retention requirements. For the data you plan to transfer, use these write patterns to determine what you can copy during preparation and what needs a final copy or an incremental transfer.
:::

:::{dropdown} Data structures and processing

Related procedures: [Prepare data structures and processing](migrate-to-serverless-prepare.md#migrate-to-serverless-set-up).

- [ ] Stored scripts and search templates.
- [ ] API-managed synonym sets and inline synonym rules.
- [ ] {applies_to}`serverless: unavailable` File-based synonym rules. See [migration options in Prepare](migrate-to-serverless-prepare.md#migrate-to-serverless-synonyms).
- [ ] Enrich policies and reference data.
- [ ] Custom ingest pipelines and `@custom` extensions, including referenced scripts, enrich policies, and inference endpoints.
- [ ] Custom component templates, including integration `@custom` components.
- [ ] Composable index templates, including patterns, priorities, component order, and data stream configuration.
- [ ] {applies_to}`serverless: unavailable` Legacy index templates still in use. Convert to composable index templates.
- [ ] {applies_to}`serverless: unavailable` {{ilm-cap}} policies, data tiers, and lifecycle actions. Use data stream lifecycle for retention and downsampling where applicable.
- [ ] Transforms.
:::

:::{dropdown} Kibana objects and configuration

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

- [ ] {applies_to}`serverless: unavailable` Remote cluster connections and cross-cluster searches. Review whether cross-project search can support the searches your workloads rely on.
- [ ] {applies_to}`serverless: unavailable` Cross-cluster replication.
:::

:::{dropdown} Applications and ingestion tools
- [ ] Applications and client libraries, including versions.
- [ ] Beats, {{ls}}, OpenTelemetry, APM, and standalone agents.
- [ ] Content connectors and crawlers.
- [ ] Scheduled jobs and administrative scripts that create, update, or delete source data or configuration.

Identify where each client's endpoints and credentials are configured and who can change them.
:::

Review the inventory with the people who configure and use these resources. Record any requirements that could affect your migration approach, such as performance, compliance, data retention, and how much interruption or data loss your environment can tolerate.

## Check compatibility [migrate-to-serverless-compatibility]

Use [Compare {{ech}} and {{serverless-short}}](differences-from-other-elasticsearch-offerings.md) to check whether your required features and capabilities are available in the destination project. Identify dependencies that need an alternative and any blockers to the migration. The [destination preparation guidance](migrate-to-serverless-prepare.md) explains how to adapt individual resources.

% TODO: Consider explaining here which source versions this guide covers and how the source version affects migration.
% Aim to help readers find a migration path regardless of their source version. Document version-specific API limits and verified alternatives, such as manual recreation.
% When viable, recommend upgrading the source deployment to the latest 9.x release for the best compatibility with the API-based export and import procedures in this guide.
% For migrations from Elastic Stack 8.x, call out features that are unavailable in Serverless and link to migration guidance where it exists. For example, see [Migrating to 9.x from Enterprise Search 8.x](https://www.elastic.co/guide/en/enterprise-search/current/upgrading-to-9-x.html) for App Search and Workplace Search.

If the source version limits your options for exporting or importing configuration, consider [upgrading the source deployment](/deploy-manage/upgrade.md).

:::{note}
Some source deployments combine use cases that a single destination project cannot support. In that case, evaluate separate destination projects and decide which workloads and assets to migrate to each one. Apply the rest of this guide separately to each destination project.
:::

## Next step

Continue to [Create the destination project](migrate-to-serverless-create-project.md).
