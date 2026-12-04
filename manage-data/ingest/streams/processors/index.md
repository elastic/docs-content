---
navigation_title: Processors
description: The processors you can add to a Streams pipeline, what each one does, the fields they share, and which kinds of processing aren't available yet.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Processors

A processor is one step in a pipeline. Each processor does one thing to every record that passes through it, and a pipeline runs its processors in order. This page lists the processors you can add in the **Processing** panel and what they have in common. To add one to a pipeline, refer to [Process data](../process-data.md#streams-process-add).

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

## Available processors [streams-processors-available]

The list in the **Processing** panel comes from the Streams backend, so it can change without a {{kib}} release. It currently includes:

* [Add fields](add-fields.md): add named fields to a record's body, resource, scope, attributes, or metadata, with a fixed value or an OTTL expression, optionally when a condition holds.
* [Delete fields](delete-fields.md): remove named fields from a location.
* [Filter](filter.md): drop records that match an OTTL condition.
* [Move fields](move-fields.md): move a field from one location to another, with the same or a new name.
* [Rename fields](rename-fields.md): give a field a new name in the same location.
* [Set](set.md): write to any field by its OTTL path, including fields of the record itself such as a log's severity or a span's name.
* [Transform](transform.md): run OTTL statements of your choice, for anything the other processors don't cover.

Each processor in the **Processor** list carries a status badge from the backend unless it's stable. During the private preview, every processor is **Experimental**: new and still evolving, supported on a best-effort basis, and subject to change. Hover over the badge to read what a status means.

If the list is empty, or the panel says it can't edit the processing, refer to [Troubleshooting](../troubleshooting.md#streams-troubleshoot-processor-list).

## What every processor has [streams-processors-shared]

The forms differ per processor, but three settings recur:

* **Condition**: on every processor except Filter and Transform, an optional OTTL condition that must hold for the processor to act on a record. Without one, the processor acts on every record of the selected signals.
* **Signals**: which of the signals the pipeline carries the processor applies to. All of them are selected by default. When the pipeline carries one signal, the field isn't shown.
* **Location**: on the processors that name fields, the part of the record the field lives in, such as **Attributes** or **Resource**. Only the locations that exist for the processor's signals are offered.

To learn what each location means, how to refer to fields, and how to write conditions, refer to [Fields and conditions](../fields-and-conditions.md).

## What isn't available [streams-processors-not-available]

There are no parsing processors, such as Grok, Dissect, or JSON, and no enrichment processors, such as GeoIP. Refer to [Streams limitations](../limitations.md#streams-limitations-processing).

## Related pages [streams-processors-related]

* [Process data](../process-data.md): Learn how pipelines run and how to add and manage processors.
* [Fields and conditions](../fields-and-conditions.md): Learn what each location means, how to refer to fields in OTTL, and how to write conditions.
* [Troubleshooting](../troubleshooting.md#streams-troubleshoot-processor-list): Find out what to do when the processor list is empty or can't be edited.
* [Streams glossary](../glossary.md): Look up processor, record, location, context, and the other terms used on this page.
