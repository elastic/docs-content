---
navigation_title: Privileges and API keys
description: Learn which roles can view and edit the Streams Map and create sources and destinations, and how source API keys and destination credentials are stored.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Privileges and API keys in Streams

Streams separates three kinds of access:

* A {{kib}} privilege decides who can view and change the Streams Map.
* A source API key decides which shippers can write to a source.
* A destination's credentials decide what it's allowed to write.

This page explains each one and what you need to do about it. Nothing here changes how your existing shippers authenticate to {{es}} or to the project's existing managed endpoints.

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

## Who can view and edit streams [streams-security-view-edit]

Access to the Streams Map, the Sources tab, and the Destinations tab is controlled by a dedicated {{kib}} feature privilege, shown as **Streams V2** under **Management** when you edit a custom role. It's separate from the **Streams** privilege that governs classic streams, so a role that has **Streams: All** today doesn't get access to the Map automatically. The privilege is listed only on projects where the preview is enabled.

The **Admin** predefined role has the **All** privilege and the {{es}} privileges that creating sources and Local Elasticsearch destinations needs, so use it to build and change streams. The **Viewer** predefined role has the **Read** privilege.

| Privilege | What it allows |
| --- | --- |
| **Read** | Open the Map and the Sources and Destinations tabs and see every source, pipeline, router, and destination. The Map and the tabs show a read-only callout, and the toolbar, the save bar, the plus icon on connections, right-click menus, **Add source**, **Add destination**, **Generate key**, and **Delete** aren't offered. **Show on map** in the tables still works. |
| **All** | Everything in **Read**, plus saving changes to the Map, creating and deleting sources and destinations, and generating, listing, and deleting source API keys. |

The privilege is granted per {{kib}} space, but a project has one Streams configuration shared by all spaces. A role that grants **All** in any space can change the project's streams.

Treat **All** as an administrative privilege. Anyone who can connect a source to a destination can direct that source's data anywhere the destination is allowed to write.

Which tab Streams opens on depends on your privileges:

* With the Streams privilege as well as the Streams V2 privilege, Streams opens on **Classic Streams**, and a callout offers **Try the new experience** to open the Map.
* With the Streams V2 privilege alone, Streams opens on the Map and the Classic Streams tab is hidden.
* With the Streams privilege alone, you see the Streams list without tabs.

What you see about a destination's indices depends on your {{es}} privileges. The statistics and the list of indices are read from the collector's metrics in `metrics-streams.otel-default`. Without `read` on it, the destination panel reports that it can't show the indices or load the delivery failures, and the nodes on the Map report that their stats couldn't be loaded. With that privilege but none on the indices themselves, the list is empty, because indices you can't view are left out.

### Build a custom role [streams-security-custom-role]

Creating a source or a Local Elasticsearch destination also needs {{es}} privileges on your user account, because Streams creates their API keys on your behalf, and a key can't hold a privilege its creator lacks. To let a custom role edit streams without the **Admin** role, give it **Streams V2: All** and:

* The `manage_own_api_key` cluster privilege. Without it, **Generate key** is disabled with a hint that names the missing privilege, and creating a Local Elasticsearch destination fails with a message that the API key couldn't be created.
* The `create_doc` and `auto_configure` index privileges on the data streams the destinations write to, such as `logs-*`, `metrics-*`, and `traces-*`, so the keys Streams creates for them can be granted those privileges. To see the indices behind a destination, add `read`, `view_index_metadata`, `monitor`, and `read_failure_store` on the same patterns. `metrics-*` also covers the collector's metrics.
* The `write` privilege of the `streams` application on `source:*`, which source API keys are created with.

If the user lacks one of these, the key can't be created, and Streams names the missing privilege in the dialog.

## Source API keys [streams-security-source-keys]

Each source has its own API keys. A source key is an {{es}} API key that grants permission to write to that source. It can't write to any other source, and it has no index privileges, so a shipper that holds it can't read or write {{es}} directly.

* A key is shown once, when you create the source or generate another key, and a source can have several valid keys at once, so you can switch shippers over before you delete the old one. Refer to [Manage sources](sources.md#streams-sources-manage).
* A key keeps working if the user who generated it changes role or leaves, so delete keys as part of offboarding. Any user with the **All** privilege can delete any source key.
* All shippers writing to the same source share everything downstream of it. There's no per-shipper isolation inside a source. If two sets of data must be kept apart, give them separate sources and separate destinations.

For the request shapes and shipper configuration, refer to [Endpoints and API keys](sources.md#streams-sources-endpoints-keys). If a shipper gets `401` or `403` from a source endpoint, refer to [Troubleshooting](troubleshooting.md#streams-troubleshoot-401).

## Destination credentials [streams-security-destinations]

A destination holds the credentials used to write to it. How they're created depends on the [destination type](destinations.md#streams-destinations-types). To change a credential, create a new destination, because [destinations can't be edited](destinations.md#streams-destinations-manage). If a credential is rejected after the destination is created, the records are dropped once its retries are exhausted, the shipper isn't told, and the destination shows a Failures badge on the Map. Refer to [Delivery failures](monitor-streams.md#streams-monitor-failures).

### Local Elasticsearch [streams-security-local]

When you create a Local Elasticsearch destination, Streams creates an {{es}} API key for it on your behalf. The key grants only `create_doc` and `auto_configure` on the destination's write patterns, which bound what it can write to without routing data, so a record headed for an index outside them is dropped. Refer to [Write patterns](destinations/elasticsearch.md#streams-es-destination-write-patterns). You never see or manage this key. Streams stores it encrypted, and the configuration refers to it by name only.

### Remote Elasticsearch and Amazon S3 [streams-security-remote-s3]

For a [Remote Elasticsearch](destinations/remote-elasticsearch.md) destination, you supply an API key for the remote deployment. For an [Amazon S3](destinations/s3.md) destination, you supply an AWS access key ID and secret access key with write access to the bucket. In both cases, Streams encrypts what you enter when you save it. The credential is never shown again, and the running configuration refers to it by name only.

Streams can't narrow a credential you supply, so create it with the least privilege the destination needs. For what each needs, refer to [Remote Elasticsearch destination](destinations/remote-elasticsearch.md#streams-remote-es-prereqs) and [Amazon S3 destination](destinations/s3.md#streams-s3-destination-prereqs).

## Revoke a credential [streams-security-failures]

You can take a source key or a destination's credential out of service at any time. Deleting a source key, a source, or a Local Elasticsearch destination invalidates the {{es}} API key behind it, whoever created it. For a Remote Elasticsearch or Amazon S3 destination, invalidate the credential where you created it, then delete the destination.

## Related pages [streams-security-related]

* [Sources](sources.md): Create sources and configure your shippers with their endpoints and API keys.
* [Local Elasticsearch destination](destinations/elasticsearch.md): Choose a writing mode and write patterns for a Local Elasticsearch destination.
* [Remote Elasticsearch destination](destinations/remote-elasticsearch.md): Send data to another Elastic Cloud deployment with credentials you supply.
* [Amazon S3 destination](destinations/s3.md): Write data to an Amazon S3 bucket with an access key pair you supply.
* [Troubleshooting](troubleshooting.md#streams-troubleshoot-401): Find out what to do when a source endpoint returns `401` or `403`.
* [Streams limitations](limitations.md#streams-limitations-operations): Read the current limits on access control and operations.
