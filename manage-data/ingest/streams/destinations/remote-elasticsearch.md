---
navigation_title: Remote Elasticsearch
description: Write data from a stream to another Elastic Cloud deployment or Serverless project, using an endpoint and API key that you supply. Streams checks both when you save.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Write to Elasticsearch in another project or deployment

A Remote Elasticsearch destination writes data from a stream to an {{ech}} deployment or {{serverless-short}} project other than the one you're working in. Use it to keep a copy of data in another region or another team's deployment, to send data from a {{serverless-short}} project to an {{ech}} deployment, or to move a stream between projects without touching the shippers. It accepts logs, metrics, traces, and documents from a Managed _bulk source. Unlike a [Local Elasticsearch destination](elasticsearch.md), you supply the credentials, and Streams uses them as they are.

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

## Before you begin [streams-remote-es-prereqs]

To create a Remote Elasticsearch destination, you need:

* The **Admin** role. Refer to [Privileges and API keys](../security.md#streams-security-view-edit).
* A remote deployment that Streams can write to:
  * An Elastic Cloud deployment: either an {{ech}} deployment running 9.5.0 or later, or a {{serverless-short}} project. Self-managed clusters aren't supported.
  * Reachable at its public `https://` endpoint, whose host ends in `.elastic.cloud`, `.elastic-cloud.com`, or `.cloud.es.io`. Copy it from the Elastic Cloud console. Deployments behind traffic filters or private link aren't reachable from Streams.
* An API key created on the remote deployment, in its encoded form, with the `create_doc` and `auto_configure` index privileges on the data streams you intend to write to, as for a [Local Elasticsearch destination](elasticsearch.md#streams-es-destination-api-key). In Fixed mode, a metrics data stream needs both its `.otel-` and its `.prometheus-` name.

## What Streams checks when you save [streams-remote-es-check]

Before the destination is saved, Streams checks the endpoint and the key, so that a typo or an unsupported cluster doesn't silently drop data later:

* The endpoint must be an `https://` URL without credentials, a query, or a fragment, on a host ending in `.elastic.cloud`, `.elastic-cloud.com`, or `.cloud.es.io`. Anything else, including a self-managed cluster or a lookalike host, is rejected before a request goes out.
* Streams sends an empty Prometheus remote write request to the endpoint with your key. Nothing is indexed.
* A cluster without a Prometheus remote write endpoint is rejected. That's how a deployment older than 9.5.0 is detected.
* A key that's invalid, expired, or not allowed to write is rejected, with the HTTP status and what to check.
* A cluster that can't be reached, times out, redirects, or answers with a server error, `408`, or `429` doesn't block the save. The destination is created with a warning that the cluster couldn't be verified, and records are dropped until it's reachable and the key can write, so check both.

The check runs only when you create the destination. A key that expires or a deployment that's deleted later shows up as delivery failures on the Map. For the dialog's messages, refer to [Troubleshooting](../troubleshooting.md#streams-troubleshoot-remote). For the failures, refer to [Delivery failures](../monitor-streams.md#streams-monitor-failures).

## Create the destination [streams-remote-es-create]

You create the destination on the Streams Map, and it exists as soon as you save the dialog:

1. Find **Streams** in the navigation menu or use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md), then select the **Map** tab.
1. Select **Destination** in the toolbar at the bottom of the Map.
1. Under **Where will this destination's data live?**, select **Remote Elasticsearch**.
1. Under **Connect your remote cluster**, enter the remote deployment's **Endpoint**, for example `https://my-cluster.es.us-central1.gcp.elastic.cloud:443`, and paste the encoded **API key**.
1. Under **How should its documents be written?**, select **Automatic** or **Fixed index per signal** and complete the fields for that mode, exactly as for a Local Elasticsearch destination. Refer to [Automatic writing](elasticsearch.md#streams-es-destination-auto) and [Fixed writing](elasticsearch.md#streams-es-destination-fixed).
1. Under **Destination details**, enter a **Name** and, optionally, a **Description**. The name can't be changed later and must be unique among the destinations that accept the same signals.
1. Select **Create destination**.

The destination appears on the Map. Connect a source, pipeline, or router to it and select **Save changes**. For what the node shows once data flows, refer to [Statistics on the Map](../monitor-streams.md#streams-monitor-map).

Streams stores the key encrypted and never shows it again. Destinations can't be edited, so to rotate the key, create a new destination with the new key, reconnect the routing rules to it, and delete the old one. Refer to [Manage destinations](../destinations.md#streams-destinations-manage) and [Privileges and API keys](../security.md#streams-security-remote-s3).

## How it differs from a Local Elasticsearch destination [streams-remote-es-differences]

Because the credentials and the cluster are yours rather than the project's, a few things work differently:

* **No write patterns.** Streams can't narrow a key you supply, so what the destination may write to is whatever the remote key allows. Scope the key on the remote deployment instead.
* **No index list.** The **Destinations** tab doesn't list the remote data streams or open their details. Manage and inspect them on the remote deployment. The node's rate and write duration, and the **Delivery** section in its panel, are the only view of the destination from this project.

## Related pages [streams-remote-es-related]

* [Destinations](../destinations.md): Compare the destination types, manage destinations, and learn what happens to data a destination can't store.
* [Local Elasticsearch destination](elasticsearch.md): Write to the project you're in with credentials that Streams creates and scopes for you.
* [Amazon S3 destination](s3.md): Write newline-delimited JSON to a bucket you own instead of indexing it.
* [Privileges and API keys](../security.md#streams-security-remote-s3): Learn how Streams stores the credentials you supply and which role can create destinations.
* [Streams limitations](../limitations.md#streams-limitations-destinations): Check which remote deployments and signals aren't supported.
