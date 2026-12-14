---
mapped_pages:
  - https://www.elastic.co/guide/en/elasticsearch/reference/current/circuit-breaker-errors.html
navigation_title: Circuit breaker errors
description: Diagnose and resolve `circuit_breaking_exception` errors in Elasticsearch. These errors occur when JVM heap memory approaches the circuit breaker limit, causing Elasticsearch to reject requests with HTTP 429.
applies_to:
  stack:
products:
  - id: elasticsearch
---

# Circuit breaker errors in {{es}} [circuit-breaker-errors]

{{es}} uses [circuit breakers](elasticsearch://reference/elasticsearch/configuration-reference/circuit-breaker-settings.md) to prevent nodes from running out of JVM heap memory. If Elasticsearch estimates an operation would exceed a circuit breaker, it stops the operation and returns an error.

By default, the [parent circuit breaker](elasticsearch://reference/elasticsearch/configuration-reference/circuit-breaker-settings.md#parent-circuit-breaker) triggers at 95% of the maximum JVM heap. To prevent errors, we recommend taking steps to reduce memory pressure if usage consistently exceeds 85%.

Watch a [video walkthrough of diagnosing circuit breaker errors](https://www.youtube.com/watch?v=k3wYlRVbMSw).

:::{include} /deploy-manage/_snippets/autoops-callout-with-ech.md
:::



## Diagnose circuit breaker errors [diagnose-circuit-breaker-errors]

### Error messages

A circuit breaker trips to prevent a request from executing in order to protect the node's stability. When a request triggers a circuit breaker, {{es}} [rejects the request](/troubleshoot/elasticsearch/rejected-requests.md) with a `429` HTTP status code error.

```js
{
  'error': {
    'type': 'circuit_breaking_exception',
    'reason': '[parent] Data too large, data for [<http_request>] would be [123848638/118.1mb], which is larger than the limit of [123273216/117.5mb], real usage: [120182112/114.6mb], new bytes reserved: [3666526/3.4mb]',
    'bytes_wanted': 123848638,
    'bytes_limit': 123273216,
    'durability': 'TRANSIENT'
  },
  'status': 429
}
```

{{es}} also writes circuit breaker errors to [`elasticsearch.log`](../../deploy-manage/monitor/logging-configuration/elasticsearch-log4j-configuration-self-managed.md). This is helpful when automated processes, such as allocation, trigger a circuit breaker.

```txt
Caused by: org.elasticsearch.common.breaker.CircuitBreakingException: [parent] Data too large, data for [<transport_request>] would be [num/numGB], which is larger than the limit of [num/numGB], usages [request=0/0b, fielddata=num/numKB, in_flight_requests=num/numGB, accounting=num/numGB]
```

### Interpret parent circuit breaker errors [interpret-parent-circuit-breaker-errors]

A parent circuit breaker error message contains the following fields:

`data for [<label>]`
:   The operation that triggered the check, for example `<http_request>` or `<transport_request>`.

`would be`
:   The estimated memory usage if {{es}} allowed the operation. This is the value that exceeded the limit.

`limit`
:   The parent circuit breaker limit, set by [`indices.breaker.total.limit`](elasticsearch://reference/elasticsearch/configuration-reference/circuit-breaker-settings.md#indices-breaker-total-limit).

`real usage`
:   Total JVM heap in use when {{es}} performed the check. This includes memory that isn't tracked by any child circuit breaker. This field appears only when `indices.breaker.total.use_real_memory` is `true` (the default).

`new bytes reserved`
:   The memory that the operation tried to reserve. This field appears only when `indices.breaker.total.use_real_memory` is `true`.

`usages`
:   The memory tracked by each child circuit breaker, multiplied by that breaker's overhead factor. These values are only a subset of the heap usage reported by `real usage`. They don't add up to it.

With `indices.breaker.total.use_real_memory` set to `true`, `would be` equals `real usage` plus `new bytes reserved`. In the earlier example, `120182112 + 3666526 = 123848638`.

If `indices.breaker.total.use_real_memory` is `false`, the parent circuit breaker only adds up the memory tracked by child circuit breakers. In that case, the message has no `real usage` or `new bytes reserved` fields, as in the log example, and `would be` is based on the `usages` values.

::::{note}
On nodes that use the G1 garbage collector, {{es}} tries to free memory before it rejects an operation. The message reports the heap usage measured before that attempt, so heap usage that you check after an error can be lower than the reported `real usage`.
::::

### Check circuit breaker statistics

To get statistics about the circuit breaker per node, use one of the following:

* You can use the [get node statistics]({{es-apis}}operation/operation-nodes-stats) API:

    ```console
    GET _nodes/stats?filter_path=nodes.*.breakers
    ```

    The response provides the following information:
    - Estimated memory used for the operation.
    - Memory limit for the circuit breaker.
    - Total number of times the circuit breaker has been triggered and prevented an out of memory error since node uptime.
    - An overhead factor: a constant by which all estimates are multiplied to produce the final estimate.
    

* {applies_to}`stack: ga 9.3` Starting with {{es}} version 9.3, you can use the [get circuit breakers statistics]({{es-apis}}operation/operation-cat-circuit-breaker) API:

    ```console
    GET /_cat/circuit_breaker/
    ```

    This API provides a concise, human-readable tabular output that is useful for quick monitoring and troubleshooting. The response includes the following information for each circuit breaker:
    - The circuit breaker name (for example, `request`, `fielddata`, `in_flight_requests`).
    - The node ID where the circuit breaker is located.
    - Estimated memory currently in use by the circuit breaker.
    - Memory limit configured for the circuit breaker.
    - Total number of times the circuit breaker has been triggered.
    - Overhead factor applied to memory estimates.

### Check JVM memory usage

If you’ve enabled Stack Monitoring, you can view JVM memory usage in {{kib}}. In the main menu, click **Stack Monitoring**. On the Stack Monitoring **Overview** page, click **Nodes**. The **JVM Heap** column lists the current memory usage for each node.

You can also use the [cat nodes API]({{es-apis}}operation/operation-cat-nodes) to get the current `heap.percent` for each node.

```console
GET _cat/nodes?v=true&h=name,node*,heap*
```

To get the JVM memory usage for each circuit breaker, use the [node stats API]({{es-apis}}operation/operation-nodes-stats).

```console
GET _nodes/stats/breaker
```

#### Compare monitored memory usage with the parent circuit breaker limit [compare-memory-usage-with-parent-limit]

With `indices.breaker.total.use_real_memory` set to `true` , the parent circuit breaker compares the total JVM heap usage measured at the time of the check, plus the newly reserved bytes, with `indices.breaker.total.limit`. This limit defaults to 95% of the maximum JVM heap. For other configurations, refer to [Parent circuit breaker settings](elasticsearch://reference/elasticsearch/configuration-reference/circuit-breaker-settings.md#parent-circuit-breaker).

A parent circuit breaker error doesn't require the memory usage that you see in monitoring to be 95% or higher:

* Heap usage changes constantly, and the value that you see in monitoring or in the cat nodes API is a sample taken at a different time than the circuit breaker check. With G1, heap usage drops sharply after each garbage collection, so a sample taken after an error can be much lower than the `real usage` in the error message.
* The JVM memory pressure metric described in [High JVM memory pressure](high-jvm-memory-pressure.md) measures the old generation pool, not total heap usage. Total heap usage also includes the young generation, so the parent circuit breaker can reject operations while JVM memory pressure is below 95%.

### Check for customized circuit breaker limits [check-customized-circuit-breaker-limits]

Customized circuit breaker limits can cause {{es}} to reject requests at lower memory usage than the defaults. If you see circuit breaker errors but memory usage looks low, check the following:

1. Identify the circuit breaker named in the error and the limit that the error reports. For example, `[parent]` or `[fielddata]`.
2. Use the [cluster get settings API]({{es-apis}}operation/operation-cluster-get-settings) to check for persistent and transient overrides:

    ```console
    GET _cluster/settings?flat_settings=true
    ```

    Look for settings that start with `indices.breaker.` in the `persistent` and `transient` sections of the response.

3. Review the circuit breaker settings in the node configuration, for example in `elasticsearch.yml`. On {{ech}}, check the [user settings](/deploy-manage/deploy/elastic-cloud/edit-stack-settings.md) of your deployment.

If a limit was lowered unintentionally, you can clear persistent and transient overrides by setting them to `null` with the [cluster update settings API]({{es-apis}}operation/operation-cluster-put-settings). {{es}} then uses the value from the node configuration, and otherwise the default value. This doesn't apply to `indices.breaker.total.use_real_memory`, which is a [static setting](/deploy-manage/stack-settings.md#static-cluster-setting) that you can only change in the node configuration.

Don't raise or reset a limit only because the monitored memory usage looks low. First find out why the limit was customized.


## Prevent circuit breaker errors [prevent-circuit-breaker-errors]

The following sections describe common causes of circuit breaker errors and how to prevent them.

### Reduce JVM memory pressure

High JVM memory pressure often causes circuit breaker errors. See [High JVM memory pressure](high-jvm-memory-pressure.md).

### Avoid using fielddata on `text` fields

For high-cardinality `text` fields, fielddata can use a large amount of JVM memory. To avoid this, {{es}} disables fielddata on `text` fields by default. If you’ve enabled fielddata and triggered the [fielddata circuit breaker](elasticsearch://reference/elasticsearch/configuration-reference/circuit-breaker-settings.md#fielddata-circuit-breaker), consider disabling it and using a `keyword` field instead. See [`fielddata` mapping parameter](elasticsearch://reference/elasticsearch/mapping-reference/text.md#fielddata-mapping-param).

A `keyword` field can still use field data cache heap through global ordinals. Aggregations on fields with many unique values can therefore trigger the fielddata circuit breaker even without fielddata enabled on `text` fields. In that case, the error message refers to `[Global Ordinals]`, for example `[fielddata] Data too large, data for [Global Ordinals]`. Refer to [Reduce field data usage](high-jvm-memory-pressure.md#reduce-jvm-memory-pressure-fielddata) and [Avoiding global ordinal loading](elasticsearch://reference/elasticsearch/mapping-reference/eager-global-ordinals.md#_avoiding_global_ordinal_loading).

### Clear the fielddata cache

If you’ve triggered the fielddata circuit breaker and can’t disable fielddata, use the [clear cache API]({{es-apis}}operation/operation-indices-clear-cache) to clear the fielddata cache. This may disrupt any in-flight searches that use fielddata.

```console
POST _cache/clear?fielddata=true
```

## Circuit breaker limitations

Circuit breakers may either directly evaluate memory usage estimates or indirectly limit operations that are likely to cause excessive memory consumption. For example, the `script` circuit breaker checks memory indirectly by rate-limiting Painless/Mustache script compilations. However, even with circuit breakers in place, nodes can still encounter out-of-memory (OOM) conditions. This can occur, for example, because:

- Circuit breaker relies on point-in-time memory usage estimations.
- Parallel operations can still exhaust heap memory even with `parent` circuit breakers enabled.
- Certain dynamic operations can quickly consume substantial memory. For example [aggregations](/explore-analyze/query-filter/aggregations.md) and [complex queries](elasticsearch://reference/query-languages/query-dsl/compound-queries.md).
- Circuit breakers protect the node's JVM heap. OOM can still trigger due to non-heap memory, for example within the compilation or thread stacks.

