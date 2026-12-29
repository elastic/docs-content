---
applies_to:
  serverless:
    elasticsearch: ga
    vectordb: ga
navigation_title: Indexing Tier view
products:
  - id: cloud-serverless
---

# Indexing Tier view in AutoOps for {{serverless-short}}

The **Indexing Tier** view in AutoOps for {{serverless-short}} provides visibility into your indexing activities and performance. This view helps you understand how indexing rate and latency change over time, with both high-level project summaries and detailed index-level and data stream-level breakdowns.

To get to the **Indexing Tier** view, [access AutoOps](/deploy-manage/monitor/autoops/access-autoops-for-serverless.md) in your project and then select **Indexing Tier** from the navigation menu.

## Project-level insights

The top half of the **Indexing Tier** page offers general insights at the project level.

:::{image} /deploy-manage/images/indexing-tier-project-level-features.png
:screenshot:
:alt: Screenshot showing the features in the top half of the Indexing Tier page
:::

* Use the built-in **project picker** to switch between projects. This allows you to make quick context changes without needing to navigate back to your {{ecloud}} home page to select a different project.
* Select **custom time ranges** to explore data on usage and performance charts up to the last 10 days.

  :::{include} /deploy-manage/monitor/_snippets/autoops-serverless-chart-buckets.md
  :::

* Gain insights from **performance charts** depicting indexing rate and latency trends over the selected time range.
* {applies_to}`elasticsearch:` Explore the **Ingest VCUs** chart to understand [Ingest VCU](/deploy-manage/cloud-organization/billing/elasticsearch-billing-dimensions.md#elasticsearch-billing-information-about-the-vcu-types-search-ingest-and-ml) consumption.

  Each point on the chart shows the VCU-hours consumed in a time bucket. For example, `0.17/5 min (2/h)` means that 0.17 VCU-hours were consumed in a 5-minute bucket, which is a rate of about 2 VCUs per hour. Add up the values of all the points to see how many Ingest VCU-hours count toward your costs for the selected time range, whether you're anticipating an upcoming bill or reviewing past usage.

## Index and data stream-level insights
 
The bottom half of the **Indexing Tier** page offers a more granular breakdown of index-level and data stream-level insights into indexing performance. 

:::{image} /deploy-manage/images/indexing-tier-breakdown-table.png
:screenshot:
:alt: Screenshot showing an expanded row in the Data Streams table on the bottom half of the Indexing Tier page
:::

A table lists all of your indices and data streams, with each row providing the following information:
* The **number of documents** in the index or data stream.
* The latest **indexing rate** in the selected time range.
* The latest **indexing latency** in the selected time range.
* The timestamp of the **last indexing operation** on the index or data stream.

Using this table, you can detect which of your indices or data streams is currently being ingested and at what rate and latency. This helps you identify which indices have a high [ingestion load](https://www.elastic.co/search-labs/blog/elasticsearch-ingest-autoscaling#ingestion-load), so that you can deduce where that load is coming from and manage it accordingly.

For historical analysis, you can also expand each row to reveal performance trends over time. These help you detect patterns or anomalies in indexing performance for each index and data stream individually.

This table is interactive and can be:

* filtered by index or data stream name.
* sorted by index or data stream name, documents count, indexing rate, indexing latency, or last indexing time.
* paginated to handle large sets of indices or data streams.

## Factors affecting indexing performance
The **Indexing Tier** view shows how your project's indexing rate and latency change over time. This section explains what might cause those changes so you can manage your indexing workload.

{applies_to}`elasticsearch:` On {{es-serverless}} projects, indexing performance is tied to [autoscaling](/deploy-manage/autoscaling.md) which depends on your [ingest rate](#indexing-rate), the [complexity](#indexing-latency) of your data, and the [number of indices](#index-count) in your project. Each index adds to [ingest VCU consumption](/deploy-manage/cloud-organization/billing/elasticsearch-billing-dimensions.md#elasticsearch-billing-information-about-the-vcu-types-search-ingest-and-ml), even when your ingest rate is unchanged. When your project scales up, more ingest VCUs are consumed, and when it scales down, fewer are consumed. When no data is being indexed, the indexing tier scales down to zero (with some [exceptions](https://www.elastic.co/search-labs/blog/elasticsearch-serverless-pricing-vcus-ecus#minimum-ingest-vcus)).

### Indexing rate
A higher indexing rate leads to a larger [ingestion load](https://www.elastic.co/search-labs/blog/elasticsearch-ingest-autoscaling#ingestion-load). A lower indexing rate reduces that load.

The indexing rate on your project can increase for many different reasons, such as when more clients start issuing indexing requests at the same time, or when you have [transforms](/explore-analyze/transforms.md) scheduled to run too frequently.

When that happens, the indexing tier tries to respond to all requests as quickly as possible, but might not be able to serve them all with the currently allocated resources. As a result, indexing requests start backing up in the queue and indexing latency starts rising.

{applies_to}`elasticsearch:` The ingestion load can eventually trigger upscaling of the indexing tier, causing ingest VCUs to be consumed at a higher rate. A smaller indexing load means fewer ingest VCUs being consumed.

### Indexing latency

Indexing latency can increase even when the indexing rate stays steady, for example when computationally heavy indexing requests run for several minutes and prevent the tier from serving newer requests.

A number of things could cause this:

* You might have a lot of small indices (less than 1GB) that are creating computational overhead
* Indexed documents might need to be processed by resource-intensive ingest pipelines, such as pipelines with complex grok patterns or inference requirements
* Transforms might be running on large amounts of data
* Index mappings might be inefficient or they might be defining too many fields, causing higher memory consumption

As a result, the indexing tier slowly becomes saturated and the new indexing requests get queued up waiting for the long-running ones to complete.

{applies_to}`elasticsearch:` This increase in indexing latency can trigger upscaling and increase your ingest VCU consumption. Low indexing latency means downscaling and decreased ingest VCU consumption.

### Index count

Every index in your project carries some resource overhead, so the number of indices can affect indexing performance independently of your indexing rate. A project with a large number of small indices can use more resources than one that stores the same data in fewer, larger indices.

{applies_to}`elasticsearch:` On {{es-serverless}} projects, a small amount of memory is allocated for every index, so a high index count can increase ingest VCU consumption even when your ingest rate is unchanged. If your project has thousands of indices, some ingest resources stay allocated even when no data is being indexed, so that the project can still respond to indexing requests.

To reduce this overhead, refer to [indexing strategies](/deploy-manage/cloud-organization/billing/elasticsearch-billing-dimensions.md#elasticsearch-billing-indexing-strategies).


:::{admonition} Coming soon to AutoOps
We plan to display long-running indexing requests in the **Indexing Tier** view so that you can learn which requests are causing increased indexing latency and improve their performance.
:::