---
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/drilldowns.html
navigation_title: Drilldowns
description: Drilldowns open another dashboard, a URL, or Discover from a dashboard panel and keep the selected value, filters, and time range.
applies_to:
  stack: ga
  serverless: ga
products:
  - id: kibana
type: overview
---

# Drilldowns [drilldowns]

A drilldown is a navigation action on a dashboard panel. When you select a value, it opens a destination you define: another dashboard, a URL, or **Discover**.

The destination keeps the context of that selection. That includes the value you selected, the filters on the dashboard, and the time range.

Selecting a value can also filter the dashboard you have open, for example when you select a slice or drag a time range. Add a drilldown when you want that same selection to open another view.

## Drilldown types [drilldown-types]

You can add three types of drilldown:

* **[Dashboard](create-dashboard-drilldown.md)**: Open another dashboard from a panel. For example, open a host dashboard from a summary dashboard, with a filter for the host name you selected.
* **[URL](create-url-drilldown.md)**: Open a website from a panel. For example, open a search page that includes the host name you selected.
* **[Discover](create-discover-drilldown.md)**: Open **Discover** from a visualization panel. For example, open the documents for one slice of a pie chart.

:::{image} /explore-analyze/images/kibana-dashboard_createDrilldown.png
:alt: Create drilldown flyout for a URL, with Single click selected
:screenshot:
:::

## Values that cannot open a drilldown [drilldowns-requirements]

Whether you can filter the dashboard or open a drilldown with a value depends on where the value comes from, and on your version.

::::::{applies-switch}

:::::{applies-item} {serverless: ga, stack: ga 9.7+}

You can filter the dashboard or open a drilldown with:

- Values of indexed fields.
- Fields that the visualization's {{esql}} query only renames, for example with `RENAME hostname AS host` or `STATS count(*) BY host = hostname`. The filter applies to the original field.
- Columns that the visualization's {{esql}} query computes, for example with `EVAL` or an aggregation such as `count(*)`. The filter applies only to panels whose {{esql}} query computes a column with the same name, or groups results by a field with that name. The same limit applies on a dashboard that the drilldown opens.
- Columns that an [{{esql}} view](elasticsearch://reference/query-languages/esql/esql-views.md) computes. By default, the filter then leaves panels that query the index directly with no results.

You can't filter the dashboard or open a drilldown with:

- Numbers that a Lens formula or an aggregation calculates, in visualizations that don't use {{esql}}. These numbers have no field in the index. You can still filter or open a drilldown with the group that a number belongs to, such as the host that a bar represents.

:::::

:::::{applies-item} stack: ga 9.5-9.6

You can filter the dashboard or open a drilldown with:

- Values of indexed fields.
- Fields that the visualization's {{esql}} query only renames, for example with `RENAME hostname AS host` or `STATS count(*) BY host = hostname`. The filter applies to the original field.
- {applies_to}`stack: ga 9.6+` Columns that an [{{esql}} view](elasticsearch://reference/query-languages/esql/esql-views.md) computes. By default, the filter then leaves panels that query the index directly with no results.

You can't filter the dashboard or open a drilldown with:

- Columns that the visualization's {{esql}} query computes, for example with `EVAL` or an aggregation such as `count(*)`. These columns have no field in the index.
- Numbers that a Lens formula or an aggregation calculates, in visualizations that don't use {{esql}}. You can still filter or open a drilldown with the group that a number belongs to, such as the host that a bar represents.

::::{dropdown} ES|QL example of a computed column
In the following query, `status` does not exist in the index. The query creates `status` from `response.keyword`. For that reason, you cannot filter or open a drilldown from `status` in the resulting visualization.

```esql
FROM kibana_sample_data_logs
| STATS COUNT(*) BY response.keyword
| EVAL status = CASE(
    response.keyword == "200", "ok",
    response.keyword == "503", "critical error",
    response.keyword == "404", "warning"
  )
| KEEP status, `COUNT(*)`
```

When you hover over a `status` value, the chart explains that you cannot filter or open a drilldown from that value because it relies on a field created at query time.

:::{image} /explore-analyze/images/kibana-esql-query-time-value.png
:alt: Tooltip on the critical error bar of an ES|QL chart. The tooltip says you cannot filter or drill down from a value created at query time.
:screenshot:
:::
::::

:::::

:::::{applies-item} stack: ga =9.4

You can filter the dashboard or open a drilldown with:

- Values of indexed fields.

You can't filter the dashboard or open a drilldown with:

- Fields that the visualization's {{esql}} query renames, for example with `RENAME hostname AS host`. The new name has no field in the index.
- Columns that the visualization's {{esql}} query computes, for example with `EVAL` or an aggregation such as `count(*)`. These columns have no field in the index.
- Numbers that a Lens formula or an aggregation calculates, in visualizations that don't use {{esql}}. You can still filter or open a drilldown with the group that a number belongs to, such as the host that a bar represents.

:::::

:::::{applies-item} stack: ga 9.0-9.3

You can filter the dashboard or open a drilldown with:

- Values of indexed fields, in visualizations that don't use {{esql}}.

You can't filter the dashboard or open a drilldown with:

- Any value in an {{esql}} visualization. These visualizations don't support drilldowns.
- Numbers that a Lens formula or an aggregation calculates. You can still filter or open a drilldown with the group that a number belongs to, such as the host that a bar represents.

:::::

::::::

For more information about filter pills, refer to [Add pills by interacting with visualizations](using.md#_add_pills_by_interacting_with_visualizations).

## Next steps [drilldowns-next-steps]

* [Create a dashboard drilldown](create-dashboard-drilldown.md)
* [Create a URL drilldown](create-url-drilldown.md)
* [Create a Discover drilldown](create-discover-drilldown.md)
* [Manage drilldowns](manage-drilldowns.md)

## Related pages [drilldowns-related-pages]

* [Add drilldowns to an {{esql}} visualization](../visualize/esorql.md#esql-viz-drilldowns)
* [Add pills by interacting with visualizations](using.md#_add_pills_by_interacting_with_visualizations)
