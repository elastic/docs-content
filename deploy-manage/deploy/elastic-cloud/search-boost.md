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

# Allocate search capacity with search boost in {{serverless-short}}

Search boost controls how search resources are allocated to the indices and data streams in your {{es}} {{vectordb}} project, so you can balance search performance and cost. For data streams, it also determines how much recent data stays search-ready.

Search boost replaces Search Power in {{vectordb}} projects. You used to set Search Power to reserve the [search capacity](/deploy-manage/deploy/elastic-cloud/search-capacity.md) for your entire {{vectordb}} project. With search boost, you control search capacity for each index and data stream.

Every index and data stream has a boost profile through the [project defaults](#boost-project-defaults), so search boost works without setup. Create a boost profile and a boost rule only for data that needs different performance or cost.

To configure search boost for specific data:

1. [Create a boost profile](#create-a-boost-profile) that defines the boost values, and the options or phases, that you want.
2. [Create a boost rule](#create-a-rule) that assigns the profile to your indices or data streams.

To change the profile that all other data uses, refer to [Change a project default](#change-a-project-default).
<!-- TODO: remove or adjust the remaining Search Power references for {{vectordb}} projects (project-settings.md, the {{vectordb}} billing page, the AutoOps Search Tier view, and the {{vectordb}} overview and get-started pages) once the Search Power removal is scheduled. -->

## Before you begin

Editing boost settings requires {{es}} privileges.
<!-- TODO: list the specific {{es}} and {{kib}} privileges needed to view and to edit boost profiles and rules, and how to grant them in serverless custom roles. -->

## Manage boost profiles [boost-profiles]

A boost profile is a named set of search performance settings that you can assign to indices or data streams with a [boost rule](#boost-rules). A profile has no effect until a rule assigns it.

Every profile is either an index profile or a data stream profile. You set the type when you create the profile, and you can't change it afterward. Index profiles apply to regular indices, including time series indices that aren't part of a data stream. All data in an index is always search-ready. Data stream profiles apply to data streams, and the max age of their **Recent** and **Standard** phases controls how much data stays search-ready.

### Create a boost profile

You can create a boost profile in {{kib}} or through the API.

::::{tab-set}
:group: boost-interface

:::{tab-item} Kibana
:sync: kibana

The **Boost profiles** tab in **{{index-manage-app}}** lists the profiles in your project. To create a profile:

1. Go to **{{index-manage-app}}** using the navigation menu or the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).
2. Open the **Boost profiles** tab and select **Create boost profile**.
3. Enter a name, using only lowercase letters, numbers, hyphens, and underscores.
4. Select the type: **Indices** or **Data streams**. You can't change the type later.
5. Set the boost values. Values range from 0 to 5,000. For a data stream profile, you set them for each phase, as described in the next step.

    * **Min boost**: the baseline search resources that are always kept ready for the data. Set a higher min boost for data that must stay responsive.
    * **Max boost**: the most resources the profile adds as search load increases. It must be at least the min boost. Set a lower max boost to limit the resources, and indirectly the cost, for data that you search less often.

    The baseline that you keep ready with min boost affects your search charges. For how search is billed, refer to [](/deploy-manage/cloud-organization/billing/vector-database-billing-dimensions.md).
    <!-- TODO: describe precisely how boost interacts with reserved capacity and active storage in {{vectordb}} billing. -->
6. Set the options for the profile type.

    * **Index profiles** have these options:
        <!-- TODO: add back when the One extra copy option is available.
        * **One extra copy**: keeps an additional copy of the data, so search isn't affected if one copy becomes unavailable.
        -->
        * **Prewarm**: loads data into cache ahead of time, so the first query doesn't wait. Cached data can still be evicted unless it is also pinned.
        * **Pinned**: keeps cached data from being evicted.
    * **Data stream profiles** set min boost and max boost for each of three phases, based on the age of the data. All three phases are required:
        * **Recent**: the newest data, up to the phase's max age.
        * **Standard**: data older than Recent, up to the phase's max age.
        * **Background**: all older data. This phase has no max age.

    For example, with a Recent max age of 1 day and a Standard max age of 7 days, the Recent boost applies to the last day of data, the Standard boost to days 2 through 7, and the Background boost to everything older.
7. Select **Save**, or select **Save and create rule** to assign the profile right away.
:::

:::{tab-item} API
:sync: api

<!-- TODO: add API request examples for creating an index profile and a data stream profile, and link to the API reference once it's available. -->
API instructions for creating a boost profile are coming soon.
:::

::::

You can edit a boost profile that you created, but you can't change its type. If a profile that you edit is already used by boost rules, the change applies to all the indices or data streams that match those rules.

### Delete a profile

Deleting a profile also deletes the boost rules that use it. The indices or data streams those rules matched fall back to the next matching rule and its profile. You can't undo this action.

You can delete a boost profile in {{kib}} or through the API.

::::{tab-set}
:group: boost-interface

:::{tab-item} Kibana
:sync: kibana

Delete the profile from the **Boost profiles** tab in **{{index-manage-app}}**.
<!-- TODO: add the Kibana steps for deleting a profile. -->
:::

:::{tab-item} API
:sync: api

<!-- TODO: add an API request example for deleting a boost profile, and link to the API reference once it's available. -->
API instructions for deleting a boost profile are coming soon.
:::

::::

## Boost rules [boost-rules]

<!-- TODO: ask the SME how boost rules and index templates relate. The source said "Boost rules are independent of index templates" without explanation. Confirm whether you can set a boost profile in an index template, whether a template change affects the rule that applies to an index, and whether new indices that a template creates are matched by existing rules (for example, by a pattern). Then document the answer where users create rules. -->

A boost rule assigns a boost profile to indices or data streams. When several rules match the same index or data stream, the rule with the highest priority applies. Data that no other rule matches uses the [project default](#boost-project-defaults), because the default rule matches everything at priority 0.

If two matching rules have the same priority, the result depends on additional criteria. To avoid this, give overlapping rules different priorities, and give your own rules a priority above 0 so they take precedence over the defaults.

For example, a project has these rules:

| Rule | Matches | Priority | Profile |
| --- | --- | --- | --- |
| `_default-indices` | `*` | 0 | `_performant` |
| `storefront-catalogs` | `catalog-*` | 10 | `storefront-search` |

The index `catalog-2026-fall` matches both rules. `storefront-catalogs` has the higher priority, so it uses `storefront-search`. An index named `orders` matches only the default rule, so it uses `_performant`.

### Create a rule

You can create a boost rule in {{kib}} or through the API.

::::{tab-set}
:group: boost-interface

:::{tab-item} Kibana
:sync: kibana

The **Boost rules** tab in **{{index-manage-app}}** lists the rules in your project, including the default rules. **{{index-manage-app}}** also shows the boost rule that applies to each index and data stream.
<!-- TODO: confirm where in the Indices and Data Streams views the applied boost rule is shown. -->

To create a rule:

1. Go to **{{index-manage-app}}** using the navigation menu or the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).
2. Open the **Boost rules** tab and select **Create boost rule**.
3. Select a boost profile. To make a new one, select **Create profile**. The type of the profile, indices or data streams, determines the type of the rule.
4. Select the data that the rule applies to. Select individual indices or data streams, or enter one index pattern, such as `catalog-*`. A rule can't use more than one pattern or combine a pattern with individual selections.
5. Set the priority. A higher number means a higher priority, and the default is 0. When several rules match the same data, the rule with the highest priority applies. For more information, refer to [](#boost-rules).
6. Save the rule.
:::

:::{tab-item} API
:sync: api

<!-- TODO: add API request examples for creating a boost rule that uses a selection and a boost rule that uses an index pattern, and link to the API reference once it's available. -->
API instructions for creating a boost rule are coming soon.
:::

::::

You can edit a boost rule to change its profile, the indices or data streams it matches, or its priority. Saving applies the change to the matching data. You can't change the type of a rule after you create it, so you can change its profile only to another profile of the same type.

### Delete a rule

When you delete a rule, the affected indices or data streams fall back to the next matching rule and its boost profile. The profile that the rule used isn't deleted. You can't undo this action.

You can delete a boost rule in {{kib}} or through the API.

::::{tab-set}
:group: boost-interface

:::{tab-item} Kibana
:sync: kibana

The confirmation lists each affected index or data stream and what it will use instead.
<!-- TODO: add the Kibana steps for deleting a rule. -->
:::

:::{tab-item} API
:sync: api

<!-- TODO: add an API request example for deleting a boost rule, and link to the API reference once it's available. -->
API instructions for deleting a boost rule are coming soon.
:::

::::

## Project defaults [boost-project-defaults]

Every project has two default rules, one for indices and one for data streams, so every index and data stream always has a boost profile. Indices and data streams use the default unless a boost rule assigns them a different profile.

The default rules appear in the **Boost rules** list. They match all indices or data streams (the `*` pattern) at priority 0. You can't change the pattern or the priority of a default rule. You can change which boost profile it uses, and that change applies across your project.

### Change a project default

You can change a project default in {{kib}} or through the API.

::::{tab-set}
:group: boost-interface

:::{tab-item} Kibana
:sync: kibana

1. Go to **{{index-manage-app}}** using the navigation menu or the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).
2. Edit the default for indices or the default for data streams.
3. Select the profile that the default uses.

    * **For indices**, choose an Elastic-provided profile or a custom index profile that you created:
        * **On-demand**: lowest cost. Query latency is more variable, and maximum throughput is limited, especially during spikes.
        * **Performant** (default): consistently low average latency, scaling to high query throughput as load grows.
        * **High availability**: consistent low query latency from steady baseline to peak demand, with an extra copy of your data kept ready.
    * **For data streams**, choose 1 day, 3 days, or 7 days, or a custom data stream profile that you created. The default determines how much recent data stays search-ready. Older data remains searchable, with more variable performance.

    <!-- TODO: confirm that these Elastic-provided profiles and their descriptions are the same in {{vectordb}} projects. -->

    The Elastic-provided profiles also appear in the **Boost profiles** tab, but you can't edit or delete them.
4. Review the changes, and then save.
:::

:::{tab-item} API
:sync: api

<!-- TODO: add an API request example for changing the profile that a default rule uses, and link to the API reference once it's available. -->
API instructions for changing a project default are coming soon.
:::

::::

To use settings other than these presets, [create a custom boost profile](#create-a-boost-profile) and select it for the default rule.

## Related pages

* [](/deploy-manage/deploy/elastic-cloud/search-capacity.md): Learn how search capacity works across {{serverless-short}} projects.
* [](/deploy-manage/cloud-organization/billing/vector-database-billing-dimensions.md): Learn how {{vectordb}} projects are billed.
* [](/deploy-manage/monitor/autoops/search-tier-view-autoops-serverless.md): Monitor your project's search capacity in AutoOps.
* [](/manage-data/data-store/perform-index-operations.md): Manage your indices and data streams in {{kib}} using **{{index-manage-app}}**.
* [](/manage-data/data-store/data-streams.md): Learn how data streams work.
* [](/deploy-manage/deploy/elastic-cloud/project-settings.md): Learn about the project-wide settings that you manage from the {{ecloud}} console.
