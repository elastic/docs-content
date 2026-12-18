---
navigation_title: Explore and visualize
applies_to:
  stack: preview 9.2-9.4, ga 9.5+
  serverless:
    observability: ga
    security: ga
products:
  - id: kibana
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: cloud-serverless
  - id: elastic-stack
description: Use Discover and Lens to search, filter, and visualize case data from the case analytics indices.
---

# Explore and visualize case data [explore-case-analytics]

Case analytics data behaves like any other {{es}} data in [Discover](../discover.md) and [Lens](../visualize/lens.md), so you can inspect individual cases and build charts to spot trends. How you reach the data depends on your version.

:::::{applies-switch}

::::{applies-item} { serverless: ga, stack: ga 9.5+ }
By default, the **Read** or **All** privilege for **Cases** gives you [access to case analytics](control-case-access.md#give-analytics-access) for the spaces and solutions your role covers.

The first time anyone creates or uses a case in a space, {{kib}} creates a managed **Case Analytics** {{data-source}} for all three analytics indices.

1. Open [Discover](../discover.md) or [Lens](../visualize/lens.md).
2. Select the case data you want to explore.

   - In Discover's **{{esql}} mode**, run `FROM .cases` for case details. To see actions taken on cases, query `.cases-activity`. For attached items, query `.cases-attachments`.
   - In Discover's **[classic mode](../discover/switch-esql-mode.md#revert-to-classic-mode)** or **Lens**, select the **Case Analytics** {{data-source}}.

3. Search, filter, or visualize the fields you need. For example, if your case template has an integer field named `effort`, you can explore its values.

   - {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+, preview =9.5` In Discover's {{esql}} mode, [extract the value with `FIELD_EXTRACT`](analyze-case-fields.md#analyze-case-fields-field-extract).
   - If you're using the **Case Analytics** {{data-source}}, filter the field list by `_as_` to find typed fields such as `case.effort_as_integer`.

You can save visualizations to dashboards and use the same indices as the basis for [alerting rules](../alerting.md), like any other {{es}} data.
::::

::::{applies-item} stack: preview 9.2-9.4
1. Make sure your administrator has [turned on case analytics](case-analytics.md) and [granted you `read` and `view_index_metadata`](control-case-access.md#give-analytics-access) on the analytics indices.
2. Find the [index name for your solution and space](case-analytics-indices.md#case-analytics-indices-list). For example, `.internal.cases.observability-default` holds Observability cases in the default space.
3. Open [Discover](../discover.md) or [Lens](../visualize/lens.md).

   - In Discover's **{{esql}} mode**, replace the index name in `FROM .internal.cases.observability-default` with yours and run the query. Refer to [Query case data with {{esql}}](query-case-data-esql.md) for more examples.
   - In Discover's **[classic mode](../discover/switch-esql-mode.md#revert-to-classic-mode)** or **Lens**, [create a {{data-source}}](../find-and-organize/data-views/create-data-view.md).

     1. To include the hidden case indices, select **Show advanced settings** and turn on **Allow hidden and system indices**.
     2. In **Index pattern**, enter one or more index names or aliases separated by commas. To include all case analytics indices you can access across solutions and spaces, enter `.internal.cases*`.
     3. Save and select the {{data-source}}.
::::

:::::

## Next steps [explore-case-analytics-next]

[Query case data with {{esql}}](query-case-data-esql.md) to calculate metrics like case volume, closure rates, and mean time to respond (MTTR).
