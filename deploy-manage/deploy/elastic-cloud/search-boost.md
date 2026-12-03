---
navigation_title: Search boost
applies_to:
  serverless:
    vectordb: ga
products:
  - id: cloud-serverless
  - id: serverless-vector-database
description: Use search boost to control how search resources are allocated to the indices and data streams in your Elasticsearch Vector Database project, so you can balance search performance and cost.
type: overview
---

# Control search performance and cost with search boost

Search boost controls how search resources are allocated to the indices and data streams in your {{es}} {{vectordb}} project, so you can balance search performance and cost. It also determines how much of your data stays search-ready, which means kept in cache for fast search.

Most of your data can run on the project-wide defaults. For the indices and data streams that need more or less search capacity, you create a boost profile and apply it with a boost rule. For data streams, you can also choose how much recent data stays fast to search.

Search boost is how you scale search capacity in {{vectordb}} projects. You manage it in {{kib}}, per index and data stream, rather than as a project-wide setting in the {{ecloud}} console.

<!-- TODO: remove or adjust the remaining Search Power references for {{vectordb}} projects (project-settings.md, the {{vectordb}} billing page, the AutoOps Search Tier view, and the {{vectordb}} overview and get-started pages) once the Search Power removal is scheduled. -->

## How search boost relates to search capacity [boost-search-capacity]

