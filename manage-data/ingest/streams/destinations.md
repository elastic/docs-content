---
navigation_title: Write data to destinations
description: Learn what a destination is in Streams, which types exist, how their credentials are created or supplied, and what happens to data a destination can't store.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Write data to destinations

A destination is where a stream ends: the place data is written to, together with the credentials used to write it. Every stream needs at least one, and the same record can reach several destinations when a router copies it. Where a stream ends is also where you decide what's indexed and what's kept elsewhere. One common layout keeps the complete record in an Amazon S3 bucket you control and indexes only a subset in {{es}}.

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

A destination is a connection, not an index. A Local or Remote Elasticsearch destination is one connection to one {{serverless-short}} project or {{ech}} deployment, and the records it carries can land in as many data streams and indices as its write patterns allow. An Amazon S3 destination is one connection to one bucket.

## Destination types [streams-destinations-types]

When you create a destination, the dialog first asks where its data will live. The three choices differ in where the data goes and who supplies the credentials:

| Choice | Writes to | Credentials | Use it for |
| --- | --- | --- | --- |
| [Local Elasticsearch](destinations/elasticsearch.md) | The {{serverless-short}} project you're working in | Created by Streams and scoped to the destination's write patterns | Data you search and analyze in this project |
| [Remote Elasticsearch](destinations/remote-elasticsearch.md) | Another Elastic Cloud deployment or project: {{ech}} on 9.5.0 or later, or {{serverless-short}} | An API key from the remote deployment that you supply | A copy in another region, team, or deployment, including {{ech}} |
| [External storage](destinations/s3.md) | An Amazon S3 bucket you own, as newline-delimited JSON | An AWS access key pair that you supply | An archive of every record, or of selected ones, on infrastructure you control |

After you create an External storage destination, its type shows as **Amazon S3**, and these pages call it an Amazon S3 destination.

