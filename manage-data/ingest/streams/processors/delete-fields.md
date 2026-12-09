---
navigation_title: Delete fields processor
description: Remove fields from records in a Streams pipeline before they reach any destination, optionally only when a condition holds.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Delete fields processor

The **Delete fields** processor removes named fields from a record. Use it to drop fields you don't want to store, such as a verbose payload or a debugging attribute, or to keep sensitive fields such as tokens and personal data out of every destination. Because the pipeline runs before the record reaches a destination, a deleted field is never stored anywhere.

To drop whole records instead of fields, use [Filter](filter.md).

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

## Configuration [streams-delete-fields-config]

**Condition**
:   An OTTL condition that must hold for the fields to be deleted. Without it, they're deleted from every record of the selected signals.

**Fields**
:   One row per location. Each row has:

    * **Location**: where the fields live. **Attributes** (the default), **Record**, **Body** (logs only), **Resource**, **Scope**, **Metadata** (metrics and documents only), or **Document** (documents only). Only the locations that exist for the processor's signals are offered.
    * **Names**: one or more field names within the location, such as `env`. With the Record location, each name is an OTTL path instead, such as `attributes["env"]`. To reach a key inside a nested map, start the name with a bracket, such as `["labels"]["tier"]`. Refer to [Locations in processor forms](../fields-and-conditions.md#streams-fields-locations).

    Select **Add item** inside a row to add another name, or below the rows to add another location.

**Signals**
:   Which of the signals the pipeline carries the processor applies to. All are selected by default. Refer to [Processors](index.md#streams-processors-shared).

## Example [streams-delete-fields-example]

Keep request bodies and session tokens out of every destination, but only for production records:

* Condition: `attributes["deployment.environment.name"] == "prod"`
* Fields: Location Attributes, Names `http.request.body` and `session.token`

## Related pages [streams-delete-fields-related]

* [Processors](index.md): See every processor you can add and the fields they share.
* [Process data](../process-data.md): Learn how pipelines run and how to add and manage processors.
* [Fields and conditions](../fields-and-conditions.md): Learn what each location means, how to refer to fields in OTTL, and how to write conditions.
* [Filter](filter.md): Drop whole records that match a condition.
* [Transform](transform.md): Delete keys that match a pattern with `delete_matching_keys`, which Delete fields can't do.
