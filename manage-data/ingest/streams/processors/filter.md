---
navigation_title: Filter processor
description: Drop records that match OTTL conditions in a Streams pipeline, before they reach any destination.
applies_to:
  serverless: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Filter processor

The **Filter** processor drops every record that matches any of its conditions. Use it to stop paying to ship and store data you'll never look at, such as debug logs, health-check requests, metrics from a noisy library, or spans from a synthetic monitor. A dropped record never reaches any destination downstream of the pipeline, including an Amazon S3 copy.

Filter decides per record. To send unwanted data somewhere cheaper instead of dropping it, use a [router](../route-data.md) with a copy rule that sends everything to S3 and a move rule with a condition for {{es}}.

:::{include} /manage-data/ingest/streams/_snippets/private-preview-note.md
:::

:::{warning}
A Filter processor acts on live data as soon as you select **Save and apply**, and dropped records can't be recovered. After you save, check in **Discover** that the records you expect to keep are still arriving; a condition that matches too much drops live data.
:::

## Configuration [streams-filter-config]

**Default error mode**
:   What happens when a condition can't be evaluated, for example because a function receives a value of the wrong type. A block's own error mode, under its advanced settings, overrides it.

    **Propagate** reports the error and drops the whole batch of records. **Ignore** logs the error and carries on with the next condition. **Silent** carries on without logging it. **None** uses the OpenTelemetry Collector's default, which is Propagate.

**Configurations**
:   One or more blocks of conditions. A record is dropped when it matches any condition of any block. Each block has:

    * **Conditions**: OTTL conditions, one per row, for example `attributes["http.route"] == "/healthz"`. Matching any of them drops the record. A negative condition such as `attributes["level"] != "info"` also drops every record that has no `level` attribute, so rule out the missing case first, as explained in [Write conditions](../fields-and-conditions.md#streams-fields-conditions). Select **Add item** to add a condition.
    * **Advanced**: two more settings:
      * **Error mode** overrides the default error mode for this block. **None** means the default applies.
      * **Context** is the OTTL context the conditions are written in, such as **Log**, **Span**, or **Resource**. Leave it as **None** to infer the context from the conditions.

    Select **Add item** below the last block to add another block.

**Signals**
:   Which of the signals the pipeline carries the processor applies to. All are selected by default. Refer to [Processors](index.md#streams-processors-shared).

## Examples [streams-filter-examples]

Drop debug and trace logs, but keep logs that have no severity at all (`severity_number` is `0` on those):

```text
severity_number > 0 and severity_number < 9
```

Drop health-check requests, in logs and spans:

```text
attributes["http.route"] == "/healthz"
attributes["url.path"] == "/healthz"
```

Drop everything from one noisy service, by the resource:

```text
resource.attributes["service.name"] == "load-generator"
```

Drop metrics from a library you don't chart:

```text
IsMatch(name, "^process\\.runtime\\.jvm\\.buffer.*")
```

Each line is one condition. Put them in the same block to drop a record that matches any of them.

## Related pages [streams-filter-related]

* [Processors](index.md): See every processor you can add and the fields they share.
* [Process data](../process-data.md): Learn how pipelines run and how to add and manage processors.
* [Fields and conditions](../fields-and-conditions.md): Learn what each location means, how to refer to fields in OTTL, and how to write conditions.
* [Route data](../route-data.md): Keep unwanted data by sending it to a cheaper destination instead of dropping it.
* [Delete fields](delete-fields.md): Remove individual fields from a record and keep the rest.
