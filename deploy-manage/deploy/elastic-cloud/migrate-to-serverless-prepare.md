---
navigation_title: Prepare the destination
description: Migrate and adapt your assets, transfer historical data, and test the Serverless destination before production.
applies_to:
  serverless: ga
products:
  - id: cloud-serverless
type: how-to
---

# Prepare the destination [migrate-to-serverless-prepare]

![Serverless migration process, step 3 of 4. Assess, create project, prepare and test, and switch to production. The preparation cycle runs from Prepare to Transfer data to Test and validate and back to Prepare. Prepare is highlighted for the destination preparation page.](/deploy-manage/images/serverless-migration-navigation-grouped-prepare.svg)

Previous: [2. Create project](migrate-to-serverless-create-project.md) · Next: [3.2 Transfer data](migrate-to-serverless-transfer-data.md) | [3.3 Test and validate](migrate-to-serverless-test-and-validate.md)

* * *

Use your inventory to migrate or recreate the assets you need in the new project. The following sections describe the methods, APIs, and tools for each resource type, including compatibility considerations and changes needed to adapt your configuration or data to {{serverless-short}}.

The suggested sequence helps you avoid resource creation errors caused by missing dependencies. If you follow a different sequence, check each procedure for resources that need to be in place first.

% TODO: Revisit Mermaid separately.
% Diagram scope includes planned entries whose supported procedures still need to be developed from the research notes.
% Use entry labels only when they provide concrete actions. Omit Prepare when no additional preparation is needed.

:::{image} /deploy-manage/images/serverless-migration-assets.svg
:alt: Follow the suggested sequence for the resources you use. Prepare Fleet and integrations, data structures, test data, Kibana content, Observability configuration, Security configuration, machine learning, inference endpoints, access, and client applications and ingestion tools. Test and validate the destination. Refine or recreate the project and repeat preparation if needed, or complete the migration and switch to production after validation.
:::

::::::{stepper}

:::::{step} Configure {{fleet}} and integrations
:anchor: migrate-to-serverless-configure-fleet

Install the integration packages and recreate the {{fleet}} configuration you rely on. If you organize integration assets or policies by [{{kib}} space](/deploy-manage/manage-spaces-fleet.md), create the required spaces in the destination before proceeding.

::::{dropdown} Install integration packages
:name: migrate-to-serverless-integrations

[Integration packages](/reference/fleet/install-uninstall-integration-assets.md) supply {{es}} and {{kib}} assets, such as templates, ingest pipelines, and dashboards. Install the required packages in the destination instead of copying their managed assets from the source.

