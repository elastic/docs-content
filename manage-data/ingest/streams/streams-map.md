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

To open the Streams Map, find **Streams** in the navigation menu or use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md), then select the **Map** tab. The **Sources** and **Destinations** tabs next to it are where you can manage the Streams [sources](sources.md#streams-sources-manage) and [destinations](destinations.md#streams-destinations-manage).

If you have the Streams privilege as well as the Streams V2 privilege, Streams opens on a fourth tab, **Classic Streams**, which lists the data streams you manage after data reaches {{es}}. Select **Try the new experience** to open the Map. Refer to [Streams Map and classic streams compared](index.md#streams-map-and-classic).

## Read the Map [streams-map-read]

Data flows from left to right. Each kind of node has its own shape and shows what you need to tell it apart:

| Node | What it shows |
| --- | --- |
| Source | Its name, its type (**OTLP endpoint**, **Prometheus Remote Write**, or **Managed _bulk**), the signals it accepts, and whether data is arriving. |
| Pipeline | A {icon}`processor` processor icon and, once data flows, the rate of records passing through it and the average time a record spends in it. Select it to open the Processing panel. |
| Router | One row per routing rule, labeled by position as **rule 1**, **rule 2**, and so on, or **default** for a rule with no condition, with a **copy** badge on copy rules. Rules can't be named, and the Edit routing panel titles the same rules **Rule 1**, **Rule 2**, and **Default**. Hover over a row to see its condition, or **All data** or **Otherwise** for a rule without one (**Otherwise** when the router has other rules), and any signals the rule is restricted to. Select the node to open the panel. |
| Destination | Its name, the signals it accepts, a line that says where it writes, and whether data is arriving. A Local Elasticsearch destination also shows how many indices and data streams it wrote to in the selected time range. Select it to open its details. |

The line under a destination's name is **No source** until something is connected to it, then the description if you gave it one, and otherwise where it writes: for a Local Elasticsearch destination, **Auto** in Automatic mode or, in Fixed mode, the index name or how many there are; for a Remote Elasticsearch destination, the host of the endpoint; for an Amazon S3 destination, the bucket.

Whether data is arriving shows as a state: **Live** with a rate on a source, a rate and write duration on a destination, or **Waiting for data...** on a source and **Data not flowing in** on a destination when nothing arrived recently. A destination that rejects records because of its credential shows a **Failures** badge instead, a pipeline shows **No data** until data flows through it, and a router has no state. For what the states and rates mean, how often they refresh, and what the badge reports, refer to [Statistics on the Map](monitor-streams.md#streams-monitor-map) and [Delivery failures](monitor-streams.md#streams-monitor-failures).

Hover over a node to follow its stream: the nodes and connections it's part of stay highlighted while everything else fades. Hover over a connection to highlight it and show the {icon}`plus_circle` plus icon that adds processing or routing to that part of the stream.

## Edit the Map [streams-map-edit]

To change anything on the Streams Map, you need the **All** privilege of the Streams V2 feature, which the **Admin** role has. Refer to [Privileges and API keys](security.md#streams-security-view-edit).

You build a stream by creating nodes and connecting them. Everything happens on the Map:

* **Create a source or destination**: Select **Source** or **Destination** in the toolbar at the bottom of the Map, or **Add source** on an empty Map, and fill in the dialog. Refer to [Ingest data through sources](sources.md) and [Write data to destinations](destinations.md).
* **Connect nodes**: Drag from the handle on the right edge of a source, pipeline, or routing rule to the handle on the left edge of a pipeline, router, or destination. A node can take the connection only if it shares a signal with the node you're dragging from, doesn't already receive its data, and accepts that kind of connection. While you drag, the nodes that can take it stay lit and a tip at the top of the Map says why the others can't. A routing rule has one outgoing connection. A source can connect to several destinations, once to each.
* **Move or remove a connection**: Drag the end of a connection to another node to move it, or drop it on the empty background to remove it. If the drag picks up the wrong line where lines overlap, drop it back on the handle it came from and try again.
* **Add processing or routing on a connection**: Hover over the connection, select the {icon}`plus_circle` plus icon that appears on it, then select **Add processing** or **Add routing**. The new node sits on that connection. Refer to [Process data](process-data.md) and [Route data](route-data.md).
* **Open a node**: Select it. A source opens its details, a pipeline opens the **Processing** panel, a router opens the **Edit routing** panel, and a destination opens a panel with its **Delivery** section and, for a Local Elasticsearch destination, the indices it wrote to. Refer to [Open a destination from the Map](destinations.md#streams-destinations-open).
* **Delete a source or destination**: Select the node and press {kbd}`del` or {kbd}`backspace`, then select **Save changes**; until then, **Undo** brings it back. To delete right away instead, open the node and select **Delete source** or **Delete destination** at the bottom of its panel. For what a deletion takes with it, refer to [Manage sources](sources.md#streams-sources-manage) and [Manage destinations](destinations.md#streams-destinations-manage).
* **Delete a pipeline or router**: Delete all of its processors in the **Processing** panel, or all of its rules in the **Edit routing** panel, and the node disappears when you save. Refer to [Manage the processors in a pipeline](process-data.md#streams-process-manage) and [Edit a router](route-data.md#streams-route-edit).
* **Undo** and **Redo**: Step back and forward through your edits with the toolbar buttons or the [keyboard shortcuts](#streams-map-keyboard).

Connections, routers, and nodes you delete with the keyboard exist only in your browser until you select **Save changes** at the top of the Map. Not everything waits for **Save changes**. Creating or deleting a source or destination from its dialog or panel, and **Save and apply** in the **Processing** panel, take effect at once.

Everything you save changes how live data is handled. Before saving, the Map checks the configuration. For example, a pipeline that doesn't lead to a destination blocks the save until you connect it or delete its processors. On success, the Elastic-managed collectors pick up the new configuration. Everyone who can edit the Map edits the same configuration, and the last save overwrites earlier ones, so coordinate edits with your team.

If you leave the Map with unsaved changes, for example by opening another {{kib}} page, Streams asks whether to discard them. Opening a node's panel doesn't count as leaving.

## Move around the Map [streams-map-move]

The Map has the usual controls for finding your way around a large graph:

* **Pan and zoom**: Scroll or drag the background to pan. Pinch to zoom, or use **Zoom in**, **Zoom out**, and **Fit to screen** in the bottom-left corner.
* **Minimap**: The overview in the bottom-right corner shows where you are. Select a spot on it to go there, or select **Hide minimap** to collapse it.
* **Search**: Type in the search field above the Map to show only the nodes whose name, type, index, bucket, or endpoint matches, together with everything connected to them. Clear the field to see the whole Map again.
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
* [Troubleshooting](troubleshooting.md#streams-troubleshoot-no-data): Find out what to check when a destination reports that no data is flowing in.
* [Streams glossary](glossary.md): Look up node, connection, stream, and the other terms used on this page.
