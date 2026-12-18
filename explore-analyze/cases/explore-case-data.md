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

::::{applies-item} { "stack": "ga 9.5", "serverless": "ga" }
The first time a case is created or used in a space, {{kib}} creates a managed **Case Analytics** {{data-source}} that covers all three analytics indices and is ready to use in Discover and Lens.

1. Open [Discover](../discover.md) or [Lens](../visualize/lens.md).
2. Select the case data you want to explore.

   - In Discover's **{{esql}} mode**, run `FROM .cases` for case details. To see actions taken on cases, query `.cases-activity`. For attached items, query `.cases-attachments`.
   - In Discover's **[classic mode](../discover/switch-esql-mode.md#revert-to-classic-mode)** or **Lens**, select the **Case Analytics** {{data-source}}.

3. Search, filter, or visualize the fields you need. For example, you can explore the effort recorded on a case.

   - If you're using Discover's {{esql}} mode, [extract the value with `FIELD_EXTRACT`](analyze-case-fields.md#analyze-case-fields-field-extract).
   - If you're using the **Case Analytics** {{data-source}}, filter the field list by `_as_` to find typed fields such as `case.effort_as_integer`.

You can save visualizations to dashboards and use the same indices as the basis for [alerting rules](../alerting.md), like any other {{es}} data.
::::

::::{applies-item} stack: preview 9.2-9.4
- In Discover's **{{esql}} mode**, query the index for your solution and space. For example, `FROM .internal.cases.observability-default` returns Observability cases in the default space. Refer to [Query case data with {{esql}}](query-case-data-esql.md) for more examples.
- In Discover's **classic mode** or **Lens**, [create a {{data-source}}](../find-and-organize/data-views/create-data-view.md) for one or more case analytics indices or aliases. To include all case analytics indices in your space, use the `.internal.cases*` index pattern. Case data is stored in hidden indices. To include them, select **Show advanced settings** and turn on **Allow hidden and system indices**.
::::

:::::

## Next steps [explore-case-analytics-next]

[Query case data with {{esql}}](query-case-data-esql.md) to calculate metrics like case volume, closure rates, and mean time to respond (MTTR).
