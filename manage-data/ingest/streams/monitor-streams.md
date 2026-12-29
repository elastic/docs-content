---
navigation_title: Monitor streams
description: Read the states and statistics the Streams Map shows about running streams, check the indices behind a destination, and learn what Streams doesn't report yet.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Monitor streams

Once data flows, the Streams Map shows whether each part of a stream is working, how much data arrives, and how fast it moves. This page explains what those numbers and states mean, how to look at the indices a destination wrote to, and what Streams doesn't report, so you know when to look elsewhere.

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

To view the statistics, you need at least the **Viewer** role.

## Statistics on the Map [streams-monitor-map]

Statistics on the Streams Map cover the last 15 minutes and refresh every 30 seconds while the Map is open. No figure is a total since the stream was created.

A rate is a 15-minute average, so a node keeps showing a rate for up to 15 minutes after data stops, and a short gap doesn't change the state. The destination rate counts every record that reaches the destination, including records it rejects, so a destination that stores nothing still shows a rate. To confirm that data is indexed, [check the data itself](#streams-monitor-check-data).

Each kind of node shows something different:

Source nodes
:   A state and the rate of accepted records per second. **Live** with a rate means the source accepted records in the last 15 minutes. **Waiting for data...** means it accepted none. Refused records don't count, so a source whose requests all fail authentication, or arrive on the wrong path, keeps waiting. All three source types show these statistics.

Destination nodes
:   The rate of records that reached the destination per second and the average time a write took, shown in microseconds, milliseconds, or seconds. All three destination types show them. **Data not flowing in** means no records reached the destination in the last 15 minutes, or that no saved source feeds it. A destination that rejects what it's sent shows a **Failures** badge instead. Refer to [Delivery failures](#streams-monitor-failures).

    A Local Elasticsearch destination node also counts the indices and data streams it wrote to in the page's time range, which defaults to the last 24 hours and is separate from the 15-minute window of the statistics.

Pipeline nodes
:   The rate of records per second and the average time a record spends in the pipeline, shown in microseconds, milliseconds, or seconds, or **No data** when nothing has flowed through it. The statistics describe the saved pipeline, so a pipeline you moved or added shows nothing until you save.

Router nodes
:   The rules, without statistics per rule.

A value of `-` means no value was received yet. A warning icon next to the numbers means they can't be trusted, and its message says which: the last refresh failed and the numbers are from the last successful one, no values could be loaded at all, or, on a destination node, the rate and duration loaded but the failure figures didn't.

## Delivery failures [streams-monitor-failures]

Streams reports the records a destination refused because of its credential, in two classes:

* **Authentication**: the destination didn't recognize the credential. For an {{es}} destination, that's a `401` response, for example from an API key that was invalidated or mistyped. For an Amazon S3 destination, it's an error code such as `InvalidAccessKeyId`, `SignatureDoesNotMatch`, or `ExpiredToken`.
* **Authorization**: the destination recognized the credential but didn't allow the write. For an {{es}} destination, that's a `403` response, for example from a key without `create_doc` on the target data stream, or a Local Elasticsearch destination whose record is headed for an index outside its write patterns. For an Amazon S3 destination, it's a code such as `AccessDenied`.

On the Streams Map, a destination with failures of either class in the last 15 minutes shows a red **Failures** badge in place of **Data not flowing in**. Hover over the badge to see, for each class, the percentage of records that failed, the failure rate, and how the percentage is trending. Select the badge or the node to open the details.

In the destination's panel, the **Delivery** section covers the time range you pick and charts delivered records against the two classes and other failures. For each class with failures, it shows the percentage and rate and a table of causes: the index name the records were headed for and the error type {{es}} reported, or for Amazon S3 the error code, each with its percentage and rate. Refer to [Open a destination from the Map](destinations.md#streams-destinations-open).