You create a destination from **Destination** in the toolbar at the bottom of the [Streams Map](streams-map.md), or from **Add destination** on the **Destinations** tab, which opens the same dialog. You need the **Admin** role. Refer to [Privileges and API keys](security.md#streams-security-view-edit). The destination is saved as soon as you select **Create destination**, and each type's page has the procedure. Then connect a source, pipeline, or router to it and select **Save changes**. For what the node shows once data flows, refer to [Statistics on the Map](monitor-streams.md#streams-monitor-map).

## Signals and writing modes [streams-destinations-signals-modes]

A destination accepts one or more signals: logs, metrics, traces, and documents from a Managed _bulk source. A record of a signal that the destination doesn't accept is dropped there. If a source sends more signals than a destination accepts, add a [router](route-data.md) and send the other signals to a destination of their own.

An {{es}} destination also has a writing mode, which decides the data stream or index each record is written to. **Automatic** takes the target from the record itself, and **Fixed index per signal** writes every record of a signal to one data stream named from a dataset and a namespace that you enter. Refer to [Automatic writing](destinations/elasticsearch.md#streams-es-destination-auto), [Fixed writing](destinations/elasticsearch.md#streams-es-destination-fixed), and, for where each kind of record lands in each mode, [Data stream names by mode and source](destinations/elasticsearch.md#streams-es-destination-names).

## When a destination can't store data [streams-destinations-cant-store]

A destination that can't store a record, because the target index is outside the write patterns, the credential is invalid, or the remote deployment isn't reachable, drops it once its retries are exhausted. A failing destination doesn't block the stream, so the other destinations connected to the same source keep receiving data. The shipper isn't told about the drop.

On the Streams Map, only a rejected credential raises a destination's **Failures** badge. Other causes, such as a mapping conflict in {{es}}, aren't shown on the node. To find out whether data is being stored, refer to [Delivery failures](monitor-streams.md#streams-monitor-failures) and [What isn't reported](monitor-streams.md#streams-monitor-not-reported). For what Streams doesn't guarantee, refer to [Streams limitations](limitations.md#streams-limitations-data).

## Manage destinations [streams-destinations-manage]

Destinations can't be edited after you create them. To change a destination's name, type, credentials, or index settings, create a new destination, reconnect the routing rules, and delete the old one.

The **Destinations** tab in **Streams** lists every destination as a row. Use it to find a destination, check the indices it wrote to, or delete it:

* **Find a destination**: Type in the search field to filter the list, or open **Type** and select one or more destination types. Select **Refresh** to reload the list.
* **See a destination on the Map**: Select {icon}`waypoint` **Show on map** in its row. The [Streams Map](streams-map.md) opens with the search set to the destination's name, so you see the destination and everything connected to it.
* **View the indices behind a Local Elasticsearch destination**: Expand its row to list the indices and data streams the destination wrote to in the selected time range. Instead of a list, the row can say that no source is connected yet, or that the destination wrote to no indices in the time range. Indices you can't view are left out. Refer to [Privileges and API keys](security.md#streams-security-view-edit). For what the list includes and what the numbers tell you, refer to [Indices behind a destination](monitor-streams.md#streams-monitor-indices). Select an index name to open [its details](#streams-destinations-index).
* **View a Remote Elasticsearch or Amazon S3 destination**: Expand its row to see its configuration. Credentials show as **Configured**, never their value.
* **Delete a destination**: Open the **Destination actions** menu in its row and select **Delete**, then confirm **Delete destination**. The deletion is saved immediately. It removes the destination from the Map and invalidates the key Streams created for it.

  A routing rule whose only target was this destination is deleted with it, condition included, and the confirmation doesn't list those rules. If one of them was the rule with no condition, data that matches none of the remaining rules is dropped from then on, so check the router's rules before and after deleting a destination they pointed to. Refer to [Edit a router](route-data.md#streams-route-edit).

Each row of the **Destinations** table has these columns:

| Column | What it shows |
| --- | --- |
| **Name** | The name you gave the destination, with a badge for each signal it accepts: **Logs**, **Metrics**, **Traces**, or **Documents**. |
| **Type** | **Local Elasticsearch**, **Remote Elasticsearch**, or **Amazon S3**. |
| **Indices** | For a Local Elasticsearch destination, the number of indices and data streams it wrote to in the selected time range. Other types show `-`. |

The expanded row of a Local Elasticsearch destination lists the indices it wrote to with these columns:

| Column | What it shows |
| --- | --- |
| **Index name** | The data stream or index. Select it to open its details. |
| **Docs written** | The documents this destination wrote to it in the selected time range, not counting those that went to its failure store. Documents that other writers of the index wrote aren't counted. |
| **Ingestion** | The documents this destination wrote to it per second, averaged over the selected time range. |
| **Storage** | The size it takes on disk. |
| **Health** | The index health reported by {{es}}: **Green**, **Yellow**, or **Red**. |
| **Data Quality** | **Good**, **Degraded**, or **Poor**, based on the share of degraded and failed documents. Refer to [Manage data quality](/solutions/observability/streams/manage-data-quality.md). |
| **Failure store** | **On** or **Off**. The failure store is where {{es}} keeps records that failed to index instead of dropping them. Refer to [Failure stores](../../data-store/data-streams/failure-store.md). |
| **Retention** | The data retention period, or **Indefinite** when none is set. |

Storage, health, data quality, failure store, and retention are available for data streams only. An index you named in the Documents field in Fixed mode that isn't a data stream shows no value for them.

### Open a destination from the Map [streams-destinations-open]

Selecting a destination on the [Streams Map](streams-map.md) opens a panel with the same information as the expanded row on the Destinations tab, plus the destination's delivery figures:

* **Remote Elasticsearch or Amazon S3**: The destination's configuration, and a **Delivery** section that charts delivered and failed records for the time range you pick. Refer to [Delivery failures](monitor-streams.md#streams-monitor-failures).
* **Local Elasticsearch**: The same **Delivery** section, which starts with **Docs written** and **Peak delivery rate** for the time range you pick, and under it the list of indices and data streams the destination wrote to in that range. The time range applies to the whole page, so the index counts on the Map change with it. You can search the list, filter it by **Data quality**, and select an index name to open the [index view](#streams-destinations-index) in the same panel.

**Delete destination** at the bottom of the panel deletes the destination after you confirm.

### View the details of an index [streams-destinations-index]

To open the details of a data stream or index listed for a Local Elasticsearch destination, select its name on the **Destinations** tab or in the destination's panel on the Streams Map. The details are read-only and have two tabs:

* **Overview**: A documents chart for the time range you pick, with the totals and the peak ingest rate, and the dataset quality figures: the share of degraded and failed documents, the number of ignored fields, and the top failure reasons.
* **Retention**: The retention period or the ILM policy that manages the data stream, its size and document count, its data lifecycle phases, and its daily and monthly ingestion averages. This tab is available for data streams only.

The header shows the index's data quality and its retention period as badges. To change retention, mappings, or the ingest pipeline, select **Manage in Stack Management**. To look at the documents, select **View in Discover**.

## Related pages [streams-destinations-related]

* [Streams Map](streams-map.md): Connect sources, pipelines, and routers to destinations, and save the result.
* [Route data](route-data.md): Send different records to different destinations, or copy a record to more than one.
* [Privileges and API keys](security.md#streams-security-destinations): Learn how destination credentials are created or stored and which role can create destinations.
* [Streams limitations](limitations.md#streams-limitations-destinations): Check what destinations don't support.
