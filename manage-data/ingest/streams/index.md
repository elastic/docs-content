---
navigation_title: Streams
description: Manage how data gets into Elastic. Ingest, process, and route data before it reaches Elasticsearch, or manage existing data streams as classic streams.
applies_to:
  serverless: ga
  stack: preview =9.1, ga 9.2+
products:
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: elastic-stack
---

# Streams

Streams is the part of {{kib}} where you manage how data gets into Elastic and what happens to it on the way. To open it, find **Streams** in the navigation menu or use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md). In an Observability project, **Streams** is a top-level entry. In a Security project, it's under **Data management** → **Indices and data streams**.

Streams has two sets of capabilities. They differ in when they act on your data:

* **Before data reaches {{es}}.** Keep your shippers as they are and point them at a source. Streams processes and routes the data on infrastructure that Elastic manages, then delivers it to {{es}}, to an Amazon S3 bucket you own, or to both. You build the whole path on the Streams Map.
* **After data reaches {{es}}.** You manage existing data streams in {{es}}. You parse and process their data with ingest pipelines, set retention, and check data quality. These are classic streams.

Both sides use the word *stream* for different things. On the Streams Map, a stream is any path from a source to a destination. A classic stream is an existing data stream in {{es}} that you manage from Streams.

To try the Streams Map, start with [Build your first stream](get-started/build-your-first-stream.md). To work on an existing data stream, open the **Classic Streams** tab.

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

## What you can do with Streams [streams-what-you-can-do]

Before data reaches {{es}}, use the Streams Map to:

* Drop or reshape data before it's indexed, so you store only what you need.
* Keep the complete record in storage you control, such as Amazon S3, and index only a subset in {{es}}.
* Configure processing and routing once, in Streams, instead of in each shipper.
* See every source, pipeline, router, and destination in one place, and change them there.

After data reaches {{es}}, use classic streams to:

* Parse and process the data of an existing data stream with an ingest pipeline.
* Set how long each data stream keeps its data.
* Check the quality of the data and find what failed to index.

## Availability [streams-availability]

Where you can use each side depends on your project or deployment type:

| Project or deployment | Before data reaches {{es}} (Streams Map) | After data reaches {{es}} (classic streams) |
| --- | --- | --- |
| {{serverless-short}} Observability and Security projects | Private technical preview | Available |
| {{serverless-short}} {{es}} projects | Private technical preview | Not available |
| {{serverless-short}} {{es}} Vector Database projects | Not available | Not available |
| {{ech}} deployments | Not available | Available |
| Self-managed, {{ece}}, {{eck}} deployments | Not available | Available |

## Streams Map: Ingest, process, and route data before it reaches {{es}} [streams-map-before-elasticsearch]

```{applies_to}
serverless: preview
```

A stream is the path that data follows into Elastic, from a source that your shippers send to, through pipelines that process the records and routers that decide where they go, to a destination that stores them. You build the path on the **Streams Map**, and the processing and routing run in OpenTelemetry Collectors that Elastic operates, so there's nothing for you to install or scale.

To begin, follow [Build your first stream](get-started/build-your-first-stream.md). [How Streams works](get-started/how-streams-work.md) explains the model behind it. Before you send production data, read the [limitations](limitations.md).

## Classic streams: Manage data streams in {{es}} [streams-classic]

```{applies_to}
serverless:
  observability: ga
  security: ga
stack: preview =9.1, ga 9.2+
```

Classic streams work on data after it reaches {{es}}. A classic stream is an existing data stream that you manage from Streams.

For the full documentation, refer to [Streams](/solutions/observability/streams/streams.md).

## Streams Map and classic streams compared [streams-map-and-classic]

Use this table to decide which side of Streams a task belongs to:

:::{table}
:widths: 3-5-4

| Aspect | Before data reaches {{es}} (Streams Map) | After data reaches {{es}} (classic streams) |
| --- | --- | --- |
| What you work with | Sources, pipelines (lists of processors), routers, and destinations | Classic streams |
| Processing runs in | OpenTelemetry Collectors that Elastic manages | {{es}} ingest pipelines, as data is indexed |
| Can send data to | Local {{es}}, another {{ecloud}} deployment, or Amazon S3 | The data stream it's attached to |
| Where you work in Streams | The **Map**, **Sources**, and **Destinations** tabs | The **Classic Streams** tab, and each stream's own page with its **Processing**, **Data lifecycle**, **Schema**, and **Data quality** tabs |
:::

You can use both. An {{es}} destination writes to ordinary data streams, and an ingest pipeline attached to a data stream still runs when the data arrives. From a destination, you can open each data stream it wrote to and view its overview and retention.

The two work independently. Streams doesn't turn a classic stream's processing into a pipeline on the Map or the other way round, and classic streams keep working as before and don't appear on the Map. To open a classic stream, select the **Classic Streams** tab, which lists everything the Streams list showed before.

Which tab you land on depends on your privileges:

* With the Streams privilege as well as the Streams V2 privilege, Streams opens on **Classic Streams**, and a **New Streams experience** callout offers **Try the new experience** to open the Map.
* With the Streams V2 privilege alone, Streams opens on the Map and the **Classic Streams** tab is hidden.
* With the Streams privilege alone, you see the Streams list without tabs.

Refer to [Privileges and API keys](security.md#streams-security-view-edit).

## Learn more [streams-learn-more]

These pages cover ingesting, processing, and routing data before it reaches {{es}}, with sources, pipelines, routers, and destinations on the Streams Map:

* [Get started](get-started/index.md): Learn the model with [How Streams works](get-started/how-streams-work.md), then [build your first stream](get-started/build-your-first-stream.md).
* [Streams Map](streams-map.md): Read and edit the Map, and move around it.
* [Sources](sources.md): Create [OTLP](sources/otlp.md), [Prometheus Remote Write](sources/prometheus-remote-write.md), and [{{es}} bulk](sources/elasticsearch-bulk.md) sources, point your shippers at them, and manage them on the **Sources** tab.
* [Destinations](destinations.md): Write to [{{es}} in this project](destinations/elasticsearch.md), a [remote {{ech}} deployment or {{serverless-short}} project](destinations/remote-elasticsearch.md), or [Amazon S3](destinations/s3.md), and manage destinations on the **Destinations** tab.
* [Process data](process-data.md): Add a pipeline and configure its processors.
* [Route data](route-data.md): Send records to different destinations by condition, or copy them.
* [Monitor streams](monitor-streams.md): Read the states and statistics on the Map.
* [Privileges and API keys](security.md): Learn who can edit streams, and how sources and destinations authenticate.
* [Troubleshooting](troubleshooting.md): Resolve the most common errors.
* [Limitations](limitations.md): Check what Streams doesn't support before you send production data.
* [Glossary](glossary.md): Look up the terms used in these pages.

For managing data streams after data reaches {{es}}, refer to [Classic streams](/solutions/observability/streams/streams.md).
