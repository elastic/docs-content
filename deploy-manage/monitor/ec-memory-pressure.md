---
mapped_pages:
  - https://www.elastic.co/guide/en/cloud/current/ec-memory-pressure.html
  - https://www.elastic.co/guide/en/cloud-heroku/current/ech-memory-pressure.html
applies_to:
  deployment:
    ess: all
    ece: all
products:
  - id: cloud-hosted
---

# JVM memory pressure indicator [ec-memory-pressure]

In addition to the more detailed [cluster performance metrics](/deploy-manage/monitor/stack-monitoring.md), {{ech}} and {{ece}} also include a JVM memory pressure indicator for each node in your cluster in your deployment overview. This indicator can help you to determine when you need to upgrade to a larger cluster.

The percentage number used in the JVM memory pressure indicator is actually the fill rate of the old generation pool. For a detailed explanation of why this metric is used, refer to [Understanding memory pressure](https://www.elastic.co/blog/found-understanding-memory-pressure-indicator/).

:::{image} /deploy-manage/images/cloud-memory-pressure-indicator.png
:alt: Memory pressure indicator
:::


## JVM memory pressure levels [ec-memory-pressure-levels]

When the JVM memory pressure reaches 75%, the indicator turns red. At this level, garbage collection becomes more frequent as the memory usage increases, potentially impacting the performance of your cluster. As long as the cluster performance suits your needs, JVM memory pressure above 75% is not a problem in itself, but there is not much spare memory capacity. Review the [common causes of high JVM memory usage](#ec-memory-pressure-causes) to determine your best course of action.

With `indices.breaker.total.use_real_memory` set to `true` (the default), the [parent circuit breaker](elasticsearch://reference/elasticsearch/configuration-reference/circuit-breaker-settings.md#parent-circuit-breaker) compares the total JVM heap usage plus newly reserved bytes with its configured limit, which defaults to 95% of the maximum JVM heap. With G1, total heap usage includes young generation memory, whereas this indicator measures old generation occupancy. The parent circuit breaker can therefore reject operations while the indicator is below 95%. For more information, refer to [Circuit breaker errors](/troubleshoot/elasticsearch/circuit-breaker-errors.md).

JVM memory pressure above 95% can reduce the stability of your cluster and the integrity of your data. Unless you expect the load to drop soon, we recommend that you resize to a larger cluster before you reach this level of memory pressure. Even if you’re planning to optimize your memory usage, it is best to resize the cluster first. Resizing the cluster to increase capacity can give you more time to apply other changes, and also provides the cluster with more resource for when those changes are applied.

For more information about resizing your deployment, refer to [Customize deployment components](/deploy-manage/deploy/elastic-cloud/ec-customize-deployment-components.md) for {{ech}}, or [Resize deployment](/deploy-manage/deploy/cloud-enterprise/resize-deployment.md) for {{ece}}.

## Common causes of high JVM memory usage [ec-memory-pressure-causes]

The two most common reasons for a high JVM memory pressure reading are:

**1. Having too many shards per node**

If JVM memory pressure above 75% is a frequent occurrence, the cause is often having too many shards per node relative to the amount of available memory. You can lower the JVM memory pressure by reducing the number of shards or upgrading to a larger cluster. For guidelines, check [How to size your shards](/deploy-manage/production-guidance/optimize-performance/size-shards.md).

**2. Running expensive queries**

If JVM memory pressure above 75% happens only occasionally, this is often due to expensive queries. Queries that have a very large request size, that involve aggregations with a large volume of buckets, or that involve sorting on a non-optimized field, can all cause temporary spikes in JVM memory usage. To resolve this problem, consider optimizing your queries or upgrading to a larger cluster.

