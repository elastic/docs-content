---
navigation_title: "Built-in tools"
description: "Reference of all built-in tools available in Elastic Agent Builder."
applies_to:
  stack:
  serverless:
products:
  - id: elasticsearch
  - id: kibana
  - id: observability
  - id: security
  - id: cloud-serverless
---

<!-- Note: This file contains commented-out tool sections for tools that are gated behind an experimental feature flag, waiting on an unmerged Kibana PR, or of unconfirmed availability. Tools that are merged and scheduled for a version that hasn't shipped yet stay uncommented: their applies_to badge renders as "Planned" until that version is released. -->

# {{agent-builder}} built-in tools reference

This page lists all built-in tools available in {{agent-builder}}, grouped by [namespace](custom-tools.md#protected-namespaces). Built-in tools are read-only: you can't modify or delete them.

Platform tools work across solutions. Observability and security tools are specific to those solutions. Tool prefixes (`platform.core`, `platform.streams`, `platform.sig_events`, `platform.workflows`, `observability`, `security`) reflect this scoping. The [HTTP API tools](#http-api-tools) have no prefix.

Some tools are in technical preview or require a license, an [advanced setting](kibana://reference/advanced-settings.md#kibana-general-settings), or an experimental feature flag before they become available. These requirements are called out in each tool's entry.

[Built-in agents](/explore-analyze/ai-features/agent-builder/builtin-agents-reference.md) are preconfigured with relevant tools. You can also assign any available built-in tool to [custom agents](/explore-analyze/ai-features/agent-builder/custom-agents.md#create-a-new-agent) you create, except the HTTP API tools, which every agent has automatically.

:::{tip}
For an overview of how tools work in {{agent-builder}}, refer to the [Tools overview](../tools.md).
:::

## Platform tools

Platform tools use the `platform.*` namespaces. To check which tools are available in your {{kib}} space, [list the tools](../kibana-api.md#tools-apis) and check the IDs in `results`.

### Platform core tools

Platform core tools provide fundamental capabilities for interacting with {{es}} data, executing queries, and working with indices. They are relevant to many use cases.

#### Frozen tier data

$$$agent-builder-builtin-tools-frozen-tier$$$ {applies_to}`stack: ga 9.4.8+` These tools can exclude data stored in the [frozen tier](/manage-data/lifecycle/data-tiers.md#frozen-tier).

* {applies_to}`stack: ga 9.4.8+` `execute_esql`, `generate_esql`, and `search` exclude documents in frozen tier indices.
* {applies_to}`stack: ga 9.4.8+` `get_index_mapping` can omit fields that exist only in frozen backing indices of a data stream, an alias, an index pattern, or a remote index. A request for one local index still returns that index mapping.
* {applies_to}`stack: ga 9.4.8+` `index_explorer` can omit fields that exist only in frozen indices on a remote cluster. For a local data stream, it returns the data stream mapping without this filter.

{applies_to}`stack: ga 9.4.9+` Each of these five tools accepts an optional `include_frozen` parameter. The parameter description tells the agent to set it to `true` only when you or the agent instructions ask for frozen tier data.

{applies_to}`stack: ga 9.4.9+` To include frozen tier data by default for all five tools in a space, turn on **Elastic Agent Builder: Include frozen tier data by default** (`agentBuilder:includeFrozenByDefault`). This is an [advanced setting](kibana://reference/advanced-settings.md#kibana-general-settings). An explicit `include_frozen` value on a tool call overrides the setting.

{applies_to}`stack: ga 9.4.8+` For version differences and other options, refer to [Frozen tier data excluded by default](../limitations-known-issues.md#frozen-tier-data).

#### {{esql}} Data Federation datasets

$$$agent-builder-builtin-tools-datasets$$$ {applies_to}`stack: preview 9.6+` {applies_to}`serverless: preview` The `generate_esql`, `index_explorer`, `list_indices`, and `search` tools also work with [{{esql}} Data Federation datasets](elasticsearch://reference/query-languages/esql/esql-data-federation-datasets.md). Datasets can only be queried with {{esql}}. The tools find only the datasets that you have the `read_dataset_metadata`, `manage_dataset`, `manage`, or `all` index privilege on. With only the `read` privilege, you can query a dataset with {{esql}}, but these tools don't find it.

{applies_to}`stack: preview 9.6+` If [{{esql}} Data Federation isn't enabled](elasticsearch://reference/query-languages/esql/esql-data-federation.md#enable-the-feature) in {{es}}, these tools find no datasets and don't return an error.

#### {{esql}} views

$$$agent-builder-builtin-tools-views$$$ {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` Agents can use [{{esql}} views](elasticsearch://reference/query-languages/esql/esql-views.md) as data sources. The `generate_esql`, `get_index_mapping`, `index_explorer`, and `list_indices` tools find views alongside indices. An agent can then write {{esql}} queries against a view. You can query views only with {{esql}}. The tools find only the views that you have the `read_view_metadata`, `manage_view`, `manage`, or `all` index privilege on. With only the `read` privilege on a view, you can query it by name with {{esql}}, but these tools don't find it.

#### Available tools

`platform.core.execute_esql` {applies_to}`stack: preview =9.2, ga 9.3+`
:   Executes an [{{esql}}](elasticsearch://reference/query-languages/esql.md) query and returns the results in a tabular format. [Custom ES|QL tools](esql-tools.md) execute their queries directly, so this tool is only needed for running arbitrary queries, such as those generated by `generate_esql` or provided by the user.

    {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` The tool accepts an optional `filter` parameter containing a [Query DSL](/explore-analyze/query-filter/languages/querydsl.md) query. {{es}} applies this filter before running the {{esql}} query, so the query reads only documents that match the filter. The filter can only narrow the query input. Because {{es}} parses the filter separately from the {{esql}} query, the filter can't reference `?named` parameters.

    The `filter` parameter also affects field discovery. If the filter excludes an entire index, fields that exist only in that index might not appear as result columns. For example, this can happen when the query targets multiple indices with a wildcard pattern such as `logs-*`. Fields referenced explicitly in the {{esql}} query aren't affected.

    A `WHERE` clause behaves differently: it filters rows without excluding indices from field discovery. To preserve fields from all source indices, use a `WHERE` clause instead of the `filter` parameter. For more information, refer to [Filter using Query DSL](elasticsearch://reference/query-languages/esql/esql-rest.md#esql-rest-filtering).

    {applies_to}`stack: ga 9.4.8+` By default, the tool excludes [frozen tier data](#agent-builder-builtin-tools-frozen-tier).

`platform.core.generate_esql` {applies_to}`stack: preview =9.2, ga 9.3+`
:   Generates an [{{esql}}](elasticsearch://reference/query-languages/esql.md) query from a natural language query.

    {applies_to}`stack: ga 9.4.8+` By default, the tool excludes [frozen tier data](#agent-builder-builtin-tools-frozen-tier).

    {applies_to}`stack: preview 9.6+` {applies_to}`serverless: preview` The tool can also generate queries against [datasets](#agent-builder-builtin-tools-datasets).

    {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` The tool can also generate queries against [views](#agent-builder-builtin-tools-views).

    {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` The tool can also generate queries with the [`PROMQL`](elasticsearch://reference/query-languages/esql/commands/promql.md) command, which runs Prometheus Query Language (PromQL) expressions on metrics in [time series data streams](/manage-data/data-store/data-streams/time-series-data-stream-tsds.md). The tool uses `PROMQL` when you:

    * Ask for PromQL or provide a PromQL expression.
    * Ask it to convert a Prometheus query, dashboard, or alert.

    Otherwise, it uses the [`TS`](elasticsearch://reference/query-languages/esql/commands/ts.md) source command.

`platform.core.get_document_by_id` {applies_to}`stack: preview =9.2, ga 9.3+`
:   Retrieves the full content of an {{es}} document based on its ID and index name.

`platform.core.get_index_mapping` {applies_to}`stack: preview =9.2, ga 9.3+`
:   Retrieves mappings for the specified index or indices.

    {applies_to}`stack: ga 9.4.8+` By default, the tool can omit fields that exist only in frozen backing indices. This applies to a data stream, an alias, an index pattern, or a remote index. Refer to [Frozen tier data](#agent-builder-builtin-tools-frozen-tier).

    {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` The tool also retrieves the output columns of a [view](#agent-builder-builtin-tools-views).

`platform.core.index_explorer` {applies_to}`stack: preview =9.2, ga 9.3+`
:   Lists relevant indices and corresponding mappings based on a natural language query.

    {applies_to}`stack: ga 9.4.8+` By default, the tool can omit fields that exist only in frozen indices on a remote cluster. Refer to [Frozen tier data](#agent-builder-builtin-tools-frozen-tier).

    {applies_to}`stack: preview 9.6+` {applies_to}`serverless: preview` The tool can also return relevant [federated datasets](#agent-builder-builtin-tools-datasets).

    {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` The tool can also return relevant [views](#agent-builder-builtin-tools-views).

`platform.core.list_indices` {applies_to}`stack: preview =9.2, ga 9.3+`
:   Lists the indices, aliases, and data streams in the {{es}} cluster the current user has access to.

    {applies_to}`stack: preview 9.6+` {applies_to}`serverless: preview` The tool also lists [federated datasets](#agent-builder-builtin-tools-datasets), with the data source and resource of each one.

    {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` The tool also lists [views](#agent-builder-builtin-tools-views), with the query of each one.

$$$agent-builder-builtin-search-tool$$$ `platform.core.search` {applies_to}`stack: preview =9.2, ga 9.3+`
:   Searches {{es}} data using natural language, automatically selecting between query DSL and {{esql}} based on the query intent.

    {applies_to}`stack: ga 9.4.8+` By default, the tool excludes [frozen tier data](#agent-builder-builtin-tools-frozen-tier).

    {applies_to}`stack: preview 9.6+` {applies_to}`serverless: preview` The tool can also search [federated datasets](#agent-builder-builtin-tools-datasets), which it always queries with {{esql}}.

$$$agent-builder-product-documentation-tool$$$ `platform.core.product_documentation` {applies_to}`stack: ga 9.3+`
:   Searches and retrieves documentation about Elastic products. If **Elastic documentation** isn't installed, search for **GenAI Settings** in the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md) and install it from the **Documentation** section. This takes a few minutes.

    {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` {{kib}} installs the documentation automatically if requirements are met. Refer to [Give {{agent-builder}} access to Elastic documentation](/explore-analyze/ai-features/manage-access-to-ai-assistant.md#give-agent-builder-access-to-elastic-documentation).

`platform.core.integration_knowledge` {applies_to}`stack: ga 9.3+`
:   Searches and retrieves knowledge from [{{fleet}}](/reference/fleet/index.md)-installed integrations, including information on how to configure and use integrations for data ingestion.

`platform.core.create_visualization` {applies_to}`stack: ga 9.4+`
:   Creates or updates a visualization configuration based on a natural language description.

    {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` This tool isn't available through the [MCP server](../mcp-server.md).

`platform.core.create_discover_session` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+`
:   Creates or updates a **Discover** table from an {{esql}} query and shows the matching documents in an interactive table in the conversation. Refer to [Discover tables in chat](../agent-builder-discover-tables.md). Aggregating queries, such as queries with `STATS` or `PROMQL`, aren't supported. Use `platform.core.create_visualization` for those. This tool isn't available through the [MCP server](../mcp-server.md).

`platform.core.execute_connector_sub_action` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.4`
:   Runs a single sub-action on a saved {{kib}} [connector](../connectors.md) (for example, sending an email or creating an issue), given a connector ID, sub-action name, and parameters. This lets an agent act on external systems without a dedicated [workflow tool](workflow-tools.md) for each connector.

    {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` The tool only runs connectors [assigned to the agent](../connectors.md#assign-connectors-to-an-agent). Calls to other connectors fail with an error.

    {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` The tool runs only sub-actions that the connector allows and that aren't marked **Workflow only**. Calls to any other sub-action fail with an error. Refer to [Limit a connector's actions](../connectors.md#limit-a-connectors-actions).

    **Prerequisites:** In 9.4 and 9.5, the `agentBuilder:experimentalFeatures` [advanced setting](../get-started.md#enable-experimental-features-optional) must be turned on. Starting in 9.6, and on {{serverless-short}}, the tool is available without it.

    {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` This tool isn't available through the [MCP server](../mcp-server.md).

`platform.core.list_inference_endpoints` {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+`
:   Lists the chat completion models available to agents, with their IDs, names, and types. Includes [{{infer}} endpoints](../models.md#add-an-inference-endpoint) with the `chat_completion` task type, and [Generative AI connectors](../models.md#configure-a-connector), which are deprecated. {{infer-cap}} endpoints with other task types, such as `text_embedding` and `rerank`, are excluded.

#### Workflow execution tools

These platform core tools let agents run and track [Elastic Workflows](/explore-analyze/workflows.md). For the tools that inspect workflow syntax and definitions, refer to [Workflows tools](#workflows-tools).

`platform.core.get_workflow_execution_status` {applies_to}`serverless: ga` {applies_to}`stack: ga 9.3+`
:   Retrieves the status and, if available, the final output of an [Elastic Workflows](/explore-analyze/workflows.md) execution from its execution ID.

`platform.core.resume_workflow_execution` {applies_to}`serverless: ga` {applies_to}`stack: ga 9.4+`
:   Resumes an [Elastic Workflows](/explore-analyze/workflows.md) execution that is paused at a [`waitForInput`](/explore-analyze/workflows/authoring-techniques/human-in-the-loop.md) step, providing the reviewer's input to the workflow so it can continue.

`platform.core.generate_workflow` {applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+`
:   Generates or updates an [Elastic Workflows](/explore-analyze/workflows.md) definition from a natural language description, delegating to a specialized workflow-authoring agent that knows workflow syntax, step types, and available connectors. This tool powers [workflow creation from Agent Chat](../chat.md#create-skills-and-workflows-directly-from-chat).

    {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` When you call this tool through the [Tools API](../kibana-api.md#tools-apis), the response includes the generated YAML in `results[0].data.yaml`.

    {applies_to}`stack: ga =9.5` The tool returns an attachment ID. To view the generated workflow, use Agent Chat.

`platform.core.execute_workflow` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.5`
:   Executes an [Elastic Workflows](/explore-analyze/workflows.md) definition, given a saved workflow ID, inline YAML for an ephemeral run, or a workflow YAML attachment.

`platform.core.list_workflow_executions` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.5`
:   Lists recent [Elastic Workflows](/explore-analyze/workflows.md) executions in the current space, most recent first, so you can find an execution ID to pass to `get_workflow_execution_status`.

<!--
### Attachment tools
```{applies_to}
stack: ga 9.3+
```

% TODO are these available in 9.3?

The following tools manage file attachments in conversations:

`platform.core.attachment_read`
:   Reads the content of a file attachment.

`platform.core.attachment_update`
:   Updates the content of a file attachment.

`platform.core.attachment_add`
:   Adds a new file attachment to the conversation.

`platform.core.attachment_list`
:   Lists all file attachments in the conversation.

`platform.core.attachment_diff`
:   Shows the differences between versions of a file attachment.
-->

<!--
% SML (Semantic Metadata Layer) tools require the experimental {{context-engine}}.
% They are registered under platform.core.* and attached to the default agent, but only
% surface when both the `agentBuilder:experimentalFeatures` and `contextEngine:enabled`
% advanced settings are turned on. Uncomment when {{context-engine}} is publicly available.

`platform.core.sml_search`
:   Searches the Semantic Metadata Layer (SML) for {{kib}} assets such as saved visualizations, dashboards, workflows, and connectors, using hybrid lexical and semantic retrieval.

`platform.core.sml_attach`
:   Attaches {{kib}} assets found by `sml_search` to the conversation as attachments, given one or more chunk IDs.
-->

### Cases tools

Cases tools search and manage [cases](/explore-analyze/cases.md) for tracking and managing issues. Access follows the current user's Cases privileges. On {{serverless-short}}, cases tools are available in {{observability}} and {{elastic-sec}} projects. Starting in 9.6, they're not available in spaces that use the {{es}} solution view.

`platform.core.cases` {applies_to}`stack: ga 9.3+`
:   Searches and retrieves [cases](/explore-analyze/cases.md).

    {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` This tool isn't available through the [MCP server](../mcp-server.md).

`platform.core.cases.manage` {applies_to}`stack: preview 9.5`
:   Creates, updates, deletes, and assigns cases, and manages their tags and custom fields. Supports creating from a template and bulk updates.

    {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` This tool isn't available through the [MCP server](../mcp-server.md).

$$$agent-builder-cases-get-attachments-tool$$$ `platform.core.cases.get_attachments` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+`
:   Retrieves all comments, alerts, and events attached to a case.

$$$agent-builder-cases-manage-attachments-tool$$$ `platform.core.cases.manage_attachments` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+`
:   Adds comments to a case and links alerts and events to it. Also supports adding several attachments in one call, including saved objects such as dashboards and visualizations.

    This tool isn't available through the [MCP server](../mcp-server.md).

`platform.core.cases.observables` {applies_to}`stack: preview 9.5`
:   Manages case observables such as IP addresses, domains, file hashes, URLs, emails, and registry keys.

    {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` This tool isn't available through the [MCP server](../mcp-server.md).

The following cases tool was available in 9.5 and was removed in 9.6:

`platform.core.cases.attachments` {applies_to}`serverless: removed` {applies_to}`stack: preview 9.5, removed 9.6`
:   Managed case attachments, including adding comments, linking alerts, linking events, and listing existing attachments. Replaced by [`platform.core.cases.get_attachments`](#agent-builder-cases-get-attachments-tool) for reading attachments and by [`platform.core.cases.manage_attachments`](#agent-builder-cases-manage-attachments-tool) for adding them.

    When {{kib}} starts, it automatically adds both replacement tools to agents and skills that use this tool, so they keep working without changes. However, the old tool ID stays in their saved configuration. If an update request includes the agent's or skill's tool list, remove `platform.core.cases.attachments` from it first, because the tool no longer exists and the request fails. This applies to API requests and to custom skills you edit in the UI. When you save an agent in the UI, the old ID is removed automatically.

### Workflows tools
```{applies_to}
serverless: preview
stack: preview 9.5
```

Use these tools to write, inspect, and validate [Elastic Workflows](/explore-analyze/workflows.md). To run or track a workflow, use the [workflow execution tools](#workflow-execution-tools).

:::{note}
Workflows and {{agent-builder}} are unavailable in [Observability Logs Essentials](/solutions/observability/observability-serverless-feature-tiers.md) and [Security Analytics Essentials](/solutions/security/security-serverless-feature-tiers.md) projects.
:::

`platform.workflows.validate_workflow` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.5`
:   Checks the workflow definition in `yaml` for syntax errors, schema violations, duplicate step names, and invalid Liquid templates. If validation fails, the result can include `stepDefinitions` for the step types in the workflow.

`platform.workflows.get_workflow` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+`
:   Retrieves a saved workflow by `workflowId` from the current {{kib}} space. Returns its name, description, and enabled state. Set `includeYaml` to `true` to also retrieve the YAML definition.

`platform.workflows.get_step_definitions` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.5`
:   Returns the available workflow step types with their input and configuration parameters and usage examples. Use `stepType` for an exact match, `search` for a keyword, or `category` to filter by category.

`platform.workflows.get_trigger_definitions` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.5`
:   Returns the available workflow trigger types with their schemas and YAML examples, including manual, scheduled, alert, and event-driven triggers.

`platform.workflows.get_connectors` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.5`
:   Returns the connector instances configured in the deployment, including their action type and supported step types, so a workflow step can reference the correct connector.

`platform.workflows.get_examples` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.5`
:   Searches and retrieves example workflow YAML files from a bundled library to illustrate correct syntax patterns.

`platform.workflows.workflow_execute_step` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.5`
:   Executes a single workflow step against the live environment for testing and field discovery. In chat, the agent asks for confirmation before steps such as sending a message or deleting an index. Use `confirmation_body` to show the inputs and explain what the step will change.

### Streams tools
```{applies_to}
stack: ga 9.4+
```

Streams tools provide capabilities for exploring and managing [Streams](/solutions/observability/streams/streams.md).

:::{note}
In 9.5, the individual stream read tools were consolidated into `inspect_streams` and `diagnose_stream`, and the individual stream write tools were consolidated into `update_stream`, `create_partition`, and `delete_stream`. The tools removed in 9.5 are listed at the end of this section.
:::

`platform.streams.inspect_streams` {applies_to}`stack: preview 9.5`
:   Inspects one or more streams in a single call, returning only the requested aspects: overview, schema, quality, lifecycle, processing, or routing. Supports inspecting all streams at once.

`platform.streams.diagnose_stream` {applies_to}`stack: preview 9.5`
:   Gathers time-windowed health metrics, failure store error samples, and a per-field degraded-field breakdown for a single stream. Use this tool for root cause analysis when data quality issues are detected.

`platform.streams.query_documents` {applies_to}`stack: ga 9.4+`
:   Queries or aggregates data from a stream using a natural language description. The tool translates the description into an {{es}} query internally. Returns documents in flat dot-notation format or aggregation results, and can query either the primary data store or the failure store.

`platform.streams.design_pipeline` {applies_to}`stack: preview 9.5`
:   Designs changes to a stream's processing pipeline from a natural language instruction, simulates them against sample documents, and returns the proposed pipeline for review. The change is applied only when committed with `update_stream`.

`platform.streams.list_ilm_policies` {applies_to}`stack: preview 9.5`
:   Lists the {{ilm}} ({{ilm-init}}) policies available on the cluster, including phase definitions and which streams and indices use them. On serverless, {{ilm-init}} is not available.

`platform.streams.update_stream` {applies_to}`stack: preview 9.5`
:   Updates a stream's configuration, including its processing pipeline, description, retention lifecycle, field mappings, and failure store. Requires user confirmation before applying changes.

`platform.streams.create_partition` {applies_to}`stack: preview 9.5`
:   Creates a child stream (partition) under a parent wired stream, using a routing condition to select the documents it receives. [Partitioning](/solutions/observability/streams/organize-your-data.md) and [wired streams](/solutions/observability/streams/get-data-in.md#get-data-in-wired) are in technical preview. Requires user confirmation.

`platform.streams.delete_stream` {applies_to}`stack: preview 9.5`
:   Permanently deletes a stream and all of its child streams. This action cannot be undone and requires user confirmation.

The following streams tools were available in 9.4 and were removed in 9.5:

`platform.streams.list_streams` {applies_to}`stack: ga 9.4, removed 9.5`
:   Listed all streams the current user had access to. Replaced by `inspect_streams` with the `overview` aspect.

`platform.streams.get_stream` {applies_to}`stack: ga 9.4, removed 9.5`
:   Returned the full definition of a single stream. Replaced by `inspect_streams`.

`platform.streams.get_schema` {applies_to}`stack: ga 9.4, removed 9.5`
:   Returned the schema of a stream. Replaced by `inspect_streams` with the `schema` aspect.

`platform.streams.get_data_quality` {applies_to}`stack: ga 9.4, removed 9.5`
:   Returned data quality metrics for a stream. Replaced by `inspect_streams` with the `quality` aspect and by `diagnose_stream`.

`platform.streams.get_lifecycle_stats` {applies_to}`stack: ga 9.4, removed 9.5`
:   Returned lifecycle and storage statistics for a stream. Replaced by `inspect_streams` with the `lifecycle` aspect.

`platform.streams.get_failed_documents` {applies_to}`stack: ga 9.4, removed 9.5`
:   Retrieved documents from a stream's failure store with error details. Replaced by `diagnose_stream` and by `query_documents` with the failure store source.

### Significant events tools
```{applies_to}
stack: preview 9.5
```

Significant events tools search, create, and manage significant events and [Knowledge Indicators](/solutions/observability/streams/knowledge-indicators.md) for [Streams](/solutions/observability/streams/streams.md).

**Prerequisites:** Significant events require an [Enterprise license](https://www.elastic.co/subscriptions).

`platform.sig_events.ki_search` {applies_to}`stack: preview 9.5`
:   Searches Knowledge Indicators (both feature-based and query-based) derived from streams data to enrich context for a target stream, service, or group of streams.

`platform.sig_events.ki_feature_create` {applies_to}`stack: preview 9.5`
:   Creates a feature Knowledge Indicator that captures a newly discovered stream behavior pattern. Requires user confirmation.

`platform.sig_events.ki_query_create` {applies_to}`stack: preview 9.5`
:   Creates a query Knowledge Indicator that saves a newly discovered detection query. Requires user confirmation.

`platform.sig_events.event_search` {applies_to}`stack: preview 9.5`
:   Searches significant events across all streams or a specific stream, so the agent can check current event state before creating or updating events.

`platform.sig_events.event_create` {applies_to}`stack: preview 9.5`
:   Creates a significant event for one or more streams. Requires user confirmation.

`platform.sig_events.event_status_update` {applies_to}`stack: preview 9.5`
:   Updates the status of an existing significant event.

`platform.streams.sig_events.event_investigation_attach` {applies_to}`stack: preview 9.5`
:   Records an investigation run against a significant event, keeping the event up to date as an investigation starts and finishes.

## Observability tools

Observability tools provide specialized capabilities for monitoring applications, infrastructure, and logs.

`observability.get_alerts` {applies_to}`stack: ga 9.3+`
:   Retrieves Observability [alerts](/solutions/observability/incident-management/alerting.md) within a specified time range, supporting filtering by status (active/recovered) and KQL queries.

`observability.get_services` {applies_to}`stack: ga 9.3+`
:   Retrieves information about services being monitored in [APM](/solutions/observability/apm/index.md).

`observability.get_hosts` {applies_to}`stack: ga 9.3+`
:   Retrieves information about hosts being monitored in infrastructure monitoring.

`observability.get_index_info` {applies_to}`stack: ga 9.3+`
:   Retrieves information about Observability indices and their fields. Supports operations for getting an overview of available data sources, listing fields that contain actual data, and retrieving distinct values or ranges for specific fields.

`observability.get_trace_metrics` {applies_to}`stack: ga 9.3+`
:   Retrieves metrics and statistics for distributed traces.<br>
    Supports sorting by `latency`, `failureRate`, or `throughput`, and returning average, p95, or p99 latency. {applies_to}`stack: ga 9.4+`

`observability.get_downstream_dependencies` {applies_to}`stack: removed 9.4`
:   Identifies downstream dependencies (other services, databases, external APIs) for a specific service to understand service topology and blast radius.

`observability.get_service_topology` {applies_to}`stack: ga 9.4+`
:   Retrieves the service topology (dependency graph) for a service, including RED metrics (latency, throughput, and error rate) per connection.

`observability.get_log_categories` {applies_to}`stack: removed 9.4`
:   Retrieves categorized log patterns to identify common log message types.

`observability.get_log_groups` {applies_to}`stack: ga 9.4+`
:   Returns categorized log messages and exceptions from logs and spans, grouped by type (`spanException` for APM errors, `logException` for log exceptions).

`observability.get_log_change_points` {applies_to}`stack: ga 9.3+`
:   Detects statistically significant changes in log patterns and volumes.

`observability.get_metric_change_points` {applies_to}`stack: ga 9.3+`
:   Detects statistically significant changes in metrics across groups (for example, by service, host, or custom fields), identifying spikes, dips, step changes, and trend changes.

`observability.get_correlated_logs` {applies_to}`stack: removed 9.4`
:   Finds logs that are correlated with a specific event or time period.

`observability.get_traces` {applies_to}`stack: ga 9.4+`
:   Retrieves Observability documents (logs, transactions, spans, and errors) for one or more traces, grouped by trace ID.

`observability.run_log_rate_analysis` {applies_to}`stack: ga 9.3+`
:   Analyzes log ingestion rates to identify anomalies and trends.

`observability.get_anomaly_detection_jobs` {applies_to}`stack: ga 9.3+`
:   Retrieves {{ml-app}} [{{anomaly-jobs}}](/explore-analyze/machine-learning/anomaly-detection.md) and their top anomaly records for investigating outliers and atypical behavior.

`observability.get_logs` {applies_to}`stack: ga 9.4+`
:   Searches and filters logs, returning a histogram trend, total count, log samples, and message pattern categories in a single query.

`observability.get_runtime_metrics` {applies_to}`stack: ga 9.4+`
:   Retrieves runtime metrics for services, including CPU usage, memory consumption, thread counts, and GC duration. Currently supports JVM (Java) metrics.

`observability.get_trace_change_points` {applies_to}`stack: ga 9.4+`
:   Detects statistically significant change points in trace latency, throughput, and failure rate across groups (for example, by service, transaction, or host).

`observability.get_apm_correlations` {applies_to}`stack: ga 9.3+`
:   Analyzes APM transaction correlations to identify which dimensions are most associated with slow or failed transactions. Use after identifying a high-latency or high-failure service to find which attributes (host, version, cloud region, and so on) are over-represented in slow or failed transactions. Requires a [Platinum license](https://www.elastic.co/subscriptions).

% TODO (9.4): Publish once https://github.com/elastic/kibana/pull/255717 merges.
<!-- `observability.elasticsearch` {applies_to}`serverless: ga` {applies_to}`stack: ga 9.4+`
:   Calls Elasticsearch APIs from natural language. Read operations (`GET`, `HEAD`) run immediately, while write and delete operations (`POST`, `PUT`, `DELETE`) require explicit user confirmation before running. Responses are automatically truncated or summarized to fit the AI context window.

    :::{note}
    To use this tool, search for **GenAI Settings** in the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md) and install **Elastic documentation** from the **Documentation** section. This is not installed automatically with the knowledge base.
    ::: -->


## Security tools

Security tools provide specialized capabilities for security monitoring, threat detection, and incident response.

`security.alerts` {applies_to}`stack: ga 9.3+`
:   Searches and analyzes [security alerts](/solutions/security/detect-and-alert/manage-detection-alerts.md) using full-text or structured queries for finding, counting, aggregating, or summarizing alerts.

$$$agent-builder-security-attack-discovery-search-tool$$$
`security.attack_discovery_search` {applies_to}`stack: ga 9.4+`
:   Returns any related [attack discoveries](/solutions/security/ai/attack-discovery/index.md) from the last week, given one or more alert IDs. Requires attack discovery to have been run at least once.

$$$agent-builder-security-labs-search-tool$$$ `security.security_labs_search`
:   Searches [Elastic Security Labs](https://www.elastic.co/security-labs) research and threat intelligence content. If **Security labs** isn't installed, search for **GenAI Settings** in the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md) and install it from the **Documentation** section. This takes a few minutes.

    {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` In {{elastic-sec}}, {{kib}} installs Security labs content automatically if requirements are met. Refer to [Give {{agent-builder}} access to Elastic documentation](/explore-analyze/ai-features/manage-access-to-ai-assistant.md#give-agent-builder-access-to-elastic-documentation).

`security.create_detection_rule` {applies_to}`stack: ga 9.4+`
:   Creates a security detection [rule](/solutions/security/detect-and-alert/rule-types.md) from a natural language description, including ES|QL query generation, metadata, tags, and scheduling. Currently supports [ES|QL rules](/solutions/security/detect-and-alert/esql.md) only. Form changes suggested in chat must be applied manually.

`security.run_rule_preview` {applies_to}`stack: preview 9.5`
:   Runs a security detection rule preview over a time range without saving the rule, then stores the result as a rule preview attachment so you can inspect the alerts the rule would have generated.

    **Prerequisites:** The `rulePreviewAttachmentEnabled` {{elastic-sec}} [experimental feature flag](kibana://reference/configuration-reference/security-solution-settings.md#experimental-features) must be enabled.

`security.build_redirect_url` {applies_to}`stack: ga 9.6+`
:   Builds a link to a specific {{elastic-sec}} page in your current {{kib}} space, so the agent can send you to the UI for an operation it doesn't perform in chat, such as a CSV upload or a destructive settings change. This tool only builds the link and performs no action.

### Entity Analytics tools

[Entity Analytics](/solutions/security/advanced-entity-analytics.md) tools work with security entities and their risk scores, asset criticality, relationships, resolution groups, watchlists, and threat hunting leads.

$$$agent-builder-security-entity-risk-score-tool$$$
`security.entity_risk_score` {applies_to}`stack: ga 9.4+`
:   Retrieves [risk scores for entities](/solutions/security/advanced-entity-analytics/entity-risk-scoring.md) (users, hosts, and services) to identify high-risk entities in the environment. This tool is only available when the risk score index exists in the current space.

`security.get_entity` {applies_to}`stack: ga 9.4+`
:   Retrieves an entity profile (user, host, service, or generic) from the Entity store by entity ID (EUID), including any alerts that contributed to its risk score. Requires the entity risk engine and entity store to be enabled.

`security.search_entities` {applies_to}`stack: ga 9.4+`
:   Searches the Entity store for security entities (host, user, service, or generic), with filtering by risk score, asset criticality, entity attributes, and lifecycle timestamps. Use when the entity ID (EUID) is not known, use `security.get_entity` when it is.

`security.set_asset_criticality` {applies_to}`stack: ga 9.5+`
:   Sets or removes the [asset criticality](/solutions/security/advanced-entity-analytics/asset-criticality.md) level for a security entity and recalculates the entity's risk score.

`security.get_entity_graph` {applies_to}`stack: ga 9.6+`
:   Renders a preview of the [relationship graph](/solutions/security/advanced-entity-analytics/view-entity-details.md#visualizations) for a single entity, showing how it connects to other entities, events, and alerts. The preview links to the full interactive graph in the entity details flyout. A [Platinum or higher license](https://www.elastic.co/subscriptions) is required.

`security.get_entity_risk_score_history` {applies_to}`stack: ga 9.6+`
:   Returns an entity's [risk score over time](/solutions/security/advanced-entity-analytics/view-entity-details.md#risk-score-history) and renders it as a chart. Can return either the entity's own score or its [resolution group](/solutions/security/advanced-entity-analytics/entity-resolution.md) score. A [Platinum or higher license](https://www.elastic.co/subscriptions) is required.

`security.entity_relationship_history` {applies_to}`stack: ga 9.6+`
:   Answers questions about when an [entity relationship](/solutions/security/advanced-entity-analytics/entity-relationships.md) was first or last observed, and which hosts or users an entity related to over a time window.

**Entity resolution tools** manage [entity resolution](/solutions/security/advanced-entity-analytics/entity-resolution.md) groups and rules. Mutating actions require user confirmation before running. An [Enterprise license](https://www.elastic.co/subscriptions) is required, and the [entity store](/solutions/security/advanced-entity-analytics/entity-store.md) must be enabled.

`security.get_resolution_group` {applies_to}`stack: ga 9.6+`
:   Returns an entity's resolution group: the primary entity and every alias linked to it. Works from either the primary entity or an alias.

`security.link_entities` {applies_to}`stack: ga 9.6+`
:   Links one or more entities of the same type to a primary entity, which creates or extends a resolution group. Risk scores update the next time scoring runs.

`security.unlink_entities` {applies_to}`stack: ga 9.6+`
:   Unlinks one or more entities from their resolution group, so each becomes a standalone entity again.

`security.list_resolution_rules` {applies_to}`stack: ga 9.6+`
:   Lists the automated resolution rules and whether each is enabled.

`security.set_resolution_rules` {applies_to}`stack: ga 9.6+`
:   Enables or disables one or more automated resolution rules.

**Watchlist tools** manage [entity watchlists](/solutions/security/advanced-entity-analytics/watchlists.md). Mutating actions require user confirmation before running. A [Platinum or higher license](https://www.elastic.co/subscriptions) is required, and adding or removing entities also requires the [entity store](/solutions/security/advanced-entity-analytics/entity-store.md) to be enabled and populated.

`security.list_watchlists` {applies_to}`stack: ga 9.5+`
:   Lists the entity watchlists in the current space, including name, description, risk modifier, and member sources.

`security.get_watchlist_id` {applies_to}`stack: ga 9.6+`
:   Finds a watchlist by name or ID. The agent uses it when you refer to a watchlist by name before acting on it.

`security.create_watchlist` {applies_to}`stack: ga 9.5+`
:   Creates a new watchlist in the current space.

`security.update_watchlist` {applies_to}`stack: ga 9.5+`
:   Updates an existing watchlist, such as renaming it or changing its description or risk modifier.

`security.delete_watchlist` {applies_to}`stack: ga 9.5+`
:   Permanently deletes a watchlist. This action cannot be undone.

`security.add_entities_to_watchlist` {applies_to}`stack: ga 9.5+`
:   Adds one or more entities to a watchlist by entity ID (EUID).

`security.remove_entities_from_watchlist` {applies_to}`stack: ga 9.5+`
:   Removes one or more entities from a watchlist by entity ID (EUID).

`security.set_watchlist_rule_based_data_source` {applies_to}`stack: ga 9.6+`
:   Creates or updates the [rule-based data source](/solutions/security/advanced-entity-analytics/watchlists.md#watchlists-create) that keeps a watchlist's membership in sync. Entities that match the query are added, and entities that stop matching are removed. The confirmation includes a preview of the entities the query currently matches.

`security.remove_watchlist_rule_based_data_source` {applies_to}`stack: ga 9.6+`
:   Removes a rule-based data source from a watchlist, which stops automatic membership sync for that source. Entities added manually or by other sources aren't affected. Managed data sources can't be removed.

`security.list_watchlist_data_sources` {applies_to}`stack: ga 9.6+`
:   Lists the data sources linked to a watchlist, including rule-based and managed data sources.

**Lead generation tools** surface AI-generated [threat hunting leads](/solutions/security/advanced-entity-analytics/monitor-entity-risk.md#entity-threat-hunting-leads) for security entities. An [Enterprise license](https://www.elastic.co/subscriptions) is required.

`security.list_leads` {applies_to}`stack: preview 9.5`
:   Lists AI-generated threat hunting leads for security entities, sorted by priority.

`security.generate_leads` {applies_to}`stack: preview 9.5`
:   Generates new threat hunting leads. The job runs asynchronously and returns immediately.

`security.dismiss_lead` {applies_to}`stack: preview 9.5`
:   Dismisses an AI-generated threat hunting lead by ID, marking it as triaged.

### PCI compliance tools
```{applies_to}
stack: preview 9.5
```

PCI compliance tools support PCI DSS v4.0.1 compliance assessments.

**Prerequisites:** The `pciComplianceAgentBuilder` {{elastic-sec}} [experimental feature flag](kibana://reference/configuration-reference/security-solution-settings.md#experimental-features) must be enabled.

`security.pci_scope_discovery` {applies_to}`stack: preview 9.5`
:   Discovers PCI-relevant data coverage across indices, including custom-ingested data, and classifies it by scope area.

`security.pci_compliance` {applies_to}`stack: preview 9.5`
:   Runs PCI DSS v4.0.1 compliance checks or reports, returning either per-requirement findings with ES|QL evidence or a visual scorecard.

`security.pci_field_mapper` {applies_to}`stack: preview 9.5`
:   Inspects non-ECS index fields and suggests mappings to ECS fields for PCI queries. Use when scope discovery reports low ECS coverage.

### Automatic Migration tools [agent-builder-automatic-migration-tools]
```{applies_to}
serverless:
  security: preview
stack: preview 9.6+
```

Automatic Migration tools work with [Automatic Migration](/solutions/security/get-started/automatic-migration.md) rule migrations in the current space. The [Automatic Migration skills](../builtin-skills-reference.md#agent-builder-automatic-migration-skills) use them.

**Prerequisites:** An Enterprise license on {{stack}}, or a Security Complete subscription on {{serverless-short}}. You also need `All` privileges for the **Automatic Migration** feature and at least `Read` privileges for the **Rules and Exceptions** feature.

#### Read-only tools

These tools look up rule migrations, the rules in them, and the resources they're missing.

`security.siem_migration.get_all_rule_migration_stats` {applies_to}`stack: preview 9.6+`
:   Lists the rule migrations in the current space, newest first, with each migration's source platform, status, and how many of its rules are pending, in progress, completed, or failed.

`security.siem_migration.get_rule_migration` {applies_to}`stack: preview 9.6+`
:   Returns a rule migration's name, creation time, and details of its last run.

`security.siem_migration.get_rule_migration_stats` {applies_to}`stack: preview 9.6+`
:   Returns a rule migration's status, how many of its rules are pending, in progress, completed, or failed, and details of its last run, such as the AI connector it used and any error.

`security.siem_migration.get_rule_migration_translation_stats` {applies_to}`stack: preview 9.6+`
:   Returns how many of a rule migration's rules were fully translated, partially translated, not translated, or failed, and how many are ready to install.

`security.siem_migration.get_migration_rules` {applies_to}`stack: preview 9.6+`
:   Lists the rules in a migration with their translation result and status. Can narrow the list, for example to failed rules or rules missing an index pattern, and search translated rule titles.

`security.siem_migration.get_missing_rule_migration_resources` {applies_to}`stack: preview 9.6+`
:   Lists the resources a rule migration is still missing, such as macros, lookups, reference sets, or watchlists.

#### Tools that make changes

These tools start and stop rule migrations, fix and install translated rules, and rename or delete migrations. The agent asks you to confirm before it uses them. For starting and stopping a migration, it asks only the first time in a conversation.

`security.siem_migration.start_rule_migration` {applies_to}`stack: preview 9.6+`
:   Starts, resumes, or reprocesses a rule migration's translation run. Asks for confirmation the first time it runs in a conversation.

`security.siem_migration.stop_rule_migration` {applies_to}`stack: preview 9.6+`
:   Stops a running rule migration. Asks for confirmation the first time it runs in a conversation.

`security.siem_migration.update_translated_rule` {applies_to}`stack: preview 9.6+`
:   Changes a translated rule that isn't installed yet. Either matches the rule to a different Elastic prebuilt rule, or replaces its {{esql}} query and integrations after validating the query. Adds a comment to the rule that explains the change. Asks for confirmation every time it runs.

`security.siem_migration.install_migration_rules` {applies_to}`stack: preview 9.6+`
:   Installs translated rules from a rule migration, either all rules or the ones you select, and optionally enables them. Requires `All` privileges for the **Rules and Exceptions** feature. Asks for confirmation every time it runs.

`security.siem_migration.update_rule_migration` {applies_to}`stack: preview 9.6+`
:   Renames a rule migration. Asks for confirmation every time it runs.

`security.siem_migration.delete_rule_migration` {applies_to}`stack: preview 9.6+`
:   Permanently deletes a rule migration and its rules. This action can't be undone. Asks for confirmation every time it runs.

## HTTP API tools
```{applies_to}
stack: ga 9.6+
serverless: ga
```

HTTP API tools let agents look up and call {{es}} and {{kib}} HTTP APIs from a built-in set of supported API operations.

Every agent has these tools automatically. You can't assign or remove them, and turning off [Elastic capabilities](../agent-builder-agents.md#elastic-capabilities) doesn't remove them.

These tools don't appear on the **Tools** page. You see them when you [inspect an agent's tool calls](../chat.md#inspect-tool-calls-and-reasoning) and when `execute_api` asks you to confirm a change. Their IDs have no prefix such as `platform.core`.

API calls use the privileges of the current user or API key. {{kib}} API calls run in the current space. For details, refer to [HTTP API tool privileges](../permissions.md#http-api-tool-privileges).

`describe_api` {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+`
:   Returns the specification of an API operation, given the operation's identifier and whether it's an {{es}} or {{kib}} API. The specification includes the HTTP method, the path, a description, the parameter schema, and whether the operation can change or delete existing data, which determines whether `execute_api` asks for confirmation before calling it. The tool summarizes large nested types, and the agent can expand them with `describe_api_type`.

`describe_api_type` {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+`
:   Returns the schemas of one or more types that `describe_api` summarized.

`execute_api` {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+`
:   Calls an {{es}} or {{kib}} API operation and returns the raw response body. {{agent-builder}} truncates oversized responses before the agent sees them, so the agent narrows results with parameters such as filters, size limits, or field selections.

    Before each call to an operation that can change or delete existing data, `execute_api` requests confirmation unless the agent's **Auto-approved APIs** setting includes the operation. For prompt behavior and exceptions, refer to [Confirm an API operation](../chat.md#confirm-an-api-operation). To configure auto-approval, refer to [Auto-approve API operations](../custom-agents.md#auto-approve-api-operations-optional).

    In runs where no one can respond to a prompt, such as workflow `ai.agent` steps and subagent runs, `execute_api` declines these operations unless they were approved in advance. For details, refer to [Human-in-the-loop prompts require an interactive conversation](../limitations-known-issues.md#human-in-the-loop-prompts-require-an-interactive-conversation).

`discover_apis` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+`
:   Lists the supported API operations for {{es}} or {{kib}}, optionally filtered by a keyword that matches an operation's identifier, name, API group, or description, so the agent can find the identifier it needs.

    **Prerequisites:** Turn on [API discovery](#api-discovery).

### API discovery [api-discovery]
```{applies_to}
stack: preview 9.6+
serverless: preview
```

To make `discover_apis` available, turn on the `agentBuilder:apiDiscovery` [advanced setting](kibana://reference/advanced-settings.md#kibana-general-settings) (**Elastic Agent Builder: API Discovery**) in each {{kib}} space where you want agents to use it. It's off by default.

When API discovery is off, an agent can call only operations whose identifier it already knows. You can supply an identifier in the agent's instructions or [in your message](../chat.md#call-a-specific-api-operation).

### API operation identifiers [api-operation-identifiers]

Identifier formats depend on the service:

* {{es}} identifiers combine the API group and operation name, separated by a period, such as `indices.create` or `indices.get_mapping`. Operations without a group use only the name, such as `bulk`.
* {{kib}} identifiers combine the API group with a name based on the operation ID in the [{{kib}} API reference]({{kib-apis}}), such as `dashboards.create-dashboard` or `alerting.delete-alerting-rule-id`.

## Inline tools

Some [built-in skills](../builtin-skills-reference.md) include inline tools that are only available while that skill is active. Because they are scoped to a skill rather than assignable on their own, they are not listed among the namespaced tools in this reference. For example:

- The [`dashboards`](../builtin-skills-reference.md#agent-builder-dashboards-skill) skill (`dashboard-management` in 9.4 and 9.5) includes an inline tool for generating and updating dashboards.
- {applies_to}`stack: ga 9.6+` {applies_to}`observability: ga` The [`rule-authoring`](../builtin-skills-reference.md#agent-builder-rule-authoring-skill) skill includes the `platform.alerting.manage_rule` tool for composing and modifying {{alerting-v2-system}} rules.
- {applies_to}`stack: ga 9.6+` {applies_to}`observability: ga` The [`action-policy-authoring`](../builtin-skills-reference.md#agent-builder-action-policy-authoring-skill) skill includes the `platform.alerting.manage_action_policy` tool for composing and modifying action policies.
- The [`alert-triage`](../builtin-skills-reference.md#agent-builder-alert-triage-skill) skill includes the `security.alert-triage` tool for prioritizing the alert queue.

:::{tip}
You can also manage tools programmatically. To learn more, refer to [Tools API](../tools.md#tools-api).
:::

## Related pages

- [Tools in {{agent-builder}}](../tools.md)
- [Custom ES|QL tools](esql-tools.md)
- [Custom index search tools](index-search-tools.md)
