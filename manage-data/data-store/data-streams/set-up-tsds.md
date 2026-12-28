---
navigation_title: "Set up a {{tsds-init}}"
mapped_pages:
  - https://www.elastic.co/guide/en/elasticsearch/reference/current/set-up-tsds.html
applies_to:
  stack: ga
  serverless:
    elasticsearch: ga
    observability: ga
    security: ga
    vectordb: unavailable
products:
  - id: elasticsearch
---

# Set up a {{tsds}} [set-up-tsds]

This page shows you how to manually set up a [{{tsds}}](/manage-data/data-store/data-streams/time-series-data-stream-tsds.md) ({{tsds-init}}).

## Before you begin [tsds-prereqs]

- Before you create a {{tsds}}, review [](../data-streams.md) and [{{tsds-init}} concepts](time-series-data-stream-tsds.md). You can also try the [quickstart](/manage-data/data-store/data-streams/quickstart-tsds.md) for a hands-on introduction.
- Make sure you have the following permissions:
  - [Cluster privileges](elasticsearch://reference/elasticsearch/security-privileges.md#privileges-list-cluster)
    - `manage_index_templates` for creating a template to base the {{tsds-init}} on
  - [Index privileges](elasticsearch://reference/elasticsearch/security-privileges.md#privileges-list-indices)
    - `create_doc` and `create_index` for creating or converting a {{tsds-init}}
    - `manage` to [roll over](#convert-existing-data-stream-to-tsds) a {{tsds-init}}
    - `auto_configure` if you choose to turn on past index creation

::::{note}
If you're working with OpenTelemetry data, try the [OpenTelemetry quickstarts](/solutions/observability/get-started/opentelemetry/quickstart/index.md).
::::

## Set up a {{tsds-init}}

:::::{stepper}
::::{step} Create an index template
:anchor: create-tsds-index-template

The structure of a {{tsds}} is defined by an index template.
You can create the template with the [create or update index template]({{es-apis}}operation/operation-indices-put-index-template) API.
For example:

```console
PUT _index_template/my-weather-sensor-index-template
{
  "index_patterns": ["metrics-weather_sensors-*"], <1>
  "data_stream": { }, <2>
  "template": {
    "settings": {
      "index.mode": "time_series" <3>
    },
    "lifecycle": { <4>
      "enabled": true,
      "data_retention": "60d"
    },
    "mappings": { <5>
      "properties": {
        "sensor_id": {
          "type": "keyword",
          "time_series_dimension": true <6>
        },
        "location": {
          "type": "keyword",
          "time_series_dimension": true
        },
        "temperature": {
          "type": "half_float",
          "time_series_metric": "gauge" <7>
        },
        "humidity": {
          "type": "half_float",
          "time_series_metric": "gauge"
        },
        "@timestamp": { <8>
          "type": "date"
        }
      }
    }
  },
  "priority": 500, <9>
  "_meta": {
    "description": "Template for my weather sensor data"
  }
}
```

1. Define one or more wildcard patterns matching the name of your {{tsds-init}}. For best results, use the [data stream naming scheme](/reference/fleet/data-streams.md#data-streams-naming-scheme).
2. The template must include `"data_stream": {}` to create data streams instead of indices.
3. Set [`index.mode`](elasticsearch://reference/elasticsearch/index-settings/index-modules.md#index-mode-setting) to `time_series`.
   Optionally, define other relevant index settings, such as [`index.number_of_replicas`](elasticsearch://reference/elasticsearch/index-settings/index-modules.md#dynamic-index-number-of-replicas), for the data stream's backing indices.
4. Define a lifecycle to manage retention and storage and to prevent indices from growing too large. In this example, it's a [data stream lifecycle](/manage-data/lifecycle/data-stream.md) with a retention period of 60 days.

   {applies_to}`stack: ga 9.6+` If you omit a data stream lifecycle and an {{ilm-init}} policy, the [minimum lifecycle](/manage-data/lifecycle/data-stream/dlm-minimum-lifecycle.md) rolls over and tail merges the stream. Configure an explicit data stream lifecycle for retention, downsampling, or frozen {{search-snaps}}.

   {applies_to}`serverless: ga` All data streams have a data stream lifecycle and you can update the configuration.

   :::{warning}
   :applies_to: stack: ga
   If you use {{ilm-init}}, avoid configuring `forcemerge` in the `hot` phase. Force merging too early can slow ingestion of [late-arriving metrics](time-bound-tsds.md#tsds-late-arriving-metrics), even after rollover. Refer to [Force merging time series data streams](elasticsearch://reference/elasticsearch/index-lifecycle-actions/ilm-forcemerge.md#ilm-forcemerge-tsds).
   :::

5. Define mappings for at least one dimension field and typically one or more metric fields.
6. To define a dimension, set `time_series_dimension` to `true`. For details, refer to [Dimensions](/manage-data/data-store/data-streams/time-series-data-stream-tsds.md#time-series-dimension). To define dimensions dynamically, you can use a pass-through object. For details, refer to [Defining sub-fields as time series dimensions](elasticsearch://reference/elasticsearch/mapping-reference/passthrough.md#passthrough-dimensions).
7. To define a metric, use the `time_series_metric` mapping parameter. For details, refer to [Metrics](/manage-data/data-store/data-streams/time-series-data-stream-tsds.md#time-series-metric).
8. Optionally, define a `date` or `date_nanos` mapping for the `@timestamp` field. If you don't specify a mapping, {{es}} maps `@timestamp` as a `date` field with default options.
9. Set the priority higher than `200` to avoid [collisions](/manage-data/data-store/templates.md#avoid-index-pattern-collisions) with built-in templates.

:::{important}
:applies_to: {"stack": "ga 9.0-9.5"}
Without lifecycle management enabled, a {{tsds}} can grow into very large indices that never roll over. This can lead to performance issues. Always configure lifecycle management for production deployments.
:::

:::{dropdown} Component templates (optional)

If you're using [component templates](/manage-data/data-store/templates.md#component-templates) with a {{tsds}}, check the following requirements:

- Each component template is valid on its own
- The `index.routing_path` setting and its referenced dimension fields are defined in the same component template
- The `time_series_dimension` attribute is enabled for fields referenced in `index.routing_path`
:::

::::

::::{step} Turn on past index creation (optional)
```{applies_to}
stack: ga 9.5+
```
:::{include} /manage-data/_snippets/enable-backfill.md
:::
::::

::::{step} Create the {{tsds}} and add data
:anchor: create-tsds

You can create a {{tsds}} explicitly with the [create a data stream]({{es-apis}}operation/operation-indices-create-data-stream) API.
You must give it a name that matches the `index_patterns` in your index template.
For example:

```console
PUT _data_stream/metrics-weather-sensors
```

Alternatively, you can create it implicitly by indexing a document.
The {{tsds-init}} is created automatically as long as the index name in your API matches the index template pattern.

:::{important}
To add data to your data stream with the following bulk API request or POST request, you must update the timestamps to within two hours of your current time.
Data added to a {{tsds-init}} must fit the [accepted time range](/manage-data/data-store/data-streams/time-bound-tsds.md#tsds-accepted-time-range).

{applies_to}`stack: ga 9.5` If you turned on past index creation, {{es}} creates backing indices automatically as historical documents are added within the eligible write window. For more details, go to [How time-bound indices work](/manage-data/data-store/data-streams/time-bound-tsds.md#tsds-accepted-time-range).
:::

```console
PUT metrics-weather-sensors/_bulk
{ "create":{ } }
{ "@timestamp": "2099-05-06T16:21:15.000Z", "sensor_id": "SENSOR-001", "location": "warehouse-A", "temperature": 26.7,"humidity": 49.9 }
{ "create":{ } }
{ "@timestamp": "2099-05-06T16:25:42.000Z", "sensor_id": "SENSOR-002", "location": "warehouse-B", "temperature": 32.4, "humidity": 88.9 }

POST metrics-weather-sensors/_doc
{
  "@timestamp": "2099-05-06T16:21:15.000Z",
  "sensor_id": "SENSOR-00002",
  "location": "warehouse-B",
  "temperature": 32.4,
  "humidity": 88.9
}
```

For more information about adding documents to data streams, go to [](use-data-stream.md#add-documents-to-a-data-stream).

::::

::::{step} Verify setup
To make sure your {{tsds}} is working, try some GET requests.

View data stream details:

```console
GET _data_stream/metrics-weather-sensors
```

Check the document count in a {{tsds}}:

```console
GET metrics-weather-sensors/_count 
```

Query the time series data:

```console
GET metrics-weather-sensors/_search 
{
  "size": 5,
  "sort": ["@timestamp"]
}
```

::::
:::::

## Advanced setup

### Convert an existing data stream to a {{tsds-init}} [convert-existing-data-stream-to-tsds]

You can convert an existing data stream to a {{tsds-init}} only if it uses the `standard` [index mode](/manage-data/data-store/index-basics.md#index-mode). Converting a data stream that uses any other index mode, such as `logsdb`, is not supported.

To convert the data stream, follow these steps:

1. Update your existing index template and component templates (if any) to include time series settings.
2. Use the [rollover API]({{es-apis}}operation/operation-indices-rollover) to manually roll over the existing data stream's write index, to apply the template changes. For example:

```console
POST metrics-weather-sensors/_rollover
```

:::{note}
After the rollover, new backing indices will have time series functionality. Existing backing indices are not affected by the rollover because their `index.mode` cannot be changed.
:::

### Secure a {{tsds}} [secure-tsds]

To control access to a {{tsds-init}}, use [index privileges](elasticsearch://reference/elasticsearch/security-privileges.md#privileges-list-indices). Privileges set on a {{tsds-init}} also apply to the backing indices.
For an example, refer to [Data stream privileges](/deploy-manage/users-roles/cluster-or-deployment-auth/granting-privileges-for-data-streams-aliases.md#data-stream-privileges).

{applies_to}`stack: ga 9.5` Users who write documents that trigger creation of [past backing indices](/manage-data/data-store/data-streams/time-bound-tsds.md#tsds-past-index-creation) need the `auto_configure` index privilege on the data stream, in addition to privileges that allow indexing (such as `create_doc` or `index`).
Users with only the `index` privilege receive a `security_exception` when a write would create a past backing index.

## Next steps [set-up-tsds-whats-next]

Now that you've set up a {{tsds}}, you can manage and use it like a regular data stream. For more information, refer to:

* [Use a data stream](use-data-stream.md) for indexing and searching
* [Change data stream settings](modify-data-stream.md#data-streams-change-mappings-and-settings) as needed
* Query time series data using the {{esql}} [`TS` command](elasticsearch://reference/query-languages/esql/commands/ts.md)
* {applies_to}`stack: ga 9.5` [Load historical data into a {{tsds-init}}](/manage-data/data-store/data-streams/load-historical-tsds.md)
* Use [data stream APIs]({{es-apis}}group/endpoint-data-stream)
