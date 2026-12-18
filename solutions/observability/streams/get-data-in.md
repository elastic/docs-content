---
navigation_title: Get data into Streams
applies_to:
  serverless:
    observability: ga
    security: ga
  stack: preview =9.1, ga 9.2+
description: Learn how to get data into Streams.
products:
  - id: observability
  - id: elasticsearch
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
type: how-to
---

# Get data into Streams

This page shows you how to send new data to Streams or use Streams to work with existing data:

- **[Ingest new data](#get-data-in-wired)**: Use wired streams to send logs to a managed endpoint. This option suits new deployments, custom logs, and mixed-format sources.
- **[Work with existing data](#get-data-in-classic)**: Use classic streams to work with data already flowing into {{es}}. No migration or configuration changes are required.

## Before you begin [get-data-in-prerequisites]

Streams requires the following permissions:

::::{applies-switch}

:::{applies-item} { serverless: { observability: ga, security: ga } }
Streams requires one of the following {{serverless-full}} roles:

- Admin: Able to manage all Streams
- Editor/Viewer: Has limited access to Streams, cannot perform all actions

:::

:::{applies-item} stack:
**To manage all streams**, you need the following permissions:

- **Cluster permissions**: `manage_index_templates`, `manage_ingest_pipelines`, `manage_pipeline`, `read_pipeline`
- **Data stream level permissions**: `read`, `write`, `create`, `manage`, `monitor`, `manage_data_stream_lifecycle`, `read_failure_store`, `manage_failure_store`, `manage_ilm`.

**To view streams**, you need the following permissions:
- **Data stream level**: `read`, `view_index_metadata`, `monitor`

For more information, refer to [Cluster privileges](elasticsearch://reference/elasticsearch/security-privileges.md#privileges-list-cluster) and [Granting privileges for data streams and aliases](../../../deploy-manage/users-roles/cluster-or-deployment-auth/granting-privileges-for-data-streams-aliases.md).

:::

::::

## Ingest new data with wired streams [get-data-in-wired]
```{applies_to}
serverless:
  observability: preview
  security: preview
stack: preview 9.2+
```

With wired streams, you can send logs to a managed endpoint and route them to child streams with [partitioning rules](./organize-your-data.md). Child streams inherit mappings, lifecycle settings, and processors from the parent.

Before you send logs, make sure wired streams are enabled. Otherwise, {{es}} can create a regular index with the endpoint name, which prevents {{kib}} from creating the wired stream.

1. Open **Streams** and select **More** → **Settings**. If **Settings** appears directly on the **Streams** page, select it there.
2. If **Enable wired streams** is off, turn it on. If you can't change the setting, ask your administrator to enable wired streams.

Select the endpoint for your deployment and log format.

- {applies_to}`serverless: { observability: preview, security: preview }` {applies_to}`stack: preview 9.4+` Use **`logs.otel`** for OpenTelemetry (OTel) data or to normalize logs from different sources. Streams translates Elastic Common Schema (ECS) field names to their OTel equivalents. To preserve ECS field names, use **`logs.ecs`**.
- {applies_to}`stack: preview 9.2-9.3` Use **`logs`**. Replace `logs.otel` with `logs` in the following examples.

Configure your shipper or send a test request with the API. The examples use `logs.otel` unless the shipper specifies a different endpoint.

:::::{tab-set}

::::{tab-item} OpenTelemetry

In your OpenTelemetry Collector configuration, add the transform processor to your logs pipeline. This example assumes you already configured a logs receiver and an {{es}} exporter.

```yaml
processors:
  transform/logs-streams:
    log_statements:
      - context: resource
        statements:
          - set(attributes["elasticsearch.index"], "logs.otel") <1>
service:
  pipelines:
    logs:
      receivers: [myreceiver] <2>
      processors: [transform/logs-streams]
      exporters: [elasticsearch] <3>
```
1. Use the [wired stream endpoint for your deployment](#get-data-in-wired). For OTel data, use `logs.otel` or the earlier `logs` endpoint. If your exporter sends ECS-formatted data, you can use `logs.ecs` where available.
2. Replace `myreceiver` with the name of your logs receiver.
3. Use the ID of your {{es}} exporter. Leave `logs_index` unset in the exporter so it uses `elasticsearch.index`.
::::

::::{tab-item} Filebeat

```yaml
filebeat.inputs:
  - type: filestream
    id: my-filestream-id
    index: logs.otel <1>
    enabled: true
    paths:
      - /var/log/*.log

setup:
  template:
    enabled: false <2>

output.elasticsearch:
  hosts: ["<elasticsearch-host>"]
  api_key: "<your-api-key>"
```
1. Use the [wired stream endpoint for your deployment](#get-data-in-wired). If you send logs to `logs.ecs` or `logs`, replace `logs.otel` with that name.
2. Wired streams already have index templates, so Filebeat can skip template setup.
::::

::::{tab-item} Logstash
```txt
output {
  elasticsearch {
    hosts => ["<elasticsearch-host>"]
    api_key => "<your-api-key>"
    index => "logs.otel" <1>
    action => "create"
  }
}
```
1. Use the [wired stream endpoint for your deployment](#get-data-in-wired). If you send logs to `logs.ecs` or `logs`, replace `logs.otel` with that name.
::::

::::{tab-item} Fleet
To collect logs from files on a host with a {{fleet}}-managed {{agent}}, configure the output and the **Custom Logs (Filestream)** integration.

1. Open **{{fleet}}** from the navigation menu or use the [global search field](../../../explore-analyze/find-and-organize/find-apps-and-objects.md).
2. Select **Settings**. In **Outputs**, select {icon}`pencil` **Edit** for the {{es}} output your agent policy uses for integrations.
3. Turn on **Allow agents to write to Streams** or **Write to logs streams** (depending on your {{stack}} version).
4. Select **Save and apply settings**, then **Save and deploy**.
5. In **Integrations**, [add **Custom Logs (Filestream)**](/reference/fleet/add-integration-to-policy.md). Select **Change defaults** and enter your log file paths in **Paths**.
6. Turn on **Use the "logs.ecs" data stream** or **Use the "logs" data stream** (depending on your integration version). Use the stream name in this setting when you verify your logs.
7. On the **Existing hosts** tab, select the agent policy that uses the output you edited.
8. Select **Save and continue**. If prompted, select **Save and deploy changes**.
::::

::::{tab-item} API

To send two test documents, open **Dev Tools** → **Console**. Replace `logs.otel` with your endpoint if needed, then run this [Bulk API]({{es-apis}}operation/operation-bulk) request.

```console
POST /logs.otel/_bulk
{ "create": {} }
{ "@timestamp": "2025-05-05T12:12:12", "body": { "text": "Hello world!" }, "resource": { "attributes": { "host.name": "my-host-name" } } }
{ "create": {} }
{ "@timestamp": "2025-05-05T12:12:12", "message": "Hello world!", "host.name": "my-host-name" }
```
::::

:::::

### Verify data is flowing

1. Open **Discover** and set the time range to include the timestamps in your logs. If you sent the sample Bulk API request, include `2025-05-05T12:12:12Z` (UTC).
2. Check for documents in your wired stream and its child streams.

   - In **{{esql}} mode**, run the following query to check `logs.otel` and its child streams. If you used another [endpoint](#get-data-in-wired), replace `logs.otel` in both index patterns before you run the query.

     ```esql
     FROM logs.otel,logs.otel.*
     ```

   - In **[classic mode](/explore-analyze/discover/switch-esql-mode.md#revert-to-classic-mode)**, use a {{data-source}} to find your wired streams.

     1. [Create a {{data-source}}](../../../explore-analyze/find-and-organize/data-views/create-data-view.md) with the index pattern `logs,logs.*` and select `@timestamp` as the time field.
     2. In Discover, select the {{data-source}} you created.

3. Check for a log entry you sent. The sample request creates two documents with the same timestamp. If you see `Hello world!` in only one row of your `logs.ecs` query, [load unmapped fields](#streams-wired-streams-discover-unmapped) to see the text in `body.text`.

{applies_to}`serverless: { observability: preview }` {applies_to}`stack: preview 9.2+` To include wired streams in your [configured log sources](../logs/log-data-sources.md), add `logs,logs.*` to the existing patterns in `observability:logSources`. You can open **Advanced Settings** from the navigation menu or use the [global search field](../../../explore-analyze/find-and-organize/find-apps-and-objects.md).

Once data appears in Discover, you're ready to start organizing, parsing, and configuring retention for your streams.

#### Query unmapped fields [streams-wired-streams-discover-unmapped]
```{applies_to}
stack: preview 9.4+
serverless:
  observability: preview
  security: preview
```

Wired streams can contain fields stored in `_source` that are not explicitly mapped. By default, ES|QL returns an error when a query references an unmapped field. To make unmapped fields queryable, add `SET unmapped_fields = "LOAD";` at the start of your ES|QL query:

```esql
SET unmapped_fields = "LOAD";
FROM logs.otel
| WHERE my_custom_field == "value"
```

When `LOAD` is set, unmapped fields are loaded from `_source` as `keyword` fields, or treated as null if absent from `_source`.

{applies_to}`stack: preview 9.5+` When you query a wired stream and the ES|QL editor detects an unknown column error, a **Load unmapped fields** quick fix action is available. Select it to apply this setting automatically.

For a conceptual overview and use cases, refer to [Unmapped fields](elasticsearch://reference/query-languages/esql/esql-unmapped-fields.md). For {{kib}} editor behavior, refer to [Handle unmapped fields with `SET unmapped_fields`](/explore-analyze/query-filter/languages/esql-kibana.md#esql-kibana-unmapped-fields).

## Work with existing data with classic streams [get-data-in-classic]

Classic streams let you use the Streams UI to extract fields and configure data retention for data that's already being ingested into {{es}} without additional configuration.

:::{warning}
Do not reroute or migrate existing data streams to the `logs`, `logs.otel`, or `logs.ecs` endpoints. Classic streams work with your existing data streams in place. No migration is required.
:::

Classic streams:

- Are based on existing data streams, index templates, and component templates.
- Can follow the data retention policy set in the existing index template.
- Do not support hierarchical inheritance or cascading configuration updates.

Open classic streams from the following places in {{kib}}:

- Select **Streams** from the navigation menu or use the [global search field](../../../explore-analyze/find-and-organize/find-apps-and-objects.md), and find the data stream in the Streams table.

- Open the data stream for a specific document from **Discover**. To do this:
    1. From the **Documents** table, select the {icon}`expand` icon for a document to expand the details flyout.
    1. Under **Stream**, select the link to the stream (for example, `logs-generic.default`). The Streams UI opens filtered to the stream that contains the document.

{applies_to}`serverless: { observability: preview, security: preview }` {applies_to}`stack: preview 9.1+` You can also access Streams features using the Streams API. Refer to the [Streams API documentation]({{kib-apis}}group/endpoint-streams) for more information.

## Next steps [get-data-in-next-steps]

Once your data is flowing into Streams, you can start organizing and enriching it:

- **[Organize your data](./organize-your-data.md)**: Use partitioning to route data subsets into dedicated child streams with independent retention and processing rules. Partitioning is only available for wired streams.
- **[Parse and process](./parse-and-process.md)**: Build a processing pipeline to extract structured fields from raw log messages using AI-generated or manually configured processors.