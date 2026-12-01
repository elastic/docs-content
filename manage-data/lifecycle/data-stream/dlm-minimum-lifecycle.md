---
applies_to:
  stack: ga 9.6+
navigation_title: Minimum lifecycles
description: Learn about the minimum lifecycle that Elasticsearch provides for {{tsds}}, including automatic rollover and tail merging.
type: overview
products:
  - id: elasticsearch
---

# Minimum lifecycles for {{tsds}}

When you create a {{tsds}} ({{tsds-init}}) without a data stream lifecycle, {{es}} adds a minimum lifecycle and turns it on.
A minimum lifecycle performs only the operations a data stream needs to stay healthy: rollover and tail merging.

## Requirements

- To change [`data_streams.lifecycle.minimum.enabled`](elasticsearch://reference/elasticsearch/configuration-reference/data-stream-lifecycle-settings.md#data-streams-lifecycle-minimum-enabled), you need the [`manage`](elasticsearch://reference/elasticsearch/security-privileges.md#privileges-list-cluster) cluster privilege.
- To check whether a minimum lifecycle manages a stream, you need the [`view_index_metadata`](elasticsearch://reference/elasticsearch/security-privileges.md#privileges-list-indices) indices privilege.
- To change a lifecycle, you need [`manage_data_stream_lifecycle`](elasticsearch://reference/elasticsearch/security-privileges.md#privileges-list-indices) indices privilege.

## How it works

A minimum lifecycle applies in the following conditions:

* The data stream is a {{tsds-init}}.
* The data stream does not have a data stream lifecycle configured.
* The [`data_streams.lifecycle.minimum.enabled`](elasticsearch://reference/elasticsearch/configuration-reference/data-stream-lifecycle-settings.md#data-streams-lifecycle-minimum-enabled) cluster setting is `true`.
* Backing indices are not managed by {{ilm-init}} policies.
  A backing index with an {{ilm-init}} policy stays managed by {{ilm-init}} unless [`index.lifecycle.prefer_ilm`](elasticsearch://reference/elasticsearch/configuration-reference/data-stream-lifecycle-settings.md#index-lifecycle-prefer-ilm) is `false`.

A minimum lifecycle includes the following operations:

* The data stream backing indices are [rolled over](/manage-data/lifecycle/index-lifecycle-management/rollover.md) whenever they grow beyond the size, age, or number of documents defined in [`cluster.lifecycle.default.rollover`](elasticsearch://reference/elasticsearch/configuration-reference/data-stream-lifecycle-settings.md#cluster-lifecycle-default-rollover).
* After a roll over, a tail merge operation occurs to balance indexing and search performance on the most recent rolled-over data.

For more information about these operations, refer to [](/manage-data/lifecycle/data-stream.md#data-streams-lifecycle-how-it-works).

The minimum lifecycle doesn't provide downsampling, move data to {{search-snaps}}, or delete data (even if you configure global retention settings such as [`data_streams.lifecycle.retention.default`](elasticsearch://reference/elasticsearch/configuration-reference/data-stream-lifecycle-settings.md#data-streams-lifecycle-retention-default) and [`data_streams.lifecycle.retention.max`](elasticsearch://reference/elasticsearch/configuration-reference/data-stream-lifecycle-settings.md#data-streams-lifecycle-retention-max)).
To turn on those features, replace the minimum lifecycle with your own configured lifecycle.
Refer to [](/manage-data/lifecycle/data-stream/tutorial-update-existing-data-stream.md).

A data stream with a lifecycle that is explicitly turned off keeps that configuration and the minimum lifecycle does not apply.
If you want an existing {{tsds}} with a configured lifecycle to revert to the minimum lifecycle, use the [delete lifecycle API]({{es-apis}}operation/operation-indices-delete-data-lifecycle).

<!--
TBD: How does the minimum data lifecycle feature overlap with wired streams?
Wired streams cannot be unmanaged.
They inherit lifecycle details from the parent or you can set a period or an {{ilm-init}} policy.
Refer to [](/solutions/observability/streams/configure-retention.md).
-->

## Troubleshooting

To check whether a data stream or an index is managed by a minimum lifecycle, use the following APIs:

* [Get data stream API]({{es-apis}}operation/operation-indices-get-data-stream): returns `"minimum_lifecycle_enabled": true` and `"next_generation_managed_by": "Data stream lifecycle"` for the data stream.
* [Get data stream lifecycle API]({{es-apis}}operation/operation-indices-get-data-lifecycle): returns `"minimum_lifecycle_enabled": true` for the data stream.
* [Explain data stream lifecycle API]({{es-apis}}operation/operation-indices-explain-data-lifecycle): returns `"minimum_lifecycle_enabled": true` for each index the minimum lifecycle manages. For indices that no lifecycle manages, the response includes an `unmanaged_reason` field when {{es}} can determine why. The [{{ilm-init}} explain API]({{es-apis}}operation/operation-ilm-explain-lifecycle) includes the same field.

::::{important}
Before 9.6, a {{tsds-init}} without a lifecycle or an {{ilm-init}} policy was never rolled over automatically. If an external process rolls over your {{tsds-init}}, you might now see additional backing indices.
If your {{tsds-init}} has an {{ilm-init}} policy, no data stream lifecycle, and [`index.lifecycle.prefer_ilm`](elasticsearch://reference/elasticsearch/configuration-reference/data-stream-lifecycle-settings.md#index-lifecycle-prefer-ilm) is set to `false`, it moves from {{ilm-init}} to the minimum lifecycle.
As a result, {{ilm-init}} phases such as delete or downsample stop running for it.

To restore the previous behavior, set [`data_streams.lifecycle.minimum.enabled`](elasticsearch://reference/elasticsearch/configuration-reference/data-stream-lifecycle-settings.md#data-streams-lifecycle-minimum-enabled) to `false`.
The setting is dynamic, so you don't need to restart {{es}}.
For example:

```console
PUT _cluster/settings
{
  "persistent": {
    "data_streams.lifecycle.minimum.enabled": false
  }
}
```

::::

## Related pages [related-pages]

- [Set up a data stream](/manage-data/data-store/data-streams/set-up-data-stream.md)
- [Update the lifecycle of a data stream](/manage-data/lifecycle/data-stream/tutorial-update-existing-data-stream.md)
- [Configure data lifecycle with Streams](/solutions/observability/streams/configure-retention.md)
