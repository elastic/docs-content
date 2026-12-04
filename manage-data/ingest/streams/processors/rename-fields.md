---
navigation_title: Rename fields processor
description: Rename fields of records in a Streams pipeline, within their location, optionally only when a condition holds.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Rename fields processor

The **Rename fields** processor gives a field a new name in the same location. Use it to bring attributes from a shipper or an application into the names your dashboards and detection rules expect, for example renaming a custom `env` attribute to `deployment.environment.name`, without a second copy of the data.

To move a field between locations, such as from the record's attributes to the resource, use [Move fields](move-fields.md).

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

## Configuration [streams-rename-fields-config]

**Condition**
:   An OTTL condition that must hold for the fields to be renamed. Without it, they're renamed in every record of the selected signals.

**Fields**
:   One row per rename. Each row has:

    * **Location**: where the field lives. **Attributes** (the default), **Record**, **Body** (logs only), **Resource**, **Scope**, **Metadata** (metrics and documents only), or **Document** (documents only). Only the locations that exist for the processor's signals are offered.
    * **Name**: the field's current name within the location, such as `env`. With **Record**, the name is a path from the record instead. Select one of the suggested paths, such as `attributes["key"]`, `body["key"]`, or `trace_state["key"]`, and replace `key` with the field's name, or type a path.
    * **New name**: the name to give it, in the same form as **Name**.

    Select **Add item** to add another rename.

**Signals**
:   Which of **Logs**, **Metrics**, **Traces**, and **Documents** flowing through the pipeline the processor applies to. Only the signals the pipeline carries are offered, and all of them are selected by default. When the pipeline carries one signal, the field isn't shown.

## Example [streams-rename-fields-example]

Align a shipper's attribute names with OpenTelemetry semantic conventions:

| Location | Name | New name |
| --- | --- | --- |
| Resource | `env` | `deployment.environment.name` |
| Attributes | `status_code` | `http.response.status_code` |

## Related pages [streams-rename-fields-related]

* [Processors](index.md): See every processor you can add and the fields they share.
* [Process data](../process-data.md): Learn how pipelines run and how to add and manage processors.
* [Fields and conditions](../fields-and-conditions.md): Learn what each location means, how to refer to fields in OTTL, and how to write conditions.
* [Add fields](add-fields.md) and [Set](set.md): Write new fields or new values instead of renaming existing fields.
* [Move fields](move-fields.md): Move a field from one location to another, which Rename fields can't do.
* [Delete fields](delete-fields.md): Remove fields instead of renaming them.
* [Filter](filter.md): Drop whole records instead of changing them.
