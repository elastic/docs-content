---
navigation_title: Process data
description: Add a pipeline to a stream and configure processors that add, change, or remove fields, drop records, or run OTTL statements before data reaches a destination.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Process data before it reaches Elasticsearch

A pipeline is an ordered list of processors that runs on every record passing through it. You add a pipeline on a connection of the Streams Map, and the processing runs in Elastic-managed OpenTelemetry Collectors, so a record reaches a destination already changed, and a record a processor dropped never arrives anywhere. Nothing changes in your shippers or in {{es}}. A Streams pipeline isn't an {{es}} ingest pipeline, and the two can be used together. Refer to [Pipelines and processors](get-started/how-streams-work.md#streams-how-pipelines).

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

Use a pipeline to:

* Add context that every record from a source should carry, such as an environment or team name.
* Drop records you don't want to pay to store, such as debug logs or health-check requests.
* Remove or change fields before they're indexed, including sensitive fields that shouldn't reach any destination.
* Set the `data_stream.dataset` or `data_stream.namespace` attributes that decide which data stream a record lands in.

## Add a pipeline and a processor [streams-process-add]

To add a pipeline, you need the **Admin** role.

1. On the Streams Map, hover over the connection where the processing should run, select the {icon}`plus_circle` plus icon that appears on it, then select **Add processing**. A pipeline node appears on the connection and the **Processing** panel opens.
1. Select **Add processor**, or **Create processor** below the last card when the pipeline already has processors, then pick a processor from the **Processor** list. For what each processor does and the fields its form has, refer to [Processors](processors/index.md).
1. Under **Signals**, choose which signals the processor applies to. Only the signals the pipeline carries are offered, and a processor that doesn't support a signal can't be applied to it. When the pipeline carries a single signal, the field isn't shown and the processor applies to that signal.
1. Configure the processor and select **Create**.
1. Select **Save and apply**. It's disabled while a processor form is open, so finish or cancel that form first.

When you create a processor, Streams checks its configuration first. A processor with errors can't be created, and one with warnings asks you to **Continue anyway**. If the check can't run, the processor is created unchecked and the panel warns you.

:::{warning}
Saved processing applies to live data immediately. There's no way to test a processor against sample data first, so add processors one at a time, start with one whose effect is easy to spot, and check the result in **Discover** before adding the next.
:::

## Manage the processors in a pipeline [streams-process-manage]

To open a pipeline, select its node on the Streams Map. In the **Processing** panel, each processor is a card, and processors run top to bottom. For the rate and duration the node shows, refer to [Statistics on the Map](monitor-streams.md#streams-monitor-map).

From the panel, you can:

- **Add a processor**: Select {icon}`processor` **Create processor** below the last card.
- **Edit a processor**: Open the {icon}`ellipsis` **Step context menu** on its card and select **Edit**. Change the configuration, then select **Update**.
- **Duplicate a processor**: Open the **Step context menu** and select **Duplicate**. The copy appears below the original.
- **Reorder processors**: Open the **Step context menu** and select **Move up** or **Move down**, or drag the card by the {icon}`drag_vertical` handle before its name.
- **Delete a processor**: Open the **Step context menu** and select **Delete**, then confirm with **Delete processor**. The same button is at the bottom of the processor's form while you edit it.
- **Delete the whole pipeline**: Select the {icon}`trash` **Delete all processors** icon in the panel header and confirm. When you save, the pipeline node disappears from the Map.

None of these changes run until you select **Save and apply**. Until then, new and changed processors are marked as unsaved.

If you select **Cancel** or the {icon}`cross` icon, or select outside the panel, while you have unsaved changes, Streams asks whether to discard them. Select **Keep editing** to return to the panel, or **Discard changes** to drop them and keep the last saved pipeline.

## Related pages [streams-process-related]

* [Processors](processors/index.md): See every processor you can add, what each one does, and the fields they share.
* [Route data](route-data.md): Add a router to send records to different destinations by condition, or to copy them to more than one.
* [Fields and conditions](fields-and-conditions.md): Learn what each location means, how to refer to fields in OTTL, and how to write conditions.
* [Streams Map](streams-map.md): Learn how to read the Map, add nodes on connections, connect them, and save your changes.
* [How Streams works](get-started/how-streams-work.md): Understand how sources, pipelines, routers, and destinations fit together.
* [Streams limitations](limitations.md#streams-limitations-processing): Check what processing can't do yet before you plan a pipeline.
* [Troubleshooting](troubleshooting.md#streams-troubleshoot-processor-list): Find out what to do when the processor list is empty or can't be edited.
* [Streams glossary](glossary.md): Look up pipeline, processor, signal, and the other terms used on this page.
