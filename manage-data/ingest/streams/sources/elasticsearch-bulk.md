---
navigation_title: Managed _bulk
description: Create a Managed _bulk source in Streams and send JSON documents to it with the Elasticsearch bulk API, then process and route them before they're indexed.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Ingest documents with a Managed _bulk source

A **Managed _bulk** source accepts JSON documents sent with the {{es}} bulk API. Point a script or application that already builds bulk requests at it, with the source's API key, to process and route the documents before they're indexed. The source supports only part of the bulk API, and Logstash, Beats, and standalone {{agent}} can't connect to it. Refer to [What the source accepts](#streams-bulk-source-accepts).

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

A Managed _bulk source is different from your project's shared [Managed {{es}} _bulk endpoint](/reference/managed-inputs/elasticsearch-bulk.md), which writes straight to {{es}}. The source has its own URL and API keys, and its data goes through whatever you connect to it on the Streams Map.

## Before you begin [streams-bulk-source-prereqs]

To create a Managed _bulk source and send data to it, you need:

* The **Admin** role. Refer to [Privileges and API keys](../security.md#streams-security-view-edit).
* A sender that can send `POST` requests in the bulk format with an `Authorization` header, such as `curl`, a script, or an application you control.

## Create the source [streams-bulk-source-create]

You create the source on the Streams Map:

1. Find **Streams** in the navigation menu or use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md), then select the **Map** tab.
1. Select **Source** in the toolbar at the bottom of the Map.
1. For **Source type**, select **Managed _bulk**, and enter a **Source name**. There's no signal to choose, because the source carries documents only.
1. Select **Continue**, then copy the **Bulk endpoint** and **Bulk endpoint with a target index** URLs and the **API key**. The key isn't shown again.
1. Select **Done**, connect the source to a destination on the Map, and select **Save changes**. Records sent before then are dropped.

The source has two endpoints on your project's ingest hostname, and both carry the source ID in the path:

```text
https://<project>.ingest.<region>.<provider>.elastic.cloud/inputs/elasticsearch/<source-id>/_bulk
https://<project>.ingest.<region>.<provider>.elastic.cloud/inputs/elasticsearch/<source-id>/<target>/_bulk
```

The first takes the index from each action's `_index`. The second also accepts actions without `_index` and sends them to the `<target>` named in the path. Copy the URLs from the source rather than constructing them.

## Send data to the source [streams-bulk-source-send]

Send a `POST` request in the bulk format, with the key in the `Authorization` header. The source accepts only `create` actions, and each document's `_index`, or the target in the path, must start with `logs-`, `metrics-`, or `traces-`.

In the example, `<BULK_ENDPOINT>` is the bulk endpoint URL shown in the source and `<ELASTIC_API_KEY>` is its key. The **cURL** tab under **Send data using** in the source has the same request with both filled in. This request creates one document in `logs-myapp-default`:

```bash
curl -X POST "<BULK_ENDPOINT>" \
  -H "Authorization: ApiKey <ELASTIC_API_KEY>" \
  -H "Content-Type: application/x-ndjson" \
  --data-binary @- <<EOF
{"create":{"_index":"logs-myapp-default"}}
{"@timestamp":"$(date -u +%Y-%m-%dT%H:%M:%SZ)","message":"hello from _bulk"}
EOF
```

A `201` status on an item means the source queued the document, not that {{es}} indexed it. Indexing happens after the document has passed through the stream, and errors at that stage, such as mapping conflicts, aren't returned to the sender. To confirm that documents arrive, check the destination's indices on the **Destinations** tab or in **Discover**. Refer to [Monitor streams](../monitor-streams.md).

## What the source accepts [streams-bulk-source-accepts]

The source supports only part of the bulk API:

* **Actions**: only `create`. A request that uses `index`, `update`, or `delete` is rejected with `400 Bad Request` as a whole.
* **Index names**: a document whose `_index`, or the `<target>` in the path, doesn't start with `logs-`, `metrics-`, or `traces-` gets a `403` status in its response item. The rest of the request is accepted and the response is `200 OK`, so check `errors` and the status of each item.
* **Shippers**: the source takes `POST` bulk requests only and has no `GET` routes, so Logstash, which checks the server with a `GET` request before sending, can't connect, and Beats and standalone {{agent}}, which check the server the same way, are expected to fail too. Fleet-managed {{agent}} can't be pointed at a source either. Those shippers can keep using the shared Managed {{es}} _bulk endpoint.
* **Responses**: the response echoes the `_index` you requested, even when a destination in Fixed mode writes the document somewhere else.

## Documents in pipelines and destinations [streams-bulk-source-documents]

A Managed _bulk source carries one signal, **Documents**, which is a signal of its own next to logs, metrics, and traces. A document travels through Streams as the JSON you sent, and a destination stores it as a document rather than as an OpenTelemetry record.

Processors, routing rules, and destinations list documents among the signals they apply to. In a processor, address a field of the document with the **Document** location and the field's key. Refer to [Fields and conditions](../fields-and-conditions.md#streams-fields-records).

A [Local Elasticsearch destination](../destinations/elasticsearch.md#streams-es-destination-names) or [Remote Elasticsearch destination](../destinations/remote-elasticsearch.md) writes each document to the `_index` of its bulk action in Automatic mode, or to the one index you name for documents in Fixed index per signal mode. An [Amazon S3 destination](../destinations/s3.md) writes documents to the bucket as newline-delimited JSON, like the other signals.

## Related pages [streams-bulk-source-related]

* [Sources](../sources.md): Compare the source types and manage sources and their API keys.
* [Ingest data with the Managed {{es}} _bulk endpoint](/reference/managed-inputs/elasticsearch-bulk.md): Learn about the project's shared bulk endpoint, which Logstash, Beats, and standalone {{agent}} can use.
* [Troubleshoot Streams](../troubleshooting.md): Find out what a `401` or `403` response from a source endpoint means.
