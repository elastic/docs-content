---
navigation_title: Troubleshooting
description: Fix common Streams problems, such as 404, 401, and 403 errors at a source endpoint, data that doesn't appear in Discover, and destinations that stop receiving it.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Troubleshoot streams

This page collects the problems that come up most often while you build a stream, with the symptoms you see and the steps that resolve them. Most problems at a source come down to the URL path or the API key. Most problems after that come down to an unsaved change on the Streams Map or a destination that can't store what it's given. If an entry here doesn't resolve the problem, contact your Elastic account team with the time it happened and the project ID.

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

To understand what the Streams Map does and doesn't tell you, refer to [Monitor streams](monitor-streams.md). For what Streams doesn't support yet, refer to [Streams limitations](limitations.md).

## The source returns 404 [streams-troubleshoot-404]

**Symptoms**

* The source endpoint returns `404 page not found` to every request.
* The shipper logs `404` for every request to the source endpoint.

**Cause**

The URL path doesn't match a source. A wrong source ID, a missing or doubled signal segment, or a wrong prefix all return `404`.

**Resolution**

1. Copy the URL from the source's details on the **Sources** tab rather than constructing it. The path carries the source ID, not the display name, and the signal, for example `/inputs/otlp/<source-id>/v1/logs`. Refer to [Endpoints and API keys](sources.md#streams-sources-endpoints-keys).
1. For an OpenTelemetry Collector, check that the `otlphttp` exporter's `endpoint` doesn't already include `/v1/logs`. The exporter appends the signal path itself. Use `logs_endpoint`, `metrics_endpoint`, and `traces_endpoint` if you need the full URL per signal.

## The source returns 401 [streams-troubleshoot-401]

**Symptoms**

* The source endpoint returns `401 missing header "Authorization"`.
* The source endpoint returns `401 Unauthenticated`.

**Cause**

The `Authorization` header isn't reaching the endpoint, or the API key it carries no longer exists.

**Resolution**