Your data is stored in the [Search AI Lake](https://www.elastic.co/cloud/serverless/search-ai-lake). A cache layer on top of that storage holds the data that is [search-ready](/deploy-manage/deploy/elastic-cloud/project-settings.md#elasticsearch-manage-project-search-ai-lake-settings), so it is fast to search. Search boost decides, for each index and data stream, how much search capacity is kept ready and how much of the data is kept in that cache layer.

Because boost sets the baseline capacity kept ready for each index and data stream, it directly affects the search charges for your project. For how search capacity is billed, refer to [](/deploy-manage/cloud-organization/billing/vector-database-billing-dimensions.md).

For the concepts that apply to every {{serverless-short}} project type, such as the search tier, search-ready data, and VCUs, refer to [](/deploy-manage/deploy/elastic-cloud/search-capacity.md).
<!-- TODO: describe precisely how boost interacts with reserved capacity and active storage in {{vectordb}} billing. -->

## Why use search boost

Targeted performance controls
:   Run most of your data on the project-wide defaults. Give the indices and data streams that need more (or less) search capacity their own boost profile, and for data streams, choose how much recent data stays fast to search.

Predictable performance and spend
:   Keep critical data responsive and spend less on data that you search less often. Set project-wide defaults for indices and data streams, then use boost rules to give specific indices or data streams their own boost profile, including how many search resources are kept ready and how much of each data stream stays search-ready.

## Overview

Boost is a relative value, not a unit of measure. Higher boost lets your project handle more queries, and lower boost costs less. A higher boost doesn't necessarily lower the query latency.

Search boost has three parts:

| Part | What it does |
| --- | --- |
| Boost profile | A named set of search performance settings. There are separate profiles for indices and for data streams. |
| Boost rule | Assigns a boost profile to specific indices or data streams, by name or by index pattern. |
| Default rules | Two rules that every project has, one for indices and one for data streams. They apply to any data that no other rule matches. |

Because every project has default rules, search boost is always on. You only create profiles and rules when some of your data needs different settings from the project default.

### Where to find it

In {{kib}}, open **{{index-manage-app}}**. The **Boost profiles** and **Boost rules** tabs list the profiles and rules in your project, including the {{es}}-provided profiles and the default rules. **{{index-manage-app}}** also shows the boost rule that applies to each index and data stream.
<!-- TODO: confirm where in the Indices and Data Streams views the applied boost rule is shown. -->

### Requirements

Editing boost settings requires {{es}} privileges.
<!-- TODO: list the specific {{es}} and {{kib}} privileges needed to view and to edit boost profiles and rules, and how to grant them in serverless custom roles. -->

## Project defaults [boost-project-defaults]

Every project has two default rules, one for indices and one for data streams, so every index and data stream always has a boost profile. Indices and data streams use the default unless a boost rule assigns them a different profile.

The default rules match all indices or data streams (the `*` pattern) at priority 0. You can't change the pattern or the priority of a default rule. You can change which boost profile it uses, and that change applies across your project.

### Defaults for indices

Choose one of the {{es}}-provided profiles, or use a custom boost profile that you created.

<!-- TODO: confirm that these {{es}}-provided profiles and their descriptions are the same in {{vectordb}} projects. -->

| Option | What it provides |
| --- | --- |
| On-demand | Lowest cost. Query latency is more variable, and maximum throughput is limited, especially during spikes. |
| Performant (default) | Consistently low average latency, scaling to high query throughput as load grows. |
| High availability | Consistent low query latency from steady baseline to peak demand, with an extra copy of your data kept ready. |
| Custom boost profile | A boost profile you created. Only profiles for indices are listed. |

### Defaults for data streams

For data streams, the default also determines how much recent data stays search-ready. Choose 1 day, 3 days, or 7 days, or select a custom boost profile for data streams. Older data remains searchable, with more variable performance.

### Change a project default

1. In {{kib}}, open **{{index-manage-app}}**.
2. Edit the default for indices or the default for data streams.
3. Select an {{es}}-provided option or a custom boost profile.
4. Review the changes, and then save.

The {{es}}-provided profiles can't be edited. To use settings other than the presets, create a custom boost profile and select it for the default rule.

## Boost profiles [boost-profiles]

A boost profile is a named set of search performance settings that you can assign to indices or data streams with a boost rule. A profile has no effect until a rule assigns it.

Every profile is either an index profile or a data stream profile. You set the type when you create the profile, and you can't change it afterward.

| | Index profile | Data stream profile |
| --- | --- | --- |
| Applies to | Regular indices, including time series indices that aren't part of a data stream | Data streams |
| Boost settings | One min boost and one max boost | A min boost and a max boost for each of three phases |
| Search-ready data | All index data is always search-ready | Controlled by the max age of the Recent and Standard phases |
| Extra options | One extra copy, Prewarm, and Pinned | None |

### Boost settings

Min boost
:   The baseline search capacity kept ready.

Max boost
:   The most capacity the profile adds as search load increases. It must be at least the min boost.

Values range from 0 to 5,000. Higher values handle more queries, and lower values cost less. A lower max boost caps the resources, and indirectly the cost, for the data the profile applies to.

### Index profile options

| Option | What it does |
| --- | --- |
| One extra copy | Keeps an additional copy of the data, so search isn't affected if one copy becomes unavailable. |
| Prewarm | Loads data into cache ahead of time, so the first query doesn't wait. Cached data can still be evicted unless it is also pinned. |
| Pinned | Keeps cached data from being evicted. |

### Data stream phases

A data stream profile sets boost for three phases, based on the age of the data. All three phases are required.

| Phase | Data it covers | Settings |
| --- | --- | --- |
| Recent | The newest data, up to the phase's max age | Min boost, max boost, max age |
| Standard | Data older than Recent, up to the phase's max age | Min boost, max boost, max age |
| Background | All older data | Min boost, max boost |

For example, a profile with a Recent max age of 1 day and a Standard max age of 7 days applies the Recent boost to the last day of data, the Standard boost to days 2 through 7, and the Background boost to everything older.

### {{es}}-provided profiles

The **Boost profiles** tab includes {{es}}-provided profiles that match the project default options. They are shown for reference and can't be edited or deleted. Profiles that you create are custom profiles.

### Create a profile

1. In **{{index-manage-app}}**, open the **Boost profiles** tab and select **Create boost profile**.
2. Enter a name, using only lowercase letters, numbers, hyphens, and underscores.
3. Select the type: **Indices** or **Data streams**.
4. Set the boost values, and then the options or phases for that type.
5. Select **Save**, or select **Save and create rule** to assign the profile right away.

### Edit a profile

If boost rules already use the profile, the confirmation lists the affected indices or data streams and the rule each one uses. Select **Save** to update the profile for all of them. Select **Save as new** to keep the existing profile as it is and save your changes as a separate profile.

### Delete a profile

Deleting a profile also deletes the boost rules that use it. The indices or data streams those rules matched fall back to the next matching rule and its profile. You can't undo this action.

## Boost rules [boost-rules]

A boost rule assigns a boost profile to indices or data streams. If more than one rule matches, the rule with the highest priority outranks the others. Data that no other rule matches uses the project default.

Each rule has three settings:

Boost profile
:   The profile to assign.

Indices or data streams
:   The data the rule applies to. Select individual indices or data streams, or enter one index pattern, such as `catalog-*`. A rule can't use more than one pattern or combine a pattern with individual selections.

Priority
:   A number that decides which rule applies when several match. A higher number means a higher priority. The default is 0.

A rule's type, indices or data streams, comes from its profile and can't be changed after you create the rule. When you edit a rule, you can change the profile only to another profile of the same type.

Boost rules are independent of index templates.

### How rules are resolved [boost-rule-resolution]

1. {{es}} finds every rule that matches the index or data stream.
2. The matching rule with the highest priority outranks the rest, and its profile applies.
3. If no other rule matches, the default rule applies.

If two matching rules have the same priority, the result depends on additional criteria, so give overlapping rules different priorities.

For example, a project has these rules:

| Rule | Matches | Priority | Profile |
| --- | --- | --- | --- |
| `_default-indices` | `*` | 0 | `_performant` |
| `storefront-catalogs` | `catalog-*` | 10 | `storefront-search` |

The index `catalog-2026-fall` matches both rules. `storefront-catalogs` has the higher priority, so it uses `storefront-search`. An index named `orders` matches only the default rule, so it uses `_performant`.

### Default rules

The default rules appear in the **Boost rules** list. You can change the profile that a default rule uses, but not its pattern or its priority. To change it, follow the steps in [Change a project default](#change-a-project-default).

### Create a rule

1. In **{{index-manage-app}}**, open the **Boost rules** tab and select **Create boost rule**.
2. Select a boost profile. To make a new one, select **Create profile**.
3. Select the indices or data streams, or enter an index pattern.
4. Set the priority.
5. Save the rule.

### Edit a rule

You can change the profile, the matching indices or data streams, and the priority. Only profiles of the same type as the rule are listed. Saving applies the change to the matching data.

### Delete a rule

When you delete a rule, the affected indices or data streams fall back to the next matching rule and its boost profile. The confirmation lists each one and what it will use instead. The profile that the rule used isn't deleted. You can't undo this action.

## Examples

Most projects can run on the defaults. Create profiles and rules when different data has different search needs.

### Example: one project, two kinds of data

A store has a `products` index that shoppers search all day, and a `clicks-*` data stream that analysts query mostly for the last day. The values in this example are illustrative. Adjust them to your workload.

<!-- TODO: confirm the illustrative boost values for the data stream profile. -->

**Step 1: Create the boost profiles**

1. In **{{index-manage-app}}**, open the **Boost profiles** tab and select **Create boost profile**.
2. Create an index profile:

    * Name: `products-priority`
    * Type: **Indices**
    * Min boost: `2`. Set the max boost to at least the min boost.
    * Options: turn on **Prewarm** and **Pinned**.

    Select **Save**.
3. Create a data stream profile:

    * Name: `clicks-recent-fast`
    * Type: **Data streams**
    * Recent phase: min boost `2`, max boost `4`, max age `1 day`
    * Standard phase: min boost `1`, max boost `2`, max age `7 days`
    * Background phase: min boost `1`, max boost `1`

    Select **Save**.

**Step 2: Create the boost rules**

1. Open the **Boost rules** tab and select **Create boost rule**.
2. Create the rule for the index:

    * Boost profile: `products-priority`
    * Indices: `products`
    * Priority: `10`

    Save the rule.
3. Create the rule for the data stream:

    * Boost profile: `clicks-recent-fast`
    * Data streams: the pattern `clicks-*`
    * Priority: `10`

    Save the rule.

Every other index and data stream stays on the project defaults. The product catalog stays fast and ready in cache, dashboards on yesterday's clicks stay responsive, and the rest of the project keeps the default settings.

### More use cases

The values in the following table are illustrative. Adjust them to your workload.

| Goal | Profile settings | Rule |
| --- | --- | --- |
| Keep a product catalog fast and limit spend on a rarely searched archive | Catalog profile: min boost 2, Prewarm and Pinned on. Archive profile: min boost 1, max boost 1. | One rule for `products`, one for `archive`. |
| Make sure a small lookup index never waits on a cold cache | Min boost 1, Prewarm and Pinned on. | A rule for the index, such as `synonyms`. |
| Keep search available if a copy of a production index becomes unavailable | One extra copy on. Boost stays at the values you need. | A rule for the production index. |
| Add capacity for a campaign, then return to normal | A profile with a higher min boost, such as 4, and Prewarm on. | A rule for the campaign index. When the campaign ends, delete the rule. |
| Make recent data faster than older data in a data stream | Recent phase with a higher boost and a max age of 1 day. Standard and Background at lower boost. | A rule for the data stream, such as `events-*`. |
| Stop a low-value data stream from scaling | Max boost of 1 in every phase. | A rule for the data stream, such as `debug-logs-*`. |

## Related pages

* [](/deploy-manage/deploy/elastic-cloud/search-capacity.md): Learn how search capacity works across {{serverless-short}} projects.
* [](/deploy-manage/cloud-organization/billing/vector-database-billing-dimensions.md): Learn how {{vectordb}} projects are billed.
* [](/deploy-manage/monitor/autoops/search-tier-view-autoops-serverless.md): Monitor your project's search capacity in AutoOps.
* [](/manage-data/data-store/perform-index-operations.md): Manage your indices and data streams in {{kib}} using **{{index-manage-app}}**.
* [](/manage-data/data-store/data-streams.md): Learn how data streams work.
* [](/deploy-manage/deploy/elastic-cloud/project-settings.md): Learn about the project-wide settings that you manage from the {{ecloud}} console.
