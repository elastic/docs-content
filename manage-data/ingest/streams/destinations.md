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

A destination is where a stream ends. It's the place data is written to, together with the credentials used to write it. Every stream needs at least one. A record reaches a destination after it has passed through the pipelines and routers between the source and the destination, and the same record can reach several destinations when a router copies it. Where a stream ends is also where you decide what's indexed and what's kept elsewhere, for example the complete record in an Amazon S3 bucket you control and only a subset in {{es}}.

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

A destination is a connection, not an index. A Local or Remote Elasticsearch destination is one connection to one {{serverless-short}} project or {{ech}} deployment. The records it carries can land in many data streams and indices, as many as its write patterns allow. An Amazon S3 destination is one connection to one bucket. On the Streams Map, each destination is one node. On the **Destinations** tab, each destination is one row, and you expand the row to see the indices and data streams it wrote to in the selected time range.

## Destination types [streams-destinations-types]

When you create a destination, you first answer **Where will this destination's data live?** The three choices differ in where the data goes and who supplies the credentials:

| Choice | Writes to | Credentials | Use it for |
| --- | --- | --- | --- |
| [Local Elasticsearch](destinations/elasticsearch.md) | The {{serverless-short}} project you're working in | Created by Streams and scoped to the destination's write patterns | Data you search and analyze in this project |
| [Remote Elasticsearch](destinations/remote-elasticsearch.md) | Another Elastic Cloud deployment or project: {{ech}} on 9.5.0 or later, or {{serverless-short}} | An API key from the remote deployment that you supply | A copy in another region, team, or deployment, including {{ech}} |
| [External storage](destinations/s3.md) | An Amazon S3 bucket you own, as newline-delimited JSON | An AWS access key pair that you supply | The complete record, kept on infrastructure you control, while you index only a subset |

**External storage** is the name of the choice in the dialog. Once the destination exists, the **Destinations** tab shows its type as **Amazon S3**, and these pages call it an Amazon S3 destination.

Destinations can't be edited after you create them. To change a destination's name, type, credentials, or index settings, create a new destination, reconnect the routing rules, and delete the old one.

## Signals and writing modes [streams-destinations-signals-modes]

Destinations are signal-aware. The signals are logs, metrics, and traces, and documents from a Managed _bulk source, shown as **Documents**. A record of a signal that the destination doesn't accept is dropped at that destination. If a source accepts logs, metrics, and traces and the destination accepts only logs, add a [router](route-data.md) and send the metrics and traces to a destination of their own.