1. For `missing header "Authorization"`, send the header as `Authorization: ApiKey <ELASTIC_API_KEY>`, with the key exactly as copied from the source. In a collector, put it in the `otlphttp` exporter's `headers`. In a Prometheus server, set `authorization` with `type: ApiKey` in the `remote_write` block, not `basic_auth` or `bearer_token`. If the key comes from an environment variable, check that the variable is set in the shipper's environment, not only in your shell.
1. For `Unauthenticated`, generate a new key. The key was deleted from the source, or the source itself was deleted and recreated with the same name. Open the source on the **Sources** tab, select **Generate key**, and update the shipper. For what a source key can do, refer to [Privileges and API keys](security.md#streams-security-source-keys).

## The source returns 403 [streams-troubleshoot-403]

**Symptoms**

* The source endpoint returns `403 PermissionDenied` to the whole request.
* A Managed _bulk source accepts the request, but individual documents in the response have a `403` status with a `security_exception` error.

**Cause**

The API key is valid but doesn't grant what the request asks for. A source key grants write access to its own source only, and a Managed _bulk source accepts only documents whose index name starts with `logs-`, `metrics-`, or `traces-`.

**Resolution**

1. For `PermissionDenied`, use the key from the source you're sending to, and check that the source ID in the path is that source's. A key copied from one source can't send to another.
1. For per-document `403` errors from a Managed _bulk source, change the `_index` in the action, or the target in the path, to a name that starts with `logs-`, `metrics-`, or `traces-`. Refer to [What the source accepts](sources/elasticsearch-bulk.md#streams-bulk-source-accepts).

## OTLP over gRPC doesn't connect [streams-troubleshoot-grpc]

**Symptoms**

* A collector with an `otlp` exporter, or an SDK with `OTEL_EXPORTER_OTLP_PROTOCOL=grpc`, can't connect to the source endpoint, or the endpoint returns `404`.

**Cause**

A source is identified by its URL path, which gRPC requests don't carry. Sources accept OTLP over HTTP only.

**Resolution**

1. In a collector, use the `otlphttp` exporter instead of `otlp`.
1. In an SDK, set `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`.

## Requests succeed but nothing appears in Discover [streams-troubleshoot-no-data]

**Symptoms**

* The source endpoint returns `200`, and the shipper reports success.
* On the Streams Map, the source node shows **Live** but the destination node shows **Data not flowing in**, or the destination shows a rate while Discover stays empty.
* Discover shows nothing in the expected data stream.

**Resolution**

If the destination already shows a rate, start at step 6.

1. Wait a minute and refresh. Statistics on the Streams Map refresh every 30 seconds, and Discover shows records once they're indexed.
1. On the Streams Map, check that the source is connected to a destination and that you selected **Save changes**. A connection you drew but didn't save doesn't exist. Records that arrived while the source wasn't connected were dropped, so send again once it is.
1. Check that the source accepts the signal you're sending. A source takes only the signals selected when it was created, and its details on the **Sources** tab list them.
1. Check that the destination accepts that signal. In **Fixed index per signal** mode, a signal left blank isn't written. In **Automatic** mode, data outside the destination's write patterns is dropped, and the destination shows a Failures badge with Authorization failures. Refer to [A destination shows a Failures badge](#streams-troubleshoot-destination-failures).
1. Check the processors and the router on the path. A Filter processor drops matching records before any destination, a record that matches no routing rule is dropped, and neither is counted on the Map. Temporarily remove the Filter, select **Save and apply**, and see whether data appears. Select the router to read the rules' conditions and their order. Refer to [How routing rules work](route-data.md#streams-route-rules).
1. If the destination shows a rate, the records reach it and the destination rejects them. For a Local Elasticsearch destination, expand it on the **Destinations** tab to see each index and its **Health**: a **Red** data stream rejects writes, and if the failure store is **On**, open the index and read the **Top failure reasons**. For a Remote Elasticsearch or Amazon S3 destination, check for the data on the remote side, and open the destination's **Delivery** panel for failures the badge doesn't flag, such as a bucket that doesn't exist. Refer to [Indices behind a destination](monitor-streams.md#streams-monitor-indices).
1. In **Discover**, widen the time range and query the broad pattern for the signal, for example `FROM logs-*`. In **Automatic** mode, a record with `data_stream.dataset` set lands in that dataset's data stream, whose name has `.otel` after the dataset, not in the default one. Refer to [Data stream names by mode and source](destinations/elasticsearch.md#streams-es-destination-names).

## A destination says no sources are connected [streams-troubleshoot-no-sources]

**Symptoms**

* The destination's expanded row on the **Destinations** tab says **No sources are connected to this destination yet. Connect one on the Map to start sending data.** Its panel on the Streams Map says the same in fewer words. Only a Local Elasticsearch destination shows the message.
* On the Streams Map, the line under the destination's name reads **No source**, and the node shows **Data not flowing in**.

**Cause**

No source leads to the destination. Either nothing is connected to it, or you drew the connection on the Map but didn't select **Save changes**. The panel opened from the Map counts the connection as soon as you draw it, but the Destinations tab and the statistics count it only once it's saved.

**Resolution**

1. On the Streams Map, drag from the handle of a source, pipeline, or routing rule to the destination's handle.
1. Select **Save changes**. The node shows a rate once records arrive.

## A destination shows a Failures badge [streams-troubleshoot-destination-failures]

**Symptoms**

* A destination node on the Streams Map shows a red **Failures** badge.
* Hovering over the badge shows **Authentication** or **Authorization** with a percentage and a rate.
* The destination's **Delivery** panel lists an **Error type** such as `security_exception`, or for Amazon S3 a code such as `InvalidAccessKeyId` or `AccessDenied`.

**Cause**

The destination refuses the records because of its credential. An Authentication failure means the credential isn't recognized, for example an invalidated API key or a wrong AWS secret. An Authorization failure means it's recognized but not allowed to write where the records are headed. Refer to [Delivery failures](monitor-streams.md#streams-monitor-failures).

**Resolution**

1. Open the destination's panel and read the **Index name** and **Error type** of the failures, or the S3 error code, to see what the records were headed for.
1. For Authorization failures on a Local Elasticsearch destination in **Automatic** mode, check the index names against the destination's write patterns. A record whose `data_stream.dataset` or `data_stream.namespace` puts it outside the patterns is rejected. Change the attributes with a processor, or create a destination whose patterns cover them.
1. For any other failure, the credential has to change, and destinations can't be edited. Create a new destination with a credential that has the needed privileges, such as `create_doc` and `auto_configure` on the target data streams or `s3:PutObject` on the bucket, reconnect the routing rules or the source to it, select **Save changes**, and delete the old destination. Refer to [Manage destinations](destinations.md#streams-destinations-manage).

Records that failed are dropped once the destination's retries are exhausted and aren't recovered. Refer to [When a destination can't store data](destinations.md#streams-destinations-cant-store).

## A destination shows Data not flowing in after working [streams-troubleshoot-destination-stopped]

**Symptoms**

* A destination node on the Streams Map that showed a rate shows **Data not flowing in**.
* The source endpoints upstream still return `200`, and the shippers report success.

**Cause**

Nothing has reached the destination for 15 minutes, so the problem is on the path before it, not in {{es}}. The source node upstream tells you where. If it's waiting for data too, the shippers stopped sending or their requests are refused. If it's live, the records are lost between the source and the destination. A destination that refuses records because of its credential shows a Failures badge instead. Refer to [Statistics on the Map](monitor-streams.md#streams-monitor-map).

**Resolution**

1. On the Streams Map, check that the source is still connected to the destination. A save or an **Undo** can remove a connection.
1. Check the processors and the router on the path for a recent change, as in step 5 of [Requests succeed but nothing appears in Discover](#streams-troubleshoot-no-data). A Filter that was added or changed can drop every record, and a rule whose condition or order changed can send records to another destination, or to none.
1. Check that the shippers still send to the source this destination is connected to, and not to another source or endpoint.

If the destination shows a rate but the data isn't in Discover, the records reach it and the destination rejects them. Refer to step 6 of [Requests succeed but nothing appears in Discover](#streams-troubleshoot-no-data).

## Creating a Remote Elasticsearch destination fails or warns [streams-troubleshoot-remote]

**Symptoms**

* The dialog says **Enter a valid https:// URL without credentials, a query, or a fragment.**
* The dialog says **Remote Elasticsearch destinations must use an https:// Elastic Cloud endpoint on .elastic.cloud, .elastic-cloud.com or .cloud.es.io. Copy the endpoint from your Elastic Cloud console.**
* The dialog says **<host> does not support Prometheus remote write. The remote cluster must run Elasticsearch 9.5.0 or later.**
* The dialog says **<host> rejected the API key (HTTP 401). Check that the key is valid and has not expired.**
* The dialog says **The API key is not allowed to write to <host> (HTTP 403).**
* The dialog says **<host> refused the request (HTTP 403). Check the deployment's traffic filters and the API key's privileges.**
* The destination is created, but a **Could not verify the remote cluster** warning appears.

**Cause**

When you save a Remote Elasticsearch destination, Streams checks the endpoint and sends an empty Prometheus Remote Write request to the remote deployment with your key, and each message names what failed. The warning means the deployment didn't answer in time or couldn't be reached, so the key wasn't verified. Refer to [What Streams checks when you save](destinations/remote-elasticsearch.md#streams-remote-es-check).

**Resolution**

1. For the URL and Elastic Cloud endpoint messages, copy the {{es}} endpoint from the {{ecloud}} console. Self-managed clusters and other domains aren't accepted.
1. For the Prometheus remote write message, upgrade the remote deployment to 9.5.0 or later, or use a {{serverless-short}} project.
1. For `401`, create a new API key on the remote deployment and paste its **Encoded** value.
1. For **The API key is not allowed to write**, grant the key `create_doc` and `auto_configure` on the data streams the destination writes to, including the `metrics-*.prometheus-*` names.
1. For **refused the request**, the deployment has a traffic filter, which blocks the requests because they come from Elastic-managed infrastructure, not from your network. Remove the traffic filter or use a deployment without one.
1. For **Could not verify the remote cluster**, check that the deployment is running and reachable, then connect a source and select **Save changes**. If the key is the problem, the destination shows a Failures badge once data flows; refer to [A destination shows a Failures badge](#streams-troubleshoot-destination-failures). If data doesn't arrive and there's no badge, delete the destination and create it again.

## Save changes fails with a message about a fallback route [streams-troubleshoot-fallback-route]

**Symptoms**

* After you add a rule to a router, **Save changes** fails with a message that **the fallback route (without 'when') must be the last route**, or that **only one fallback route (without 'when') is allowed**.
* In the **Edit routing** panel, the **Default** rule is marked as rejected, although you didn't change it.

**Cause**

A copy rule without a condition sits above the **Default** rule. The panel accepts it, labeled **No condition, copies all data**, but only the last rule can lack a condition. Refer to [How routing rules work](route-data.md#streams-route-rules).

**Resolution**

1. Open the router and select the copy rule's {icon}`pencil` pencil icon.
1. Enter a condition that selects the records to copy, select **Apply** on the form, then **Apply** at the bottom of the panel.
1. Select **Save changes**.

## A destination's indices or stats can't be loaded, or a key can't be created [streams-troubleshoot-privileges]

**Symptoms**

* A destination's details say **You don't have permission to view this destination's indices**, **Could not load delivery failures**, or **Could not load stats.**
* **Generate key** is disabled with the hint **Your account can't create API keys. Ask an admin for the manage_own_api_key privilege.**, or the destination dialog says **Could not create an API key for this destination**.

**Cause**

Your account has the **Streams V2** privilege but not the {{es}} privileges behind it. The {{kib}} privilege decides what you can do on the Map. Your {{es}} privileges decide what you can read about a destination and what the API keys Streams creates on your behalf can do.

**Resolution**

1. Use the **Admin** role, or ask an administrator to add the privileges listed under [Build a custom role](security.md#streams-security-custom-role) to yours.

## The processor list is empty or can't be edited [streams-troubleshoot-processor-list]

**Symptoms**

* The **Processing** panel shows **Unable to load the available processors**.
* The **Processing** panel shows **The list of available processors may be out of date**.
* The **Processing** panel shows **This version of {{kib}} cannot edit this processing** and a **Read only** badge.

**Resolution**

1. For **Unable to load the available processors** or **The list of available processors may be out of date**, select **Try again**. If it persists for more than a few minutes, contact your Elastic account team.
1. For **This version of {{kib}} cannot edit this processing**, wait for the {{kib}} update, which happens automatically on {{serverless-short}}. You can still view the processors in the meantime.

## Related pages [streams-troubleshoot-related]

* [Monitor streams](monitor-streams.md): Learn what the states and statistics on the Streams Map mean, and what Streams doesn't report yet.
* [Streams Map](streams-map.md): Learn how to read the Map, connect nodes, and save your changes.
* [Build your first stream](get-started/build-your-first-stream.md): Follow the tutorial that most of these problems come up in.
* [OTLP source](sources/otlp.md), [Prometheus Remote Write source](sources/prometheus-remote-write.md), and [Managed _bulk source](sources/elasticsearch-bulk.md): Find the endpoint URLs, the API key, and the sender configuration for each source type.
* [Process data before it reaches Elasticsearch](process-data.md): Learn how pipelines run and how to add and manage processors.
* [Streams limitations](limitations.md): Check what Streams doesn't support yet before you treat it as a problem.
