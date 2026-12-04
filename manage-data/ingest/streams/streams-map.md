---
navigation_title: Streams Map
description: Learn how to read the Streams Map, connect sources, pipelines, routers, and destinations, save your changes, and move around with the mouse or keyboard.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Streams Map

The Streams Map is where you build streams. Each source, pipeline, router, and destination in your project is a node, and the connections between them show where data goes. You can follow the path a record takes from a shipper to {{es}} or Amazon S3, and change it in place. This page explains what the Map shows, how to change a stream on it, and how to move around it.

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

To open the Streams Map, find **Streams** in the navigation menu or use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md), then select the **Map** tab. The **Sources** and **Destinations** tabs next to it are where you can manage the Streams [sources](sources.md#streams-sources-manage) and [destinations](destinations.md#streams-destinations-manage). These three tabs carry a {icon}`flask` **Technical preview** badge.

A fourth tab, **Classic Streams**, lists the data streams you manage after data reaches {{es}}. It appears when you have the Streams privilege as well as the Streams V2 privilege, and Streams then opens on it, with a **New Streams experience** callout whose **Try the new experience** button opens the Map. With the Streams V2 privilege alone, Streams opens on the Map and the **Classic Streams** tab is hidden. Refer to [Streams Map and classic streams compared](index.md#streams-map-and-classic).

When the Map is empty, it explains what the Map shows and offers **Add source**. The note **Technical preview. Changes made here apply to live ingest.** is a reminder that everything you save here changes how live data is handled.

## Read the Map [streams-map-read]

Data flows from left to right. Each kind of node has its own shape and shows what you need to tell it apart:

| Node | What it shows |
| --- | --- |
| Source | Its name, its type (**OTLP endpoint**, **Prometheus Remote Write**, or **Managed _bulk**), the signals it accepts, and whether data is arriving: **Live** with the rate of accepted records, or **Waiting for data...**. |
| Pipeline | A {icon}`processor` processor icon and, once data flows, the rate of records passing through it and the average time a record spends in it. Select it to open the **Processing** panel. |
| Router | One row per routing rule, labeled by position as **rule 1**, **rule 2**, and so on, or **default** for a rule with no condition, with a **copy** badge on copy rules. Rules can't be named, and the **Edit routing** panel titles the same rules **Rule 1**, **Rule 2**, and **Default**. Select the node to open the panel. Hover over a row to see one of the following and, for a rule restricted to some of the router's signals, those signals:<br><br>• **Condition**, followed by the rule's condition.<br>• **All data**, for a rule with no condition when it's the only rule.<br>• **Otherwise**, for a rule with no condition when the router has other rules. |
| Destination | Its name, the signals it accepts, and a line that says where it writes. A Local Elasticsearch destination also shows how many indices and data streams it wrote to in the selected time range, once it has written somewhere. Select it to open its details. |

The line under a destination's name is one of the following, in this order of priority:

* **No source**, when nothing is connected to the destination.
* The description, if you gave the destination one.
* Where it writes:
  * For a Local Elasticsearch destination, **Auto** in Automatic mode, or in Fixed mode the index name when there's one and the count (such as **3 fixed indices**) when there are several.
  * For a Remote Elasticsearch destination, the host of the endpoint.
  * For an Amazon S3 destination, the bucket.

Source and destination nodes also show whether data is arriving:

* A source shows **Live** with the rate of records it accepted, for example `0.27/s`, or **Waiting for data...** when it accepted none in the last 15 minutes. Records the source refused don't count, so a source that gets only rejected requests keeps waiting.
* A destination shows the rate of records that reached it and, after a divider, the average time a write took, for example `12/s` and `35ms`. For a Local Elasticsearch destination, the rate includes records that {{es}} rejected, so confirm in **Discover** that the data is indexed.
* **Data not flowing in** on a destination means no records reached it in the last 15 minutes, or that no saved source feeds it. On a new destination, that's expected until the first record is written. On an established one, it's the first sign that a source stopped sending.
* A destination that rejects what it's sent, because its credential was refused, shows a red **Failures** badge instead of **Data not flowing in**. Hover over the badge for the share and rate of failed records in the last 15 minutes, split into **Authentication** and **Authorization** failures. Select the badge or the node to open its **Delivery** panel. Refer to [Delivery failures](monitor-streams.md#streams-monitor-failures).

Pipeline nodes show the rate of records they process and the time a record spends in them, or **No data** until data flows. Router nodes don't show a state. If the statistics on a node couldn't be refreshed, a warning icon appears next to them with the message **Could not refresh. Showing the last known values.** For what the numbers mean and how often they refresh, refer to [Monitor streams](monitor-streams.md).

Hover over a node to follow its stream: the nodes and connections it's part of stay highlighted while everything else fades. Hover over a connection to highlight it. The {icon}`plus_circle` plus icon that appears on it is how you add processing or routing to that part of the stream.

## Edit the Map [streams-map-edit]

To change anything on the Streams Map, you need the **Admin** role. With read access only, the Map shows a **You have read-only access** callout, the panels carry a **Read only** badge, and none of the controls on this page are offered. Refer to [Privileges and API keys](security.md#streams-security-view-edit).

You build a stream by creating nodes and connecting them. Everything happens on the Map:

* **Create a source or destination**: Select **Source** or **Destination** in the toolbar at the bottom of the Map, or **Add source** on an empty Map, and fill in the dialog. Refer to [Ingest data through sources](sources.md) and [Write data to destinations](destinations.md).
* **Connect nodes**: Drag from the handle on the right edge of a source, pipeline, or routing rule to the handle on the left edge of a pipeline, router, or destination. While you drag, the nodes that can take the connection stay lit with their handles highlighted, the others fade, and a tip at the top of the Map says why. If a search hides the only nodes that could take it, the tip tells you to clear the search.
* **What can connect**: A node can take the line only if it shares a signal with the node you're dragging from, doesn't already receive its data, and accepts that kind of connection. A routing rule has one outgoing connection. A source can connect to several destinations, once to each.
* **Move or remove a connection**: Drag the end of a connection to another node to move it, or drop it on the empty background to remove it. Pressing anywhere on the line starts the same drag from its destination end, and the nodes fade in the same way, with the line's current target staying lit. Where lines overlap and the drag picks up the wrong one, drop it back on the handle it came from, which changes nothing, and try again.
* **Add processing or routing on a connection**: Hover over the connection, select the {icon}`plus_circle` plus icon that appears on it, then select **Add processing** or **Add routing**. The new node sits on that connection. Refer to [Process data](process-data.md) and [Route data](route-data.md).
* **Open a node**: Select it. A source opens its details, a pipeline opens the **Processing** panel, a router opens the **Edit routing** panel, and a destination opens a panel with its **Delivery** section and, for a Local Elasticsearch destination, the indices it wrote to. Refer to [Open a destination from the Map](destinations.md#streams-destinations-open).
* **Delete a source or destination**: Select the node and press {kbd}`del` or {kbd}`backspace`, then select **Save changes**; until then, **Undo** brings it back. To delete right away instead, open the node and select **Delete source** or **Delete destination** at the bottom of its panel. For what a deletion takes with it, refer to [Manage sources](sources.md#streams-sources-manage) and [Manage destinations](destinations.md#streams-destinations-manage).
* **Delete a pipeline or router**: Delete all of its processors in the **Processing** panel, or all of its rules in the **Edit routing** panel, and the node disappears when you save. Refer to [Manage the processors in a pipeline](process-data.md#streams-process-manage) and [Edit a router](route-data.md#streams-route-edit).
* **Undo** and **Redo**: Step back and forward through your edits with the toolbar buttons or the [keyboard shortcuts](#streams-map-keyboard).

Connections, routers, and nodes you delete with the keyboard exist only in your browser until you select **Save changes** at the top of the Map. Before saving, the Map checks the configuration. For example, a pipeline that doesn't lead to a destination blocks the save until you connect it or delete its processors.

While the save runs, you can't drag nodes, and the zoom buttons are disabled. On success, a message confirms the save and the Elastic-managed collectors pick up the new configuration. Everyone with the **All** privilege edits the same configuration, and the last save overwrites earlier ones, so coordinate edits with your team.

If you try to leave the Map with unsaved changes, for example by opening another {{kib}} page, Streams asks **Discard unsaved changes?**. Select **Keep editing** to stay, or **Leave page** to drop the changes. Reloading or closing the browser tab shows the browser's own warning instead. Opening a node's panel doesn't count as leaving, so your changes survive it.

Two kinds of change save on their own and don't need **Save changes**. A source is saved when you select **Continue** in its dialog and a destination when you select **Create destination**, and processors are saved when you select **Save and apply** in the **Processing** panel.

## Move around the Map [streams-map-move]

The Map has the usual controls for finding your way around a large graph:

* **Pan and zoom**: Scroll or drag the background to pan. Pinch to zoom, or use **Zoom in**, **Zoom out**, and **Fit to screen** in the bottom-left corner.
* **Minimap**: The overview in the bottom-right corner shows where you are. Select a spot on it to go there, or select **Hide minimap** to collapse it.
* **Search**: Type in the search field above the Map to show only the nodes whose name, type, index, bucket, or endpoint matches, together with everything connected to them. The Map zooms to fit the result. If nothing matches, it says **No streams match your search**. Clear the field to see the whole Map again. This is the quickest way to look at one stream on its own.
* **Select several nodes**: Hold Shift and select each node, or hold Shift and drag a box around them.
* **Tidy up**: Right-click the background and select **Tidy up** to lay out the whole Map, or select several nodes first, right-click them, and select **Tidy up selection**. Positions you drag nodes to aren't kept when you reload the page.

### Keyboard shortcuts [streams-map-keyboard]

You can work on the Map without a mouse. Select the Map background first, so the keys act on the Map rather than on a text field.

| Mac | Windows and Linux | Action |
| --- | --- | --- |
| {kbd}`tab` | {kbd}`tab` | Move the focus from one node to the next. The focused node is selected. |
| {kbd}`up` {kbd}`down` {kbd}`left` {kbd}`right` | {kbd}`up` {kbd}`down` {kbd}`left` {kbd}`right` | Move the focused node on the Map. |
| {kbd}`enter` | {kbd}`enter` | Open the focused node. |
| {kbd}`del` or {kbd}`backspace` | {kbd}`del` or {kbd}`backspace` | Delete the selected source or destination. |
| {kbd}`cmd+z` | {kbd}`ctrl+z` | Undo the last edit. |
| {kbd}`cmd+shift+z` | {kbd}`ctrl+shift+z` or {kbd}`ctrl+y` | Redo the edit you undid. |
| {kbd}`esc` | {kbd}`esc` | Close an open menu and clear the selection. |

## Next steps [streams-map-next]

* [Build your first stream](get-started/build-your-first-stream.md): Create a source and a destination, connect them, and send test records.
* [Ingest data through sources](sources.md): Create the sources your shippers send to and manage their API keys.
* [Write data to destinations](destinations.md): Choose where the data lands and how it's written.

## Related pages [streams-map-related]

* [How Streams works](get-started/how-streams-work.md): Understand what sources, pipelines, routers, and destinations do and where each one runs.
* [Monitor streams](monitor-streams.md): Learn what the states and statistics on nodes and in the tables mean.
* [Troubleshooting](troubleshooting.md#streams-troubleshoot-no-data): Find out what to check when a destination shows **Data not flowing in**.
* [Streams glossary](glossary.md): Look up node, connection, stream, and the other terms used on this page.
