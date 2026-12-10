---
navigation_title: How Streams works
description: Learn how a stream works. Sources receive data, pipelines process it, routers decide where it goes, and destinations store it, before it reaches Elasticsearch.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# How Streams works

Data enters Streams at a source and lands in a destination. On the way, a pipeline can shape it and a router can branch it. A stream is any path from a source to a destination. You build it on the [Streams Map](../streams-map.md), where each of these is a node, pipelines and routers sit on the connections between nodes, and nothing runs until you save. The same model applies to logs, metrics, and traces, and to JSON documents sent with the {{es}} bulk API.

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

| Component | What it is | Where it runs |
| --- | --- | --- |
| [Source](../sources.md) | The endpoint your shippers send to, with its own API keys. Accepts OpenTelemetry Protocol (OTLP), Prometheus Remote Write, or {{es}} bulk requests (the Managed _bulk source type). | A unique URL for receiving data before Streams processes it |
| [Pipeline](../process-data.md) | A sequence of processors that change records or drop them. | Elastic-managed collectors |
| [Router](../route-data.md) | A list of routing rules with conditions that decide which destination a record goes to, and whether it's moved or copied. | Elastic-managed collectors |
| [Destination](../destinations.md) | Where data lands and the credentials used to write it. | Elastic-managed collectors, which write to {{es}} in your project, another Elastic Cloud deployment, or an Amazon S3 bucket you own |

Everything from the source to the destination runs before the data reaches {{es}}. That's the point of the model. You can drop, reshape, and route records before they're indexed, and you can send them somewhere other than {{es}}.

## Sources [streams-how-sources]

A source is how data enters Streams. Choose its type and which signals it accepts, and point your shippers at it. Each source has its own endpoint URLs and API keys, which allow writing to that source and nothing else. Shippers writing to the same source share everything downstream of it, so create a separate source for data that needs to be kept apart. Refer to [Ingest data through sources](../sources.md).

## Pipelines and processors [streams-how-pipelines]

A pipeline is an ordered list of processors, and each processor does one thing to every record that passes through it: add or rename fields, set a field's value, drop records that match a condition, or run statements in the OpenTelemetry Transformation Language (OTTL). Conditions are OTTL expressions over the record and its resource and scope attributes.

A Streams pipeline isn't an {{es}} ingest pipeline. Both change records, but they run in different places and on different terms:

| Aspect | Streams pipeline | {{es}} ingest pipeline |
| --- | --- | --- |
| Runs in | Elastic-managed OpenTelemetry Collectors, outside the cluster | The {{es}} cluster |
| Runs when | Before data reaches any destination | At index time, on data already headed for an index |
| Applies to | Every destination downstream of it, including Amazon S3 and remote deployments | Only the data stream it's attached to |
| Language | OpenTelemetry Transformation Language (OTTL) | Ingest processors and Painless |
| Data model | OTLP: resource, scope, and record | The {{es}} document |

The two aren't exclusive. An ingest pipeline attached to a data stream still runs when Streams hands the record to {{es}}, after any processing on the Streams Map. Processing that must run inside {{es}}, such as the parsing in integration pipelines, stays there. Refer to [Process data](../process-data.md) and [Processors](../processors/index.md).

## Routers and routing rules [streams-how-routers]

A router holds an ordered list of rules. Each rule has an optional condition and a target, the destination or pipeline it's connected to on the Map. Records are checked from top to bottom, and the first match decides where a record goes.

A rule either moves matching records to its target or copies them, so the same record continues to the next rule as well. Copying is how you store the same data in two places. A rule without a condition catches everything that hasn't matched yet, and records that match nothing are dropped. Refer to [Route data](../route-data.md).

## Destinations [streams-how-destinations]

A destination is where data lands and the credentials used to write it. A Local Elasticsearch destination writes to the project you're working in, with a key that Streams creates. A Remote Elasticsearch destination writes to another Elastic Cloud project or deployment, and an Amazon S3 destination writes newline-delimited JSON to a bucket you own. For those two, you provide the credentials. One {{es}} destination can write to many data streams. Records a destination can't store are dropped, and a failing destination doesn't stop the rest of the stream. Refer to [Write data to destinations](../destinations.md).

## What Elastic runs for you [streams-how-elastic-runs]

Elastic deploys, patches, and scales the endpoints your shippers send to, the buffer that absorbs bursts, and the OpenTelemetry Collectors that process, route, and write your data, outside the compute that serves your searches. You run only your shippers and, for a Remote Elasticsearch or Amazon S3 destination, the deployment or bucket. When you change a pipeline or a router, saving is all it takes: nothing restarts, and your shippers keep pointing at the same source.

## Where your existing data streams fit [streams-how-existing-data-streams]

An {{es}} destination writes to data streams, which you manage as classic streams after the data arrives, and the two work independently. Refer to [Streams Map and classic streams compared](../index.md#streams-map-and-classic).

Integrations, {{agent}} policies, and your project's existing managed OTLP and bulk endpoints don't appear on the Map. Refer to [Streams limitations](../limitations.md#streams-limitations-sources).

## Next steps [streams-how-next]

* [Build your first stream](build-your-first-stream.md): Create a source, connect it to an {{es}} destination, send data, and add a processor.
* [Streams limitations](../limitations.md): Check what Streams doesn't support before you send production data.
* [Streams glossary](../glossary.md): Look up source, pipeline, router, destination, and the other terms used on this page.