An {{es}} destination also has a writing mode, which the dialog asks for as **How should its documents be written?** and which decides the data stream or index each record is written to. **Automatic** takes the target from the record itself, and **Fixed index per signal** writes every record of a signal to one data stream named from a dataset and a namespace that you enter. Refer to [Local Elasticsearch destination](destinations/elasticsearch.md#streams-es-destination-auto), and for where each kind of record lands in each mode, to [Data stream names by mode and source](destinations/elasticsearch.md#streams-es-destination-names).

## Create a destination [streams-destinations-create]

You create a destination from the **Destination** button in the toolbar at the bottom of the [Streams Map](streams-map.md), or from **Add destination** on the **Destinations** tab, which opens the same dialog. You need the **Admin** role. Refer to [Privileges and API keys](security.md#streams-security-view-edit).

The dialog walks through where the data will live, the connection or storage fields of that type, how its documents are written for an {{es}} destination, and, under **Destination details**, a **Name** that can't be changed later and must be unique among the destinations that accept the same signals. Streams saves the destination when you select **Create destination**, and it appears on the Map with **No source** under its name.

Connect a source, pipeline, or router to it and select **Save changes**. The node then shows your description, if you entered one, or what the destination writes to, and **Data not flowing in** until the first records arrive, then a rate and a write duration. Refer to [Monitor streams](monitor-streams.md).

## Manage destinations [streams-destinations-manage]

The **Destinations** tab in **Streams** lists every destination as a row, with its **Name** and the signals it accepts, its **Type**, and, for a Local Elasticsearch destination, the number of **Indices** it wrote to in the selected time range. Use the tab to find a destination, check the indices it wrote to, or delete it:

* **Find a destination**: Type in the search field to filter the list, or open **Type** and select one or more destination types. Select **Refresh** to reload the list.
* **See a destination on the Map**: Select {icon}`waypoint` **Show on map** in its row. The [Streams Map](streams-map.md) opens with the search set to the destination's name, so you see the destination and everything connected to it.
* **View the indices behind a Local Elasticsearch destination**: Expand its row to list the indices and data streams the destination wrote to in the selected time range. The list comes from the collector's metrics, so it's empty until the destination has written something and the collector has reported it, and it changes with the time range. A data stream that other shippers write to appears only if this destination also wrote to it, and indices you can't view are left out. Refer to [Privileges and API keys](security.md#streams-security-view-edit). Instead of a list, the row can show one of two messages:
  * **No sources are connected to this destination yet. Connect one on the Map to start sending data.** when no source reaches the destination yet.
  * **This destination didn't write to any indices in the selected time range.** when a source is connected but the destination wrote nothing in the time range.

  Select an index name to open the index view described in [View the details of an index](#streams-destinations-index). For what the numbers tell you about a running stream, refer to [Monitor streams](monitor-streams.md#streams-monitor-indices).
* **View a Remote Elasticsearch or Amazon S3 destination**: Expand its row to see its configuration. Credentials show as **Configured**, never their value.
* **Delete a destination**: Open the **Destination actions** menu in its row and select **Delete**, then confirm **Delete destination**. The deletion is saved immediately. It removes the destination from the Map and invalidates the key Streams created for it.

  A routing rule whose only target was this destination is deleted with it, condition included, and the confirmation doesn't list those rules. If one of them was the rule with no condition, data that matches none of the remaining rules is dropped from then on, so check the router's rules before and after deleting a destination they pointed to. Refer to [Edit a router](route-data.md#streams-route-edit).
* **Add a destination**: Select **Add destination**. It opens the same dialog as **Destination** on the Map. Refer to [Create a destination](#streams-destinations-create).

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

**Storage**, **Health**, **Data Quality**, **Failure store**, and **Retention** are available for data streams only. An index you named in the **Documents** field in Fixed mode that isn't a data stream shows no value for them.

### Open a destination from the Map [streams-destinations-open]

Selecting a destination on the [Streams Map](streams-map.md) opens a panel with the same information as the expanded row on the **Destinations** tab, plus the destination's delivery figures. What's in it depends on the destination type:

* **Remote Elasticsearch or Amazon S3**: A **Configuration** panel with the destination's settings, and a **Delivery** panel with a chart of delivered and failed records for the time range you pick. When records failed with an authentication or authorization error, the panel lists **Authentication** and **Authorization** with their **Percentage** and **Rate**, and a table of causes. Refer to [Monitor streams](monitor-streams.md#streams-monitor-failures).
* **Local Elasticsearch**: The same **Delivery** panel, which starts with **Docs written** and **Peak delivery rate** for the time range you pick, and under it the list of indices and data streams the destination wrote to in that range. In the panel, you can:
  * Pick a time range. It applies to the whole page, so the index counts on the Map change with it.
  * Search the indices or filter them by **Data quality**.
  * Select an index name to open the [index view](#streams-destinations-index) in the same panel.

**Delete destination** at the bottom of the panel deletes the destination after you confirm.

### View the details of an index [streams-destinations-index]

To open the details of a data stream or index listed for a Local Elasticsearch destination, select its name on the **Destinations** tab or in the destination's panel on the Streams Map. The details are read-only and have two tabs:

* **Overview**: The **Documents** chart for the time range you pick, with **Docs total**, **Docs in time range**, and **Peak ingest rate**. Under it, **Dataset quality** shows the share of **Degraded docs** and **Failed docs**, the number of **Ignored fields**, and the **Top failure reasons**.
* **Retention**: A **Lifecycle summary** with the data retention period, or the ILM policy that manages the data stream, and a **Storage summary** with its size and document count. Under them, **Data lifecycle** shows the data phases, and the daily and monthly ingestion averages sit next to an **Ingestion over time** chart. This tab is available for data streams only.

The header shows two badges, the index's data quality, such as **Degraded quality**, and its retention period. To change retention, mappings, or the ingest pipeline, select **Manage in Stack Management**. To look at the documents, select **View in Discover**.

## When a destination can't store data [streams-destinations-cant-store]

A destination that can't store a record, because the target index is outside the write patterns, the credential is invalid, or the remote deployment isn't reachable, drops it after the retry window. A failing destination doesn't block the stream, so the other destinations connected to the same source keep receiving data. The shipper isn't told about the drop.

On the Streams Map, a destination whose credential is rejected shows a **Failures** badge, and the destination's details chart every failed record for the time range you pick. Other causes, such as a mapping conflict in {{es}}, aren't shown on the node. To find out whether data is being stored, refer to [Delivery failures](monitor-streams.md#streams-monitor-failures) and [What isn't reported](monitor-streams.md#streams-monitor-not-reported). For what Streams doesn't guarantee, refer to [Streams limitations](limitations.md#streams-limitations-data).

## Next steps [streams-destinations-next]

Pick a destination type and create it:

* [Write to Elasticsearch in your project](destinations/elasticsearch.md#streams-es-destination-create): Write to the project you're in, and choose how data streams are named and what the destination is allowed to write to.
* [Write to Elasticsearch in another project or deployment](destinations/remote-elasticsearch.md#streams-remote-es-create): Write to another Elastic Cloud project or deployment with an API key you supply.
* [Write to Amazon S3](destinations/s3.md#streams-s3-destination-create): Write newline-delimited JSON to a bucket you own.

## Related pages [streams-destinations-related]

* [Streams Map](streams-map.md): Connect sources, pipelines, and routers to destinations, and save the result.
* [Route data](route-data.md): Send different records to different destinations, or copy a record to more than one.
* [Privileges and API keys](security.md#streams-security-destinations): Learn how destination credentials are created or stored and which role can create destinations.
* [Streams limitations](limitations.md#streams-limitations-destinations): Check what destinations don't support.