- **Identify:** Review the installed integrations and their versions in the source {{kib}}, or use the [installed packages API]({{kib-apis}}operation/operation-get-fleet-epm-packages-installed) where available. Retrieve all pages when using the API. Select the packages you need in the new project.
- **Prepare:** Find each required package in the destination's [Integrations catalog](/reference/fleet/install-uninstall-integration-assets.md#install-integration-assets) and select an available version. If the package is already installed, compare its version with the one you intend to use before changing it. Record customizations for the separate [template](#migrate-to-serverless-component-templates) and [pipeline](#migrate-to-serverless-pipelines) migration procedures, including any direct edits to managed resources.
- **Migrate:** Follow [Install integration assets](/reference/fleet/install-uninstall-integration-assets.md#install-integration-assets) in the destination {{kib}}, or use the [package installation API]({{kib-serverless-apis}}operation/operation-post-fleet-epm-packages-pkgname-pkgversion), `POST /api/fleet/epm/packages/{pkgName}/{pkgVersion}`. API requests go to the {{kib}} endpoint. Install packages separately from configuring agent policies.
- **Verify:** Confirm that each selected package and version is installed successfully and inspect its supplied assets. Check that dashboards and other {{kib}} assets are available in the [required space](/deploy-manage/manage-spaces-fleet.md#spaces-manage-assets).

:::{note}
The Fleet Server integration package (`fleet_server`) is preinstalled in {{es}}, {{observability}}, and {{elastic-sec}} projects and does not need to be migrated.

Install only the integrations you still need. For example, omit the {{es}} or {{kib}} monitoring integrations if their only purpose was to monitor the source deployment and you plan to retire it.
:::

::::

::::{dropdown} Migrate {{fleet}} outputs and policies
:name: migrate-to-serverless-fleet

[Agent policies](/reference/fleet/agent-policy.md) configure groups of {{agent}}s. Their [integration policies](/reference/fleet/add-integration-to-policy.md) define what each integration collects, and [outputs](/reference/fleet/fleet-settings.md#output-settings) determine where agents send data. Recreate the user-managed configuration for the [packages installed earlier](#migrate-to-serverless-integrations).

Outputs, proxies, and Fleet Server hosts are shared across the deployment or project. With [space-aware {{fleet}}](/deploy-manage/manage-spaces-fleet.md), agent and integration policies are associated with spaces and can be shared across them. Older source deployments might still use the global policy model.

- **Identify:** Review the outputs, agent policies, and integration policies in your source {{fleet}} configuration. You can also use the {{kib}} APIs to retrieve [outputs]({{kib-apis}}operation/operation-get-fleet-outputs), [agent policies]({{kib-apis}}operation/operation-get-fleet-agent-policies), and [integration policies]({{kib-apis}}operation/operation-get-fleet-package-policies). For space-aware policies, use the corresponding space and record their space assignments, counting shared policies once. Retrieve all pages of policy results. Record the associations between policies, package versions, enabled inputs and streams, and output assignments for both collected data and agent monitoring. Distinguish explicit output assignments from inherited defaults.
- **Prepare:** Decide which outputs should send data to the new project and which external destinations you still need. Review the [{{fleet}} and {{agent}} restrictions for {{serverless-short}}](/reference/fleet/fleet-agent-serverless-restrictions.md). Obtain the credentials, certificates, and secret values needed to recreate outputs and integration settings. Source secret references are not transferable. Prepare any required [proxies](/reference/fleet/fleet-agent-proxy-support.md) before creating outputs that reference them. Compare source integration settings with the package versions installed in the destination, and adapt the configuration where those versions differ. Use the project's provided Fleet Server hosts instead of copying the source hosts.
- **Migrate:** Recreate the resources in this order, using the creation APIs linked below or the corresponding {{fleet}} configuration pages. For API requests, build the documented creation payloads rather than submitting complete GET responses. If you use the APIs, record the destination output and agent policy IDs. You will need them to recreate the policy associations in the following steps.

    1. **Prepare destination outputs.**

       - **Use the project's provided output** for data that should go to the new project.
       - **Recreate required custom outputs.** Use **Fleet** → **Settings** or [`POST /api/fleet/outputs`]({{kib-serverless-apis}}operation/operation-post-fleet-outputs). Restore their connection settings and secrets, and replace proxy references with destination IDs.

         New outputs of type `elasticsearch` must use the project's default {{es}} URL. For external destinations, use a supported type such as [Logstash](/reference/fleet/ls-output-settings.md), [Kafka](/reference/fleet/kafka-output-settings.md), or [Remote Elasticsearch](/reference/fleet/remote-elasticsearch-output.md), following its configuration requirements and restrictions.

       - **Set the default outputs** for integration data and agent monitoring.

    2. **Recreate agent policies.** [Create each policy](/reference/fleet/agent-policy.md#create-a-policy) in its intended destination space, or use the [create agent policy API]({{kib-serverless-apis}}operation/operation-post-fleet-agent-policies), `POST /api/fleet/agent_policies?sys_monitoring=false`. The query parameter avoids adding a System integration automatically. [Assign shared policies to the required spaces](/deploy-manage/manage-spaces-fleet.md#spaces-manage-policies) instead of creating a copy per space. Reproduce the required policy settings and replace explicit `data_output_id` and `monitoring_output_id` references with destination output IDs. Keep inherited assignments unset so they use the destination defaults.
    3. **Recreate integration policies.** [Add each integration to its agent policies](/reference/fleet/add-integration-to-policy.md), or use the [create package policy API]({{kib-serverless-apis}}operation/operation-post-fleet-package-policies), `POST /api/fleet/package_policies`. Use the destination package version and agent policy IDs in `policy_ids`. Restore the integration settings, secret values, and enabled or disabled state of inputs and streams. Replace any explicit `output_id` with the corresponding destination ID. If a policy is shared, recreate it once and associate it with the required destination agent policies.

- **Verify:** Confirm that the destination outputs and policies exist and have the expected settings, package versions, policy associations, space assignments, and enabled inputs and streams. Check output assignments for both collected data and agent monitoring, including [output precedence](/reference/fleet/integration-level-outputs.md#_order_of_precedence). When you [validate the new environment](migrate-to-serverless-test-and-validate.md#migrate-to-serverless-test), use test clients to confirm that agents collect and deliver data. Keep production agents connected to the source until the [production transition](migrate-to-serverless-production.md).

::::

:::::

:::::{step} Prepare data structures and processing
:anchor: migrate-to-serverless-set-up

Recreate the {{es}} configuration you use to structure, process, and search data, including index templates, ingest pipelines, stored scripts, synonym sets, and enrich policies.

% TODO: Develop the procedures for transforms and other data structures and processing resources as their procedures are verified.
% Editorial grouping informed by Elevate Knowledge; retain only verified creation prerequisites, not the executor's entire ordering.

::::{dropdown} Stored scripts and search templates
:name: migrate-to-serverless-scripts

[Stored scripts](/explore-analyze/scripting/modules-scripting-store-and-retrieve.md) let applications and other resources reference reusable scripts by ID. Stored search templates also use the script APIs.

- **Identify:** Retrieve each stored script or search template you need by ID with the [get stored script API]({{es-apis}}operation/operation-get-script), `GET /_scripts/{id}`.

    If you're unsure what the source deployment stores, use the [cluster state API]({{es-apis}}operation/operation-cluster-state) to list its stored scripts and search templates.

    ```console
    GET /_cluster/state/metadata?filter_path=metadata.stored_scripts
    ```

    Check which IDs your applications, queries, and ingest pipelines reference to decide which resources to migrate.

- **Migrate:** Recreate each definition with [the create or update script API]({{es-serverless-apis}}operation/operation-put-script), `PUT /_scripts/{id}`, using the same script ID to preserve existing references. Use the returned `script` object as the request's `script` value, excluding response fields such as `_id` and `found`.
- **Verify:** Retrieve the destination script and compare its definition with the source. When you [validate the new environment](migrate-to-serverless-test-and-validate.md#migrate-to-serverless-test), test the script in the queries, search templates, or pipelines that use it.

::::

::::{dropdown} Synonyms
:name: migrate-to-serverless-synonyms

[Synonym rules](/solutions/search/full-text/search-with-synonyms.md) let analyzers match equivalent terms. In the source deployment, these rules can come from managed sets, inline definitions, or files.

- **Identify:** Find managed sets on the [**Synonyms** page](/solutions/search/full-text/search-with-synonyms.md#synonyms-store-synonyms-kibana) in the source {{kib}}, where available. To retrieve them through APIs, list the sets with [the get synonym sets API]({{es-apis}}operation/operation-synonyms-get-synonyms-sets), `GET /_synonyms`, and retrieve their rules with [the get synonym set API]({{es-apis}}operation/operation-synonyms-get-synonym), `GET /_synonyms/{id}`. Retrieve all pages of both sets and rules.

    For inline or file-based rules, review the analyzers in the source index settings and templates. Collect the inline definitions and the files referenced by `synonyms_path`.

- **Prepare:** File-based synonym rules are unavailable in {{serverless-short}}. For search-time analysis, move file-based rules to API-managed sets and update the [analyzer references](/solutions/search/full-text/search-with-synonyms.md#synonyms-synonym-token-filters). Create those sets before you create indices that reference them. For index-time analysis, define the rules [inline](/solutions/search/full-text/search-with-synonyms.md#synonyms-store-synonyms-inline) with the `synonym` token filter.
- **Migrate:** Recreate each set with [the create or update synonym set API]({{es-serverless-apis}}operation/operation-synonyms-put-synonym), `PUT /_synonyms/{id}`, sending all its rules in `synonyms_set`. Preserve the set ID or update analyzer references. You can also recreate sets through the [Synonyms UI](/solutions/search/full-text/search-with-synonyms.md#synonyms-store-synonyms-kibana) where available.
- **Verify:** Retrieve the destination rules and compare them with the source. After preparing the dependent index, [test its analyzer](/solutions/search/full-text/search-with-synonyms.md#synonyms-test-analyzer) and run representative synonym queries.

::::

::::{dropdown} Enrich policies and reference data
:name: migrate-to-serverless-enrich

An [enrich processor](/manage-data/ingest/transform-enrich/data-enrichment.md) adds fields from reference data to incoming documents. For each enrich policy your pipelines use, transfer the reference data, then recreate and run the policy in the destination before migrating those pipelines.

The following steps use the {{es}} APIs. You can also view, create, and run enrich policies in {{kib}} under **Index Management** → **Enrich Policies**.

- **Identify:** Retrieve source enrich policies with [the get enrich policy API]({{es-apis}}operation/operation-enrich-get-policy), `GET /_enrich/policy`.
- **Migrate:** For each policy, follow this sequence:

    1. **Prepare the reference data.** The policy's `indices` field, inside its `match`, `range`, or `geo_match` definition, identifies the reference indices or data streams to transfer. Migrate them from the source environment following [Transfer data](migrate-to-serverless-transfer-data.md), preserving the source mappings.
    2. **Create the policy.** Recreate the source policy with the same name and configuration using [the create enrich policy API]({{es-serverless-apis}}operation/operation-enrich-put-policy), `PUT /_enrich/policy/{name}`. Update `indices` if you renamed the reference indices or data streams in the destination.
    3. **Run the policy.** Use [the execute enrich policy API]({{es-serverless-apis}}operation/operation-enrich-execute-policy), `PUT /_enrich/policy/{name}/_execute?wait_for_completion=true`. Running the policy generates the destination's `.enrich-*` system index. You do not need to migrate that index from the source. Confirm that the response reports `status.phase: COMPLETE`.

- **Verify:** Before proceeding to [ingest pipelines](#migrate-to-serverless-pipelines), confirm that all required enrich policies have their reference data in the destination and have run successfully against that data.

% TODO: Add an example using the user's tested LDAP reference data and user UUID enrichment once the exact lab definitions and sample documents are available.

::::

::::{dropdown} Ingest pipelines
:name: migrate-to-serverless-pipelines

[Ingest pipelines](/manage-data/ingest/transform-enrich/ingest-pipelines.md) transform incoming documents before indexing. Migrate your custom pipelines, including `@custom` integration extensions. The [integration packages you install](#migrate-to-serverless-integrations) provide their managed pipelines.

The following guidance uses the {{es}} APIs. You can also create, manage, and test pipelines on {{kib}}'s **Ingest pipelines** management page.

- **Identify:** Retrieve source definitions with [the get pipeline API]({{es-apis}}operation/operation-ingest-get-pipeline), `GET /_ingest/pipeline` or `GET /_ingest/pipeline/{id}`.
- **Prepare:** Resolve the references in each pipeline's processors:

    - For `enrich` processors, complete the [enrich policy and reference data migration](#migrate-to-serverless-enrich) first.
    - For `script` processors using `id`, migrate the referenced [stored scripts](#migrate-to-serverless-scripts).

- **Migrate:** Recreate each pipeline with the same ID and configuration using [the create or update pipeline API]({{es-serverless-apis}}operation/operation-ingest-put-pipeline), `PUT /_ingest/pipeline/{id}`. Use the definition under that ID in the GET response as the request body. Omit the system-generated root fields `created_date`, `created_date_millis`, `modified_date`, and `modified_date_millis` if present. Update resource references if their IDs changed in the destination.
- **Verify:** Retrieve the destination pipeline definitions and compare them with the source, accounting for any updated resource references. When you [validate the new environment](migrate-to-serverless-test-and-validate.md#migrate-to-serverless-test), send representative documents through the pipelines and confirm that the processed documents contain the expected fields and values.

::::

::::{dropdown} Component templates
:name: migrate-to-serverless-component-templates

[Component templates](/manage-data/data-store/templates.md#component-templates) define reusable mappings, settings, and aliases that index templates apply to new indices and data streams. Many integration package index templates reference `@custom` component templates as supported extension points for mapping and setting customizations. When preparing the new project, account for these customizations and any other component templates you rely on.

The following guidance uses the {{es}} APIs. You can also view, create, and manage component templates in {{kib}} under **Index Management** → **Component Templates**.

- **Identify:** List source components with [the get component templates API]({{es-apis}}operation/operation-cluster-get-component-template). Select your custom components and integration extensions, such as `@custom` components.
- **Prepare:** Compare `template.settings` with the [settings available in Serverless](elasticsearch://reference/elasticsearch/index-settings/serverless.md). Remove unsupported settings, such as `index.number_of_shards` and `index.number_of_replicas`. If configured, `index.refresh_interval` must be `5s` or higher, or `-1` to disable automatic refreshes. [Adapt ILM references](#migrate-to-serverless-lifecycle) where present. Preserve other mappings, aliases, and user metadata.
- **Migrate:** Create each component with [the create or update component template API]({{es-serverless-apis}}operation/operation-cluster-put-component-template), or recreate it in {{kib}}. For the API, use the selected entry's `component_template` object from the GET response as a starting point, retaining only fields accepted by the destination API. Review any existing destination definition before replacing it.
- **Verify:** Retrieve the destination component and compare its definition with the source, accounting for the settings and lifecycle adaptations you made.

:::{tip}
Use `_meta.managed` to identify templates explicitly marked as managed. The `@custom` suffix identifies customization candidates and does not determine their managed status. A missing flag means the resource is unmarked, not necessarily user-created. Review your customizations, including any direct modifications to managed assets.
:::

For example, if a source component template contains the following definition:

```json
{
  "template": {
    "settings": {
      "index.number_of_replicas": "1",
      "index.lifecycle.name": "logs-retention"
    }
  }
}
```

Remove the replica setting managed by {{serverless-short}}. If, for example, the original {{ilm-init}} policy retains data for 60 days, you could replace its reference with the following data stream lifecycle configuration:

```json
{
  "template": {
    "lifecycle": {
      "data_retention": "60d",
      "enabled": true
    }
  }
}
```

This configures retention for new data streams without reproducing other {{ilm-init}} actions. For data streams that already exist in the destination, [update their lifecycle separately](/manage-data/lifecycle/data-stream/tutorial-update-existing-data-stream.md#set-lifecycle).

::::

::::{dropdown} Index templates
:name: migrate-to-serverless-templates

[Composable index templates](/manage-data/data-store/templates.md#index-templates) determine the configuration applied when a matching index or data stream is created. They can contain configuration directly and optionally reference component templates.

Referenced component templates must exist when you create an index template, except those listed in `ignore_missing_component_templates`.

The following guidance uses the {{es}} APIs. You can also view, create, and manage index templates in {{kib}} under **Index Management** → **Index Templates**.

- **Identify:** List source templates with [the get index templates API]({{es-apis}}operation/operation-indices-get-index-template). Select your custom templates and record their `index_patterns`, `priority`, `composed_of`, and any `data_stream` configuration. Leave integration-managed templates to the [installed packages](#migrate-to-serverless-integrations).
- **Prepare:** Adapt settings and lifecycle configuration defined directly in the index template. Remove [settings unavailable in {{serverless-short}}](elasticsearch://reference/elasticsearch/index-settings/serverless.md), such as shard and replica counts. If configured, `index.refresh_interval` must be `5s` or higher, or `-1` to disable automatic refreshes. [Adapt {{ilm}} configuration](#migrate-to-serverless-lifecycle) where present. Preserve the order of entries in `composed_of`, because later components override earlier ones. Use `GET /_index_template` in the destination to compare existing patterns and priorities with your template, then [resolve any overlaps](/manage-data/data-store/templates.md#avoid-index-pattern-collisions).
- **Migrate:** Create each template with [the create or update index template API]({{es-serverless-apis}}operation/operation-indices-put-index-template), or recreate it in {{kib}}. For the API, use the selected entry's `index_template` object from the GET response as a starting point, retaining only fields accepted by the destination API. Review any existing destination definition before replacing it.
- **Verify:** Retrieve the destination definition, then [simulate the configuration for an index]({{es-serverless-apis}}operation/operation-indices-simulate-index-template) for a representative destination name. Check mappings, settings, aliases, and lifecycle configuration, including which template takes precedence. Template changes do not update existing indices or backing indices.

    For example, after migrating an index template and its component templates for the pattern `application-logs-*`, check the configuration for a matching destination name:

    ```console
    POST /_index_template/_simulate_index/application-logs-default
    ```

::::

::::{dropdown} Legacy index templates
:name: migrate-to-serverless-legacy-templates

```{applies_to}
serverless: unavailable
```

Legacy index templates are not supported in {{serverless-short}}. Convert those you still need to composable index templates.

- **Identify:** Retrieve the source definitions with [the get legacy index templates API]({{es-apis}}operation/operation-indices-get-template), `GET /_template`.
- **Prepare:** Compare their `index_patterns` with the index names your applications still create. Check whether a composable template already matches those names, because [composable templates take precedence over legacy templates](/manage-data/data-store/templates.md#precedence-and-resolution-rules). Select only the configuration your destination still needs.
- **Migrate:** Recreate that configuration following the [index template guidance](#migrate-to-serverless-templates), optionally using [component templates](#migrate-to-serverless-component-templates). Account for differences in precedence: matching legacy templates can merge, while composable index templates select the highest-priority match.

:::{note}
Templates apply when indices are created. Copying documents from an existing index does not by itself require recreating the legacy template that originally configured it.
:::

::::

::::{dropdown} Lifecycle policies
:name: migrate-to-serverless-lifecycle

```{applies_to}
serverless: unavailable
```

{{ilm-cap}} policies are not supported in {{serverless-short}} and cannot be migrated. If {{ilm-init}} manages data streams or regular indices in the source environment, migrate their data to data streams and use [data stream lifecycle](/manage-data/lifecycle/data-stream.md) in the destination. Refer to [Migrate {{ilm-init}}-managed data streams to data stream lifecycle](/manage-data/lifecycle/data-stream/tutorial-migrate-ilm-managed-data-stream-to-data-stream-lifecycle.md) for guidance on replacing {{ilm}} with data stream lifecycle.

{{serverless-short}} does not expose data tiers. Elastic fully manages sharding and the underlying storage infrastructure, so you do not need to reproduce {{ilm}} actions such as shrink, force merge, or tier migration. Use data stream lifecycle to configure retention and, when needed, downsampling.

::::

:::::

::::{step} Transfer data for testing
:anchor: migrate-to-serverless-data

You can transfer a representative subset of data before migrating Kibana content. This lets you verify your data structures and ingest pipelines and check Kibana content as you migrate it. You can also transfer the test data after preparing the remaining resources and before validating the destination.

If you plan to keep this project for production, you can also transfer all the historical data you need that no longer changes. Follow [Transfer data to {{serverless-full}}](migrate-to-serverless-transfer-data.md) for instructions on selecting, copying, and verifying the data.

::::

:::::{step} Migrate content and configuration in {{kib}}
:anchor: migrate-to-serverless-kibana

Use this section to migrate or recreate user-managed content and configuration in {{kib}}, including spaces, dashboards and visualizations, and resources specific to search, {{observability}}, and {{elastic-sec}}. For each resource, use its supported mechanism: saved object export and import, a dedicated workflow or public API, or manual recreation.

The following procedures group related {{kib}} assets by functionality. Assets that use the same mechanism can be migrated together, while the separate procedures highlight considerations specific to each group.

Unless stated otherwise, API requests in this section use the {{kib}} endpoint. To make [API calls to a non-default space](/deploy-manage/manage-spaces.md#spaces-api-requests), include `/s/{space_id}` in the request path and repeat the procedure for each required space.

::::{dropdown} Spaces
:name: migrate-to-serverless-spaces


[{{kib}} spaces](/deploy-manage/manage-spaces.md) organize saved objects and access into separate environments. Saved object export and import operates within a space and does not create the destination space. Prepare the required destination spaces before migrating their content.

- **Identify:** Retrieve the source space definitions with [the get spaces API]({{kib-apis}}operation/operation-get-spaces-space), `GET /api/spaces/space`.
- **Migrate:** Recreate each required space in the destination from the **Spaces** management page or with [the create space API]({{kib-serverless-apis}}operation/operation-post-spaces-space). The default destination space already exists. Preserve each source space ID when practical because you cannot change it after creating the space.
- **Verify:** Confirm that each destination space has the intended ID and settings. Use that ID in the space-specific requests in the following procedures, and recreate its access when you [prepare project access](#migrate-to-serverless-access).

::::

::::{dropdown} Dashboards, visualizations, and {{data-sources}}
:name: migrate-to-serverless-saved-objects


Use [{{kib}} saved object export and import](/explore-analyze/find-and-organize/saved-objects.md#saved-objects-import-and-export) to migrate compatible dashboards, Lens and other saved visualizations, maps, Discover sessions, {{data-sources}}, saved queries, tags, and annotation groups.

- **Identify:** In each source space, use the **{{saved-objects-app}}** page to inventory the exportable content. Focus on objects created by your users, including customized copies of packaged content, and do not select managed content that the destination integrations provide. Select standalone objects that your dashboards do not reference separately, because exporting a dashboard does not include unrelated content.

    You can also use the [Saved Objects APIs]({{kib-apis}}group/endpoint-saved-objects) to inventory exportable objects and filter the results. When an export includes the `managed` field, a value of `true` can help identify managed content. Treat `false` or a missing field as unmarked, not as proof that the object was created by a user.

- **Prepare:** Check [version compatibility](/explore-analyze/find-and-organize/saved-objects.md#_compatibility_across_versions), destination feature availability, and existing destination objects.
- **Migrate:** Export the selected objects from the source space and import the resulting NDJSON file into the corresponding destination space:

    - The {{kib}} UI includes related objects by default.
    - With [the export API]({{kib-apis}}operation/operation-post-saved-objects-export), `POST /api/saved_objects/_export`, set `includeReferencesDeep` to `true` to include referenced objects. Use [the import API]({{kib-serverless-apis}}operation/operation-post-saved-objects-import), `POST /api/saved_objects/_import`, in the destination.
    - Treat the exported NDJSON as opaque and do not edit it.
    - Use `overwrite=true` only for destination objects that you have reviewed and intend to replace. The `createNewCopies` option avoids conflicts by generating new IDs, which can break weak links such as URLs embedded in Markdown panels.

- **Verify:** Review the import response's `successResults` and `errors`, including any generated destination IDs and unresolved references. Confirm that the imported resources are present and can be opened without errors. If you have already transferred data to the destination, verify that visualizations, filters, links, and queries load the expected content. Otherwise, defer this check until after the data migration.

::::

::::{dropdown} {{connectors-ui}}
:name: migrate-to-serverless-connectors


[{{kib}} connectors](/deploy-manage/manage-connectors.md) are available across {{serverless-short}} project types, but the available connector types depend on the destination project type and feature tier. Connectors are isolated to the space in which they are created, so migrate each connector to every destination space that requires it.

{{rules-ui}}, cases, and workflows can reference connectors. At this stage, you can migrate all required connectors or defer those that will be included as related objects when you export rules or cases. Do not defer connectors used by workflows or other resources whose export does not include them.

- **Identify:** In each source space, use the **{{saved-objects-app}}** page to select the user-created connectors required by your rules, cases, and other resources. For a programmatic inventory, use the [get connectors API]({{kib-apis}}operation/operation-get-actions-connectors).
- **Migrate:** Use saved object export and import in {{kib}} or the {{saved-objects-app}} [export]({{kib-apis}}operation/operation-post-saved-objects-export) and [import]({{kib-serverless-apis}}operation/operation-post-saved-objects-import) APIs to migrate the selected connectors. Connector IDs are immutable and identify the connectors referenced by dependent resources. Avoid `createNewCopies`, which generates new IDs. If you recreate a connector manually, assign its source ID when you create it or update every resource that references it.
- **Verify:** Re-enter any secrets or complete any authorization required after import. [Test each connector](/explore-analyze/alerting/alerts/testing-connectors.md) from the **{{connectors-ui}}** page or with the [run connector API]({{kib-serverless-apis}}operation/operation-post-actions-connector-id-execute) before enabling resources that use it.

::::

::::{dropdown} {{observability}} rules
:name: migrate-to-serverless-observability-rules
:applies_to: { serverless: { observability: ga } }

[{{observability}} rules](/solutions/observability/incident-management/alerting.md) use the same saved object export and import mechanism and APIs as dashboards. Exported rules are inactive, and their execution history and operational state are not included.

- **Identify:** List the source rules with the [get rules API]({{kib-apis}}operation/operation-get-alerting-rules-find), `GET /api/alerting/rules/_find`. Retrieve all pages, select the rules that the destination supports, and record their connectors and other dependencies.
- **Migrate:** Follow [rule export and import](/solutions/observability/incident-management/create-manage-rules.md#observability-create-manage-rules-import-and-export-rules), using `POST /api/saved_objects/_export` and `POST /api/saved_objects/_import`. Include related objects (`includeReferencesDeep: true` with the API) so that the export contains referenced connectors and other dependencies. Connector secrets are not included. If you migrated a connector earlier, retain the existing destination connector when resolving the import conflict instead of overwriting it.
- **Verify:** Check the imported rules' data sources, queries, connectors, permissions, and feature dependencies. For rules that use {{ml}}, prepare the referenced [anomaly detection jobs](#migrate-to-serverless-anomaly-jobs). Test their actions.

    When the destination is ready, sign in to {{kib}} with the [roles and privileges the rules need](/solutions/observability/incident-management/create-manage-rules.md#_required_permissions) and enable them. {{kib}} generates the [API key used to run an imported rule](/explore-analyze/alerting/alerts/alerting-setup.md#alerting-authorization) when you enable it.

::::

::::{dropdown} Security detection rules
:name: migrate-to-serverless-security-rules
:applies_to: { serverless: { security: ga } }

[Security detection rules](/solutions/security/detect-and-alert/detection-rule-concepts.md) have dedicated export and import workflows and APIs. These workflows cover rule definitions and related resources such as actions, connectors, and exception lists. Do not migrate detection rules with the generic saved object APIs.

- **Identify:** List the source rules with the [find detection rules API]({{kib-apis}}operation/operation-findrules), `GET /api/detection_engine/rules/_find`. Inventory custom rules and prebuilt rules with source-specific state or configuration, such as enabled state, actions, exceptions, or direct edits. Do not select every installed prebuilt rule by default. Record the selected rules' `rule_id` values and dependencies. Also inventory value lists used by rule exceptions, Endpoint exceptions required by your policies, and referenced {{data-sources}}.
- **Prepare:** [Configure users and project roles](#migrate-to-serverless-users-and-roles) with the [privileges required to manage and run detection rules](/solutions/security/detect-and-alert/detections-privileges.md) in the destination space. If you import through the API, use a dedicated API key with the privileges required to import and run the rules. The import operation assigns that key to the rules it creates or updates.

    [Install the required Elastic prebuilt rules](/solutions/security/detect-and-alert/install-prebuilt-rules.md) in the destination. Compare their source and destination versions and resolve version differences before importing source configuration. For rules that use {{ml}}, also prepare the referenced [anomaly detection jobs](#migrate-to-serverless-anomaly-jobs) before enabling the rules.
- **Migrate:** Migrate the selected rules and the resources they require:

    - **Rules, actions, connectors, and exception lists:** You can [export and import detection rules in the {{kib}} UI](/solutions/security/detect-and-alert/manage-detection-rules.md#import-export-rules-ui). To use the APIs, export from the source deployment with [`POST /api/detection_engine/rules/_export`]({{kib-apis}}operation/operation-exportrules) and import into the destination project with [`POST /api/detection_engine/rules/_import`]({{kib-serverless-apis}}operation/operation-importrules).

      :::{note}
      The import can create an enabled rule or enable a rule it overwrites. To keep rules inactive until you validate them, turn off any matching rules in the destination and set `enabled` to `false` for each rule in the `.ndjson` file before importing.
      :::

      Use `overwrite=true` for rules you want to update in the destination. For a matching `rule_id`, {{serverless-short}} skips the rule if its settings and enabled state match the export. If they differ, the import can apply the source configuration to the installed rule. If you migrated connectors earlier, keep `overwrite_action_connectors=false`. Restore connector secrets after import.
    - **Value lists:** Rule exports do not include the contents of value lists used by exceptions. From **Manage value lists**, export each required list from the source and import it into the corresponding destination space. You can instead use the [export value list items API]({{kib-apis}}operation/operation-exportlistitems) and [import value list items API]({{kib-serverless-apis}}operation/operation-importlistitems). Importing a file with the same name as an existing list appends its values to that list.
    - **Endpoint exceptions:** Follow [Import and export Endpoint exceptions](/solutions/security/manage-elastic-defend/elastic-endpoint-exceptions.md#import-export-endpoint-exceptions) to export the source exceptions as an NDJSON file and import it into the destination. Import adds entries without replacing existing exceptions. Review policy assignments after import because assignments to policies that do not exist in the destination are removed.
    - **{{data-sources}}:** Ensure that every referenced {{data-source}} exists in the corresponding destination space with the same ID. If it was not already migrated with a dashboard or other saved object, migrate it with [saved object export and import](#migrate-to-serverless-saved-objects). Do not use `createNewCopies`.

- **Verify:** Review the import summary and conflicts for rules, exception lists, and connectors. An existing connector can produce a connector conflict even when the rule imports successfully. Confirm that the required value lists, Endpoint exceptions, and {{data-sources}} are available in the correct space. Confirm each rule's enabled state, dependencies, permissions, actions, and prebuilt rule update status before allowing it to run.

    If you imported rules with the temporary migration API key, sign in to {{kib}} with the roles the rules need and [update their API keys](/explore-analyze/alerting/alerts/rules-and-elastic-cloud-api-keys.md#missing-api-key-tag) before revoking the temporary key.

::::

::::{dropdown} Cases
:name: migrate-to-serverless-cases
:applies_to: { serverless: { observability: ga, security: ga } }

Cases are available in {{observability}} and {{elastic-sec}} projects. Migrate them in their original space and solution context.

- **Identify:** Review the selected cases and their attachments. Identify any files, alerts, or Timelines that you need to retain separately from the case export.
- **Migrate:** [Export and import cases](/explore-analyze/cases/manage-cases.md#export-import-cases) with saved objects, including related objects. The export includes connectors, user actions, text comments, and supported saved object attachments. It does not include connector secrets, attached files, alerts, or Timelines. If you migrated a connector earlier, retain the existing destination connector when resolving the import conflict instead of overwriting it. Recreate Cases configuration, such as the default connector, custom fields, and templates, separately in the destination.
- **Verify:** Open the imported cases and check their comments, attachments, saved object references, and connectors. Re-authenticate imported connectors when prompted.

::::

::::{dropdown} Maintenance windows
:name: migrate-to-serverless-maintenance-windows
:applies_to: { serverless: { observability: ga, security: ga } }

Maintenance windows are available in {{observability}} and {{elastic-sec}} projects. They are not included in saved object export and import.

- **Identify:** Retrieve the source definitions with the [find maintenance windows API]({{kib-apis}}operation/operation-get-maintenance-window-find), `GET /api/maintenance_window/_find`.
- **Migrate:** Recreate each required window from the **Maintenance Windows** page or with the [create maintenance window API]({{kib-serverless-apis}}operation/operation-post-maintenance-window), `POST /api/maintenance_window`.
- **Verify:** Confirm that each window has the intended status, schedule, recurrence, filters, and effect on rules in the destination.

::::

::::{dropdown} Workflows
:name: migrate-to-serverless-workflows


Workflows are available across {{serverless-short}} project types with the appropriate feature tier. Migrate user-managed workflows, not managed workflows supplied by Elastic features.

- **Identify:** Review the selected workflow definitions for references to connectors, other workflows, and source-specific endpoints or resource IDs. Identify which references need to change for the destination.
- **Migrate:** Use the [export workflows API]({{kib-apis}}operation/operation-post-workflows-export), `POST /api/workflows/export`, and the destination [bulk create workflows API]({{kib-serverless-apis}}operation/operation-post-workflows), `POST /api/workflows`. Map the exported `entries` to the `workflows` creation payload. The export response is not itself a create request. You can also recreate individual YAML definitions from the **Workflows** page.
- **Verify:** Before enabling the migrated workflows, verify their dependencies, permissions, credentials, triggers, schedules, and external effects. Run controlled tests in the destination. Execution history is not migrated.

% TODO: Develop SLOs, Timelines, Synthetics, Reporting schedules, Streams, Endpoint artifacts, Attack Discovery, and other feature-specific configuration from the research notes without implying saved object coverage.
::::

::::{dropdown} Query rulesets
:name: migrate-to-serverless-search-configuration
:applies_to: { serverless: { elasticsearch: ga } }

[Query rulesets](elasticsearch://reference/elasticsearch/rest-apis/searching-with-query-rules.md#query-rules) group rules that pin or exclude documents when a search query matches specific criteria. Use the {{es}} endpoint for this procedure.

- **Identify:** Retrieve each ruleset from the source with the [get query ruleset API]({{es-apis}}operation/operation-query-rules-get-ruleset), `GET /_query_rules/{ruleset_id}`.
- **Migrate:** Update the index names and document IDs referenced by rule actions if they change in the destination. Send the `rules` array in its original order with the [create or update query ruleset API]({{es-serverless-apis}}operation/operation-query-rules-put-ruleset), `PUT /_query_rules/{ruleset_id}`. Check for an existing ruleset before reusing the source ID. If you use a new ID, update the queries that reference it.
- **Verify:** After transferring test data, run representative queries that use the ruleset and check that the expected documents are pinned or excluded.

::::

::::{dropdown} Search Applications
:name: migrate-to-serverless-search-applications
:applies_to: { serverless: { elasticsearch: beta } }

[Search Applications](/solutions/elasticsearch-solution-project/search-applications.md) use a named search endpoint to run a search template over one or more indices. In {{es-serverless}} projects, manage them through the {{es}} API.

- **Identify:** Retrieve each application with the [get search application API]({{es-apis}}operation/operation-search-application-get), `GET /_application/search_application/{name}`. Record the indices and search template it uses.
- **Migrate:** Create the referenced indices before recreating the application. Use the [create or update search application API]({{es-serverless-apis}}operation/operation-search-application-put), `PUT /_application/search_application/{name}`, with the destination `indices`. Include the source `template` if present, and set `create=true` to protect any existing application with the same name. If you use a new name, update the clients that reference it.
- **Verify:** After transferring test data, run representative requests with the [search application search API]({{es-serverless-apis}}operation/operation-search-application-search) and check the results.

::::

:::::


:::::{step} Prepare AI and {{ml}} resources
:anchor: migrate-to-serverless-inference

Prepare the {{ml}} jobs and datafeeds, trained models, {{infer}} endpoints, and custom {{agent-builder}} resources you need in the new project. Include {{ml}} resources configured directly in **Machine Learning** and those created from {{observability}} or {{elastic-sec}} features.

For model inference in {{es}} {{vectordb}} projects, use [{{infer}} endpoints](#migrate-to-serverless-inference-endpoints) backed by Elastic Inference Service (EIS) or external providers.

In {{observability}} projects, {{ml}} jobs require [Observability Complete](/solutions/observability/observability-serverless-feature-tiers.md). In {{elastic-sec}} projects, they require [Security Analytics Essentials or Complete](/solutions/security/security-serverless-feature-tiers.md). The {{infer}} management UI is unavailable in Observability Logs Essentials.

::::{dropdown} Anomaly detection jobs and datafeeds
:name: migrate-to-serverless-anomaly-jobs
:applies_to: { serverless: { vectordb: unavailable } }

[Anomaly detection jobs](/explore-analyze/machine-learning/anomaly-detection.md) learn patterns in time series data and identify unusual behavior. Their datafeeds define which data they analyze. You can create custom jobs or use prebuilt jobs from {{observability}}, {{elastic-sec}}, or an integration.

- **Identify:** View source jobs and {{dfeeds}} on **Anomaly Detection Jobs** in {{kib}}, or use the [get anomaly detection jobs API]({{es-apis}}operation/operation-ml-get-jobs) and [get {{dfeeds}} API]({{es-apis}}operation/operation-ml-get-datafeeds).
- **Prepare:** Recreate required filter lists before importing jobs. Missing referenced filter lists cause the import to fail.
- **Migrate:** Recreate unchanged prebuilt jobs from the corresponding [Security](/solutions/security/detect-and-alert/machine-learning.md#ml-job-settings-interface) or [Observability](/solutions/observability/logs/inspect-log-anomalies.md) feature. For custom or modified jobs, follow [Export and import anomaly detection jobs](/explore-analyze/machine-learning/setting-up-machine-learning.md#move-anomaly-detection-jobs). Adapt {{dfeed}} indices and restore calendars and space assignments. Preserve job IDs referenced by rules, or update those references.
- **Verify:** Run jobs and {{dfeeds}} over the intended historical interval and confirm that they process destination data and produce results. Job exports contain configuration only, so imported jobs must rebuild their learned models from that data.

::::

::::{dropdown} Data frame analytics jobs
:name: migrate-to-serverless-analytics-jobs
:applies_to: { serverless: { vectordb: unavailable } }

[Data frame analytics jobs](/explore-analyze/machine-learning/data-frame-analytics.md) write their results to an index. The job export contains only the configuration. To retain a trained model from a regression or classification job, transfer the model separately as described in [Trained models](#migrate-to-serverless-trained-models).

- **Identify:** View source jobs on **Data Frame Analytics Jobs** in {{kib}}, or use the [get data frame analytics jobs API]({{es-apis}}operation/operation-ml-get-data-frame-analytics).
- **Prepare:** Transfer the required source data before importing the jobs.
- **Migrate:** Follow [Export and import data frame analytics jobs](/explore-analyze/machine-learning/setting-up-machine-learning.md#move-dataframe-analytics-jobs), adapting source and destination index references.
- **Verify:** Run the required analyses against destination data and check the output indices and results.

::::

::::{dropdown} Trained models hosted in the project
:name: migrate-to-serverless-trained-models
:applies_to: { serverless: { vectordb: unavailable } }

[Trained models](/explore-analyze/machine-learning/data-frame-analytics/ml-trained-models.md) perform {{infer}} inside your project for tasks such as classification, regression, and text embedding generation. They include models produced by data frame analytics jobs and pretrained NLP models used by ingest pipelines and applications.

- **Identify:** View source models on **{{models-app}}** in {{kib}}, or use the [get trained models API]({{es-apis}}operation/operation-ml-get-trained-models).
- **Migrate:** Use the procedure for the model type:

    - For built-in models, [install the corresponding model](/explore-analyze/machine-learning/nlp/ml-nlp-built-in-models.md) in the destination.
    - For custom data frame analytics models, follow [Exporting and importing models](/explore-analyze/machine-learning/data-frame-analytics/ml-trained-models.md#export-import).
    - For custom NLP models, [import the model and vocabulary using {{product.eland}}](/explore-analyze/machine-learning/nlp/ml-nlp-import-model.md), then [start its deployment](/explore-analyze/machine-learning/nlp/ml-nlp-deploy-model.md).

    Preserve referenced IDs and recreate aliases, or update the resources that use them. Serverless model deployments always use [adaptive allocations](/deploy-manage/autoscaling/trained-model-autoscaling.md).

- **Verify:** [Test {{infer}}](/explore-analyze/machine-learning/nlp/ml-nlp-test-inference.md) with the same sample inputs in the source and destination and compare the results. Use the IDs or aliases your pipelines and applications reference.

::::

::::{dropdown} {{infer-cap}} endpoints
:name: migrate-to-serverless-inference-endpoints


[{{infer-cap}} endpoints](/explore-analyze/elastic-inference.md) provide named access to models hosted in the project, EIS, or external providers.

For embedding generation during migration, review the [data transfer considerations](migrate-to-serverless-transfer-data.md#migrate-to-serverless-transfer-considerations).

- **Identify:** View source endpoints on **Elastic Inference** or **External Inference** in {{kib}} (**Inference endpoints** in earlier versions), or use the [get {{infer}} endpoint API]({{es-apis}}operation/operation-inference-get).
- **Prepare:** Obtain provider credentials for external endpoints. The get endpoint API does not return stored secrets.
- **Migrate:** Recreate custom endpoints with the [create {{infer}} endpoint API]({{es-serverless-apis}}operation/operation-inference-put), using the same service, model, and settings. Preserve `inference_id` or update its references. For default endpoints, use the destination's equivalent when its model and configuration meet your requirements.
- **Verify:** Send representative inputs using the [{{infer}} API]({{es-serverless-apis}}group/endpoint-inference) and confirm that each endpoint produces the expected results.
::::

::::{dropdown} {{agent-builder}} agents and tools
:name: migrate-to-serverless-agent-builder

Recreate the custom agents and tools you need in each destination {{kib}} space. For API requests to a non-default space, include `/s/{space_id}` in the request path.

- **Identify:** In each source space, review **Agents** and **Tools**, or use the [list agents API]({{kib-apis}}operation/operation-get-agent-builder-agents) and [list tools API]({{kib-apis}}operation/operation-get-agent-builder-tools). Record agent instructions, tool assignments, and dependencies such as indices, model settings, connectors, and workflows.
- **Prepare:** Check that [{{agent-builder}}](/explore-analyze/ai-features/agent-builder/get-started.md) is available in the destination project. Create the required spaces and prepare the resources the agents and tools use. Update references that point to the source deployment.
- **Migrate:** Recreate custom tools before the agents that use them. Use the **Tools** and **Agents** pages or the [create tool API]({{kib-serverless-apis}}operation/operation-post-agent-builder-tools) and [create agent API]({{kib-serverless-apis}}operation/operation-post-agent-builder-agents). Reuse tool and agent IDs when possible, or update any references to them.
- **Verify:** After transferring test data, run representative prompts in each destination space. Confirm that the agents use the intended model and tools and return the expected results with a test user's privileges.

::::

:::::

:::::{step} Configure security and access
:anchor: migrate-to-serverless-access

Use your inventory to prepare user and application access, external authentication, network restrictions, and connections between projects. Adapt the source configuration to the access and connectivity options available in {{serverless-short}}.

::::{dropdown} Users and roles
:name: migrate-to-serverless-users-and-roles

{{serverless-short}} uses {{ecloud}} organization users instead of deployment-local users. Users who already belong to the destination organization can keep their accounts, but need the appropriate access to the destination project.

- **Identify:** Review the source role definitions and assignments, including access to indices, {{kib}} features, and spaces.
- **Migrate:** Recreate the required [project custom roles](/deploy-manage/users-roles/serverless-custom-roles.md), adapting privileges to the destination. [Invite users](/deploy-manage/users-roles/cloud-organization/manage-users.md#ec-invite-users) who are not already organization members, or provision them through [organization-level SSO](#migrate-to-serverless-external-authentication). [Assign predefined or custom roles](/deploy-manage/users-roles/cloud-organization/user-roles.md#ec_instance_access_roles) for the destination project. Select an access level that includes {{es}} and {{kib}}, rather than only the Cloud Console.
- **Verify:** Review each role's privileges and space access, and confirm that users have the intended destination project assignments. Review organization administration privileges separately from access to project data and features.

::::

::::{dropdown} User-managed service accounts
:name: migrate-to-serverless-service-accounts

[User-managed service accounts](https://www.elastic.co/docs/deploy-manage/users-roles/cluster-or-deployment-auth/manage-service-accounts-in-kibana) provide identities for automated workloads, with access defined by their assigned roles. In {{serverless-short}}, they can only be used within {{kib}} applications such as Workflows.

- **Identify:** Review the accounts in use, their assigned roles, and the {{kib}} workloads or external applications that use them.
- **Migrate:** Recreate the accounts needed by {{kib}} workloads with the required role assignments, and assign the destination workloads to those accounts. Replace service account authentication in external applications with [API keys](#migrate-to-serverless-application-api-keys).

::::

::::{dropdown} API keys
:name: migrate-to-serverless-application-api-keys

Prepare [API keys](/deploy-manage/api-keys.md) for the applications and ingestion tools that will access the destination. These are separate from the temporary key used to perform the migration.

- **Identify:** Review which clients use source API keys or usernames and passwords, and the operations and resources they need to access.
- **Migrate:** Create [{{serverless-short}} project API keys](/deploy-manage/api-keys/serverless-project-api-keys.md) with the required privileges. You can also use [{{ecloud}} API keys with project API access](/deploy-manage/api-keys/elastic-cloud-api-keys.md#project-access), which support access to multiple projects and are required for programmatic cross-project search. Prepare the clients' credential changes for testing and the production transition.
- **Verify:** Confirm that the keys grant the intended permissions. When you [validate the new environment](migrate-to-serverless-test-and-validate.md#migrate-to-serverless-test), test client connections and operations.

::::

::::{dropdown} External authentication
:name: migrate-to-serverless-external-authentication

{{serverless-short}} supports external identity providers through [organization-level SAML 2.0 single sign-on (SSO)](/deploy-manage/users-roles/cloud-organization/configure-saml-authentication.md). Deployment-level authentication realms and their role mappings do not transfer to a project, including deployment-level SAML configuration.

- **Identify:** Review your source authentication realms and role mappings. LDAP, Active Directory, and OpenID Connect realms are unavailable in {{serverless-short}}. If you use them, plan to integrate your identity provider through SAML 2.0.
- **Migrate:** Configure organization-level SAML SSO in {{ecloud}}, or reuse an existing organization SSO configuration. Recreate your [role mappings](/deploy-manage/users-roles/cloud-organization/configure-saml-authentication.md#role-mappings), adapting them to the roles required for the destination project.
- **Verify:** Test sign-in and confirm that users have the intended access to the destination project, data, and features.

::::

::::{dropdown} Network security
:name: migrate-to-serverless-network-security

Review the [network controls](/deploy-manage/security/network-security.md) that protect your source, whether they are {{ech}} network security policies, firewall rules, Kubernetes network policies, private connections, or proxies used with another deployment type.

{{serverless-short}} offers [inbound IP and CIDR filtering](/deploy-manage/security/ip-filtering-cloud.md) and [private connectivity](/deploy-manage/security/private-connectivity.md) through {{ecloud}} network security policies. Availability depends on the project type, feature tier, cloud provider, and region. Outbound IP filtering is unavailable in {{serverless-short}}.

If the available controls meet your network security requirements, configure the required [network security policies](/deploy-manage/security/network-security-policies.md) and private connections for the destination project. Policies created for {{ech}} deployments must be recreated for {{serverless-short}}. Update firewall rules, allowlists, and proxies in your own infrastructure to permit destination connections. Confirm that the intended clients can connect and that the configured restrictions reject unauthorized network access.

::::

::::{dropdown} Remote cluster connections
:name: migrate-to-serverless-remote-clusters

{{serverless-short}} does not support [remote cluster connections](/deploy-manage/remote-clusters.md) to or from {{ech}}, {{ece}}, {{eck}}, or self-managed clusters.

If you use cross-cluster search (CCS) and plan to migrate all participating deployments to compatible {{serverless-short}} projects within the same {{ecloud}} organization, evaluate [cross-project search (CPS)](/deploy-manage/cross-project-search-config.md) as an alternative. Refer to [Compare CPS and CCS](/explore-analyze/cross-project-search/cps-compared-to-ccs.md) to review the differences.

Cross-cluster replication (CCR) is not supported and has no direct replacement in {{serverless-short}}.

::::

:::::

::::{step} Prepare client applications and ingestion tools
:anchor: migrate-to-serverless-prepare-clients

Prepare the configuration changes your applications and ingestion tools need to connect to the destination project. Use the [destination endpoints](find-connection-details-serverless.md) and the [application credentials](#migrate-to-serverless-application-api-keys) prepared earlier.

Review the [Serverless architectural differences](differences-from-other-elasticsearch-offerings.md#architectural-differences) and adapt application behavior where needed. For example:

- Remove custom `routing` parameters from document and search requests, and replace any application behavior that depends on them.
- If browser applications send requests directly to {{es}}, route those requests through a backend service because cross-origin resource sharing (CORS) is unavailable.

Include these changes in your end-to-end tests.

::::

::::::

## Next step

If you still need data for testing, [transfer a representative subset](migrate-to-serverless-transfer-data.md#select-the-data-to-transfer). Then [test and validate the destination](migrate-to-serverless-test-and-validate.md) to check that the migrated resources work together and decide how to proceed.
