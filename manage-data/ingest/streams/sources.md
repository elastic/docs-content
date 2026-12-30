---
navigation_title: Ingest data through sources
description: Learn what a source is in Streams, which source types and signals exist, how endpoints and API keys are issued, and how to point a shipper at a source.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Ingest data through sources

A source is how data enters Streams: an endpoint of a given type, with its own API keys, that your shippers send to. Everything you connect downstream of it on the Streams Map, pipelines, routers, and destinations, applies to all the data that enters through it, so create a separate source for each kind of traffic you want to process or route differently. This page covers what every source type shares. Each type's page covers creating the source and configuring the shipper.

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

## Source types [streams-sources-types]

Streams offers three source types, each for a different protocol:

| Source type | Protocol | Signals | Typical senders |
| --- | --- | --- | --- |
| [OTLP endpoint](sources/otlp.md) | OpenTelemetry Protocol over HTTP | Logs, metrics, traces, chosen at creation | OpenTelemetry Collectors, including {{agent}} in OpenTelemetry mode, OpenTelemetry SDKs, the OpenTelemetry Kubernetes Operator |
| [Prometheus Remote Write](sources/prometheus-remote-write.md) | Prometheus Remote Write 1.0 | Metrics | Prometheus, Grafana Alloy, and other Remote Write senders |
| [Managed _bulk](sources/elasticsearch-bulk.md) | {{es}} bulk API | Documents | Scripts and applications that send bulk requests directly, such as with `curl` |

A source's type and name can't be changed after you create it. To change either, create a new source and point your shippers at it.

## Create a source [streams-sources-create]

You create a source from the **Source** button at the bottom of the [Streams Map](streams-map.md) or from **Add source** on the **Sources** tab. The steps for each type are on its page: [OTLP endpoint](sources/otlp.md#streams-otlp-source-create), [Prometheus Remote Write](sources/prometheus-remote-write.md#streams-prw-source-create), and [Managed _bulk](sources/elasticsearch-bulk.md#streams-bulk-source-create). Two things apply to all of them:

* You need the **Admin** role. Refer to [Privileges and API keys](security.md#streams-security-view-edit).
* A source accepts records as soon as it exists, and drops them until you connect it to a destination and select **Save changes**. They aren't kept for a destination you connect later, and nothing on the Map tells you they went nowhere: the source still shows as live.

## Endpoints and API keys [streams-sources-endpoints-keys]

When you create a source, Streams generates an API key for it and shows the key once, together with the endpoint URLs and ready-made configuration snippets for common senders. The key allows writing to that source and nothing else. Senders send it in every request as the HTTP header `Authorization: ApiKey <ELASTIC_API_KEY>`.

Each source gets its own endpoint URLs on your project's ingest hostname, which carry the source ID:

```text
https://<project>.ingest.<region>.<provider>.elastic.cloud/inputs/otlp/<source-id>/v1/<signal>
https://<project>.ingest.<region>.<provider>.elastic.cloud/inputs/prometheus-remote-write/<source-id>/api/v1/write
https://<project>.ingest.<region>.<provider>.elastic.cloud/inputs/elasticsearch/<source-id>/_bulk
```

Streams derives the source ID from the name you enter, and rejects a name that another source already has, ignoring case. Copy the URLs from the source rather than constructing them.

For what a source key can and can't do, refer to [Privileges and API keys](security.md#streams-security-source-keys).

## Manage sources [streams-sources-manage]

The **Sources** tab in **Streams** lists every source as a row. Use the tab to find a source, inspect it, manage its API keys, or delete it:

* **Find a source**: Type in the search field to filter the list, or open **Type** and select one or more source types. Select the {icon}`refresh` **Refresh** icon to reload the list.
* **See a source on the Map**: Select {icon}`waypoint` **Show on map** in its row. The [Streams Map](streams-map.md) opens with the search set to the source's name, so you see the source and everything connected to it.
* **Open a source**: Select its name to see the destinations it's connected to and its endpoint URLs, each with a copy button.
* **Generate a key**: Under **API key**, select **Generate key** to create a new key, for example after a key is lost or needs rotating. The key is shown once, with the **Send data using** snippets filled in with it. More than one key can be valid at a time, so you can switch senders over before you delete the old key.
* **Delete a key**: Under **API key**, select **Delete** next to a key, then confirm with **Delete API key**. Applications using that key can no longer send data.
* **Delete a source**: Open the **Source actions** menu in its row and select **Delete**, or select **Delete source** at the bottom of its details, then confirm. To delete several sources at once, select their checkboxes, then select **Delete** above the list and confirm. The deletion is saved immediately. It removes the source from the Map and invalidates its keys.

Each row of the **Sources** table has these columns:

| Column | What it shows |
| --- | --- |
| **Name** | The name you gave the source. Select it to open the source's details. |
| **Type** | **OTLP endpoint**, **Prometheus Remote Write**, or **Managed _bulk**. |
| **Destinations** | The destinations the source's data reaches, through any pipelines and routers on the way, or **Not connected** if the source isn't connected to anything yet. |

## Next steps [streams-sources-next]

Pick a source type and create it:

* [Ingest OpenTelemetry data with an OTLP source](sources/otlp.md#streams-otlp-source-create): Send OpenTelemetry logs, metrics, and traces from a collector, an SDK, or the Kubernetes Operator.
* [Ingest metrics with a Prometheus Remote Write source](sources/prometheus-remote-write.md#streams-prw-source-create): Send metrics from Prometheus or Grafana Alloy.
* [Ingest documents with a Managed _bulk source](sources/elasticsearch-bulk.md#streams-bulk-source-create): Send JSON documents with the {{es}} bulk API from a script or application.

## Related pages [streams-sources-related]

* [Streams Map](streams-map.md): Connect a source to pipelines, routers, and destinations, and save the result.
* [Privileges and API keys](security.md): Learn what a source key can do and how to rotate and revoke keys.
* [Streams limitations](limitations.md#streams-limitations-sources): Check which shippers and protocols sources don't support.
