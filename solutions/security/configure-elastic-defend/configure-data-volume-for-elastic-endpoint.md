---
navigation_title: Configure data volume
mapped_pages:
  - https://www.elastic.co/guide/en/security/current/endpoint-data-volume.html
  - https://www.elastic.co/guide/en/serverless/current/security-endpoint-data-volume.html
applies_to:
  stack: all
  serverless:
    security: all
products:
  - id: security
  - id: cloud-serverless
---

# Configure data volume for {{elastic-endpoint}} [endpoint-data-volume]


{{elastic-endpoint}}, the installed component that performs {{elastic-defend}}'s threat monitoring and prevention, is optimized to reduce data volume and CPU usage. You can disable or modify some of these optimizations by reconfiguring the following [advanced settings](configure-an-integration-policy-for-elastic-defend.md#adv-policy-settings) in the {{elastic-defend}} integration policy.

::::{important}
Modifying these advanced settings from their defaults will increase the volume of data that {{elastic-endpoint}} processes and ingests, and increase {{elastic-endpoint}}'s CPU usage. Make sure you’re aware of how these changes will affect your storage capabilities and performance.
::::


Most settings have OS-specific variants, represented by `[linux|mac|windows]` in the following settings names. Use the variant relevant to your hosts' operating system (for example, `windows.advanced.events.deduplicate_network_events` to configure network event deduplication for Windows hosts).


## Linux process capabilities [linux-process-capabilities]

:::{admonition} Requirements
Requires {{agent}} 8.14.0 or later.
:::

By default, {{elastic-endpoint}} excludes Linux process capabilities from process events written to {{es}} to reduce data volume. This setting must be enabled for some detection rules. Malicious behavior detection rules that run within {{elastic-defend}} work regardless of its status. To include process capabilities in Linux process events, use this advanced setting:

`linux.advanced.events.enable_caps`
:   Enter `true` to include Linux process capabilities in process events. Default: `false`.


## Network event deduplication [network-event-deduplication]

:::{admonition} Requirements
Requires {{agent}} 8.15.0 or later.
:::

When repeated network connections are detected from the same process, {{elastic-endpoint}} will not produce network events for subsequent connections. To disable or reduce deduplication of network events, use these advanced settings:

`[linux|mac|windows].advanced.events.deduplicate_network_events`
:   Enter `false` to completely disable network event deduplication. Default: `true`

`[linux|mac|windows].advanced.events.deduplicate_network_events_below_bytes`
:   Enter a transfer size threshold (in bytes) for events you want to deduplicate. Connections below the threshold are deduplicated, and connections above it are not deduplicated. This allows you to suppress repeated connections for smaller data transfers but always generate events for larger transfers. Default: `1048576` (1MB)


## Data in `host.*` fields [host-fields]

:::{admonition} Requirements
Requires {{agent}} 8.18.0 or later.
:::

{{elastic-endpoint}} includes only a small subset of the data in the `host.*` fieldset in event documents. Full `host.*` information is still included in documents written to the `metrics-*` index pattern and in {{elastic-endpoint}} alerts. To override this behavior and include all `host.*` data for events, use this advanced setting:

`[linux|mac|windows].advanced.set_extended_host_information`
:   Enter `true` to include all `host.*` event data. Default: `false`

::::{note}
Users should take note of how a lack of some `host.*` information may affect their [event filters](../manage-elastic-defend/event-filters.md) or [Endpoint alert exceptions](/solutions/security/manage-elastic-defend/elastic-endpoint-exceptions.md).
::::



## Merged process and network events [merged-process-network]

:::{admonition} Requirements
Requires {{agent}} 8.18.0 or later.
:::

{{elastic-endpoint}} merges process `create`/`terminate` events (Windows) and `fork`/`exec`/`end` events (macOS/Linux) when possible. This means short-lived processes only generate a single event containing the details from when the process terminated. {{elastic-endpoint}} also merges network `connection/termination` events (Windows/macOS/Linux) when possible for short-lived connections. To disable this behavior, use these advanced settings:

`[linux|mac|windows].advanced.events.aggregate_process`
:   Enter `false` to disable merging of process events. Default: `true`

`[linux|mac|windows].advanced.events.aggregate_network`
:   Enter `false` to disable merging of network events. Default: `true`

::::{note}
Merged events can affect the results of [event filters](../manage-elastic-defend/event-filters.md). Notably, for merged events, `event.action` is an array containing all actions merged into the single event, such as `event.action=[fork, exec, end]`. In that example, if your event filter omits all fork events (`event.action : fork`), it will also filter out all merged events that include a `fork` action. To prevent such issues, you’ll need to modify your event filters accordingly, or set the `[linux|mac|windows].advanced.events.aggregate_process` and `[linux|mac|windows].advanced.events.aggregate_network` advanced settings to `false` to prevent {{elastic-endpoint}} from merging events.
::::



## MD5 and SHA-1 hashes [md5-sha1-hashes]

:::{admonition} Requirements
Requires {{agent}} 8.18.0 or later.
:::

{{elastic-endpoint}} does not report MD5 and SHA-1 hashes in event data by default. These will still be reported if any [trusted applications](../manage-elastic-defend/trusted-applications.md), [blocklist entries](../manage-elastic-defend/blocklist.md), [event filters](../manage-elastic-defend/event-filters.md), or [Endpoint exceptions](/solutions/security/manage-elastic-defend/elastic-endpoint-exceptions.md) require them. To include these hashes in all event data, use these advanced settings:

`[linux|mac|windows].advanced.events.hash.md5`
:   Enter `true` to compute and include MD5 hashes for processes and libraries in events. Default: `false`

`[linux|mac|windows].advanced.events.hash.sha1`
:   Enter `true` to compute and include SHA-1 hashes for processes and libraries in events. Default: `false`

`[linux|mac|windows].advanced.alerts.hash.md5`
:   Enter `true` to compute and include MD5 hashes for processes and libraries in alerts. Default: `false`

`[linux|mac|windows].advanced.alerts.hash.sha1`
:   Enter `true` to compute and include SHA-1 hashes for processes and libraries in alerts. Default: `false`

{applies_to}`stack: ga 9.6+` With {{agent}} in FIPS mode, {{elastic-defend}} doesn't collect MD5 or SHA-1 hashes, and turning on these settings or adding entries that reference MD5 or SHA-1 fields makes the `configure_hashes` action fail in the policy response. For details, refer to [FIPS mode limitations for {{elastic-defend}}](/deploy-manage/security/fips-ingest.md#ingest-limitations-defend).