The figures are a share of what the destination attempted in the time range, not a count of lost records. For an {{es}} destination, a failure is a rejected record; for an Amazon S3 destination, a failed upload. Records a destination refuses for another reason, such as a mapping conflict or a bucket that doesn't exist, appear in the chart as **Other failures** but have no class and don't raise the badge. Refer to [What isn't reported](#streams-monitor-not-reported) and, for what to do about a failing destination, [Troubleshooting](troubleshooting.md#streams-troubleshoot-destination-failures).

## Indices behind a destination [streams-monitor-indices]

A Local Elasticsearch destination can write to many data streams and indices. Streams lists the ones it wrote to in the time range you pick, in the destination's row on the **Destinations** tab and in its panel on the Streams Map. Refer to [Manage destinations](destinations.md#streams-destinations-manage).

The list shows what this destination wrote to, not everything its write patterns allow. A data stream that integrations or other shippers write to appears only if this destination also wrote to it, a destination whose collector hasn't reported yet lists nothing, and a data stream that rejected every record isn't listed. A destination that wrote nothing in the time range shows a message saying so instead of the list.

Names with `.otel` or `.prometheus` after the dataset, such as `logs-demo.otel-audit`, are how OpenTelemetry data streams are named, not a sign that something went wrong. Refer to [Data stream names by mode and source](destinations/elasticsearch.md#streams-es-destination-names).

**Docs written** and **Ingestion** count only what this destination wrote in the selected time range. The other columns describe the whole index, and three of them tell you when a stream isn't behaving:

* **Health**: **Red** means part of the data stream is unavailable and writes to it fail. **Green** and **Yellow** accept writes.
* **Data Quality**: **Degraded** or **Poor** means a share of the records had fields ignored or failed to index. Open the index to see the **Top failure reasons**.
* **Failure store**: When it's **On**, {{es}} keeps records that failed to index, for example because of a mapping conflict, instead of dropping them, so you can see what was rejected and why. Refer to [Failure stores](../../data-store/data-streams/failure-store.md).

Select an index name to open its details. Refer to [View the details of an index](destinations.md#streams-destinations-index).

## Check the data itself [streams-monitor-check-data]

Statistics tell you that data flows, not what it looks like or whether it was stored. To check the effect of processors and routing rules, open **Discover** and query the destination's data streams, for example with {{esql}}:

```esql
FROM logs-*
| WHERE resource.attributes.service.name == "checkout"
| STATS count = COUNT(*) BY data_stream.dataset
```

Compare the fields you see with what the shipper sent. A field added by an Add fields processor, a record that a Filter should have dropped, or a dataset that a routing rule should have changed are all visible here within a minute of arrival.

## What isn't reported [streams-monitor-not-reported]

Streams doesn't show:

* **Most drops.** Records that a processor dropped or that matched no routing rule aren't counted anywhere. On a destination, only authentication and authorization failures raise the **Failures** badge, and other rejections, such as a mapping conflict, show up only as other failures in the delivery chart. Refer to [Delivery failures](#streams-monitor-failures).
* **Source errors.** Requests a source refused, for example with a bad API key or on a wrong path, aren't counted or shown. The source keeps showing **Waiting for data...**.
* **End-to-end latency.** How long a record takes from the source to the index isn't measured for a stream. The duration on a pipeline node covers that pipeline only, and the duration on a destination node covers the write only.
* **Per-rule statistics** on routers.
* **Alerting** on any of the above. There's no rule type for Streams statistics.

Keep the monitoring you already have on the shipper side, such as the collector's own metrics, and on the destination side, such as data stream health and the failure store. Refer to [Streams limitations](limitations.md#streams-limitations-data).

## Related pages [streams-monitor-related]

* [Streams Map](streams-map.md): Learn how to read and edit the Map that the statistics appear on.
* [Destinations](destinations.md): Learn what the Destinations tab, the destination panel, and the index view show.
* [Troubleshooting](troubleshooting.md): Learn what to check when a destination stops receiving data or a shipper gets an error.
