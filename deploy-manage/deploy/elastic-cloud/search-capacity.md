---
navigation_title: Search capacity
applies_to:
  serverless: ga
products:
  - id: cloud-serverless
description: Understand what search capacity is in Elastic Cloud Serverless projects, what determines it for each project type, how to monitor it, how it affects cost, and when to adjust it.
type: overview
---

# Search capacity in {{serverless-short}} projects

Search capacity is made up of the compute and cache resources that {{serverless-short}} keeps ready to run your searches. It determines how fast your queries return and how many can run at the same time. In some project types, it's also a billing component.

In {{serverless-full}}, you don't size nodes or pick hardware. Instead, {{serverless-short}} provisions the resources, and depending on your project type, you can choose settings that influence capacity. This page explains the concepts that apply to every project type, compares how each project type determines search capacity, and links to the pages that document each project type in detail.

:::{note}
Search capacity is separate from indexing capacity. {{serverless-short}} separates search from indexing, so the two use different resources, are driven by different factors, and are billed as different VCU types.
:::

## Search capacity concepts [search-capacity-concepts]

{{serverless-short}} is built on the [Search AI Lake](https://www.elastic.co/cloud/serverless/search-ai-lake) architecture, which separates storage from compute. Your data lives in durable object storage, and indexing and search run on separate tiers that scale independently. The search tier doesn't hold your data permanently. It reads from object storage through a cache on local disk.

Search capacity is the size of the search tier: how much compute and cache {{serverless-short}} provisions to run your searches. The following terms describe what the search tier is, what it needs to hold, what puts demand on it, and how its size is measured:

The search tier
:   The compute that runs your search queries, together with its cache. {{serverless-short}} adds and removes search resources as your project's needs change.

Search-ready data
:   The data held in the search tier's cache layer on fast local storage. Searches on search-ready data are fastest. Older data stays searchable in object storage, but queries on it can be slower and use more capacity. The more search-ready data you have, the more cache the search tier needs.

Search load
:   The demand that active searches place on the search tier. It grows with the number of searches per second, the complexity of each search, and how much of your data each search has to scan. The higher the load, the more compute the search tier needs.

Virtual compute units (VCUs)
:   The unit that measures search capacity in {{es-serverless}} projects. Each VCU represents a fraction of RAM, CPU, and local disk for caching. VCUs are allocated in steps rather than continuously, so a change in workload doesn't always change how many VCUs your project uses.

{{serverless-short}} sizes the search tier based on the volume of search-ready data and the search load. How much each one influences it depends on your project type. Depending on your project type, you can control how much data is search-ready and how much capacity is kept ready as a baseline. The next sections explain what you can adjust and which controls your project type gives you.

## What determines search capacity [search-capacity-by-project-type]

To balance search performance and cost, you can influence certain aspects of search capacity. Each one trades speed and headroom against cost. Depending on your project type, you can set some of them yourself, and {{serverless-short}} manages the rest for you.

The aspects of search capacity that you can influence are:

* **Baseline capacity:** How many search resources are kept ready so that your data stays queryable, even when no one is searching. A higher baseline gives you more headroom for queries and costs more.
* **Search-ready data:** How much of your data is kept in the cache layer for fast search. A larger search-ready volume speeds up searches on more of your data, but needs more baseline capacity and costs more.
* **Floor under capacity:** A lower bound that capacity doesn't drop below, regardless of load. Use it when you expect traffic to increase and want capacity provisioned in advance. You pay for the floor even when the project is idle.


How you influence search capacity depends on your project type. The following sections describe, for each project type, which of the aspects you can adjust, how capacity is measured, and what to do if you need more.

<!-- TODO: when search boost becomes available in {{es-serverless}} projects, replace the Search Power and Search Boost Window descriptions in that section with search boost. -->

### {{es-serverless}} projects [search-capacity-elasticsearch]

In {{es-serverless}} projects, you control search capacity with project settings that apply to the whole project. [Search Power](/deploy-manage/deploy/elastic-cloud/project-settings.md#elasticsearch-manage-project-search-power-settings) sets the baseline resources kept ready for your data. It also sets the maximum amount of resources that {{serverless-short}} can allocate under high search load, so capacity scales automatically with your workload up to that limit.

All of your non-time series data is search-ready, along with the time series data inside the [Search Boost Window](/deploy-manage/deploy/elastic-cloud/project-settings.md#elasticsearch-search-boost-window). To set a minimum level that capacity never drops below, for example ahead of an expected increase in traffic, use [Minimum Search VCUs](/deploy-manage/deploy/elastic-cloud/project-settings.md#minimum-search-vcus).

Search capacity is measured in Search VCUs, which are a [billing dimension](/deploy-manage/cloud-organization/billing/elasticsearch-billing-dimensions.md). You aren't charged per search request. Search VCUs follow the compute resources needed for your searchable data, search load, and performance.

### {{es}} {{vectordb}} projects [search-capacity-vectordb]

<!-- TODO: confirm this section with engineering: whether capacity scales with query load up to the max boost, and how the Elastic-provided profiles map to capacity. -->

In {{es}} {{vectordb}} projects, you control search capacity with [search boost](/deploy-manage/deploy/elastic-cloud/search-boost.md), per index and data stream. Project-wide defaults cover all of your data, and [boost rules](/deploy-manage/deploy/elastic-cloud/search-boost.md#boost-rules) give specific indices and data streams their own [boost profile](/deploy-manage/deploy/elastic-cloud/search-boost.md#boost-profiles).

The min boost of a profile sets the baseline capacity kept ready, so there's no separate floor setting. The max boost sets the most capacity the profile adds as search load increases. Boost is a relative value, not a unit of measure.

<!-- TODO: confirm and describe precisely how boost affects {{vectordb}} search charges, and whether running more queries changes them. -->

Search charges follow the capacity that your boost profiles keep ready and your project's active storage. For more information, refer to [](/deploy-manage/cloud-organization/billing/vector-database-billing-dimensions.md).

### {{obs-serverless}} projects [search-capacity-observability]

In {{obs-serverless}} projects, you don't configure search capacity. {{serverless-short}} sizes it automatically based on the volume of search-ready data, which is the data from the most recent day. Capacity doesn't scale up when query load increases, so everything that queries your project shares the same capacity.

{{obs-serverless}} projects are billed for the data you ingest and retain, not for search capacity. Refer to [](/deploy-manage/cloud-organization/billing/elastic-observability-billing-dimensions.md).

Because capacity is shared and doesn't scale with load, heavy searches, such as rules that run often or dashboards with wide time ranges, can slow down or time out other searches. To learn what adds the most load and how to reduce it, refer to [](/troubleshoot/observability/search-capacity.md). If you need more capacity, or want more than the most recent day of data to be search-ready, [contact Elastic Support](/troubleshoot/index.md#contact-us).

### {{sec-serverless}} projects [search-capacity-security]

In {{sec-serverless}} projects, you don't configure search capacity. {{serverless-short}} sizes it automatically based on the volume of search-ready data, which is the data from the most recent day. Capacity doesn't scale up when query load increases, so everything that queries your project, including detection rules, shares the same capacity.

{{sec-serverless}} projects are billed for the data you ingest and retain, not for search capacity. Refer to [](/deploy-manage/cloud-organization/billing/security-billing-dimensions.md).

Because capacity is shared and doesn't scale with load, running many detection rules, running them often, or looking back over long time ranges can cause rules to slow down, time out, or fail, and you can miss alerts. To learn what adds the most load and how to keep rules running on time, refer to [](/solutions/security/detect-and-alert/plan-rule-performance.md). If you need more capacity, or want more than the most recent day of data to be search-ready, [contact Elastic Support](/troubleshoot/index.md#contact-us).

## Monitor your search capacity [search-capacity-monitor]

{applies_to}`elasticsearch:` {applies_to}`vectordb:` Use the **Search Tier** view in AutoOps to see how your project uses search capacity over time. It charts Search VCU consumption in {{es-serverless}} projects and reserved search capacity in {{vectordb}} projects, alongside search rate and latency, with a breakdown by index and data stream to show where search load comes from. Refer to [](/deploy-manage/monitor/autoops/search-tier-view-autoops-serverless.md).

{applies_to}`elasticsearch:` If your Search VCU consumption changes and you want to understand why, refer to [Factors affecting search VCU consumption](/deploy-manage/monitor/autoops/search-tier-view-autoops-serverless.md#factors-affecting-search-vcu-consumption). 

{applies_to}`observability:` {applies_to}`security:` In {{obs-serverless}} and {{sec-serverless}} projects, signs that you're running out of search capacity include failed rule runs, request timeouts, and slower queries in Discover and on dashboards.

<!-- TODO: confirm how the Search Tier view reflects boost changes in {{vectordb}} projects. -->
<!-- TODO: consider moving the content of "Factors affecting search VCU consumption" from the AutoOps Search Tier view page into this page, and linking back from AutoOps. -->

## When to adjust search capacity [search-capacity-when-to-adjust]

<!-- TODO: PM and engineering to review and extend this guidance. -->

Most projects can start with the defaults. Consider changing your settings in these situations:

| Situation | What to consider |
| --- | --- |
| Searches are slow or latency varies, particularly during demand spikes. | {applies_to}`elasticsearch:` Increase Search Power. {applies_to}`vectordb:` Give the affected indices and data streams a boost profile with a higher boost. |
| You need to handle more concurrent queries. | {applies_to}`elasticsearch:` Increase Search Power, or check whether load comes from a few indices and queries that you can optimize. {applies_to}`vectordb:` Give the affected indices and data streams a boost profile with a higher boost. |
| You expect a traffic increase and want to be ready ahead of it. | {applies_to}`elasticsearch:` Set Minimum Search VCUs, ideally 30 to 60 minutes ahead of the traffic. |
| Search costs are higher than you want, and much of the cost is time series data you rarely search. | {applies_to}`elasticsearch:` Shorten the Search Boost Window, so less time series data is search-ready. {applies_to}`vectordb:` Use a data stream profile that keeps less recent data search-ready. |
| Some indices or data streams matter more than others. | {applies_to}`vectordb:` Use [search boost](/deploy-manage/deploy/elastic-cloud/search-boost.md) to give those indices and data streams their own boost profile. |
| Rules, dashboards, or SLOs time out. | {applies_to}`observability:` {applies_to}`security:` Reduce search load, for example by turning off rules you don't need, staggering schedules, and narrowing time ranges. If you need more capacity, or want more than the most recent day of data to be search-ready, contact Elastic Support. |

## Related pages

* [](/deploy-manage/cloud-organization/billing/serverless-project-billing-dimensions.md): Learn how {{serverless-short}} projects are billed and which billing dimensions apply to each project type.
* [](/deploy-manage/monitor/autoops/search-tier-view-autoops-serverless.md): Monitor your search tier and understand which factors drive Search VCU consumption.
* [](/deploy-manage/deploy/elastic-cloud/differences-from-other-elasticsearch-offerings.md#architectural-differences): Learn how {{serverless-short}} automates scaling and capacity management compared with {{ech}}.