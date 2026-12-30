---
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/_use_and_filter_dashboards.html
description: Use KQL queries, filter pills, time ranges, and controls to focus a dashboard on specific data, then inspect the data and requests behind each panel.
applies_to:
  stack: ga
  serverless: ga
products:
  - id: kibana
type: how-to
---

# Inspect and filter a dashboard [_use_and_filter_dashboards]

To focus a dashboard on specific data or a specific period, filter it with a {{kib}} Query Language (KQL) query, filter pills, a time range, or dashboard controls. These options help you drill into your data, compare metrics across different dimensions, and find the insights that matter to your analysis.

You can also inspect the data and requests behind a panel, and view a dashboard in full screen or maximize a single panel.



## Search and filter your dashboard data [search-or-filter-your-data]

{{kib}} supports several ways to explore the data displayed in a dashboard more in depth:

* The **query bar**, using KQL expressions by default.
* The **time range**, that allows you to display data only for the period that you want to focus on. You can set a global time range for the entire dashboard, or specify a custom time range for each panel.
* **Controls**, that dashboard creators can add to help viewers filter on specific values.
* **Filter pills**, that you can add and combine by clicking on specific parts of the dashboard visualizations, or by defining conditions manually from the filter editor. The filter editor is a good alternative if you’re not comfortable with using KQL expressions in the main query bar.
* View the data of a panel and the requests used to build it.
* Open the data behind a panel in **Discover**.

This section shows the most common ways for you to filter dashboard data. For more information about {{kib}} and {{es}} filtering capabilities, refer to [](/explore-analyze/query-filter.md).

:::{note}
:applies_to: {"stack": "preview 9.5", "serverless": "preview"}
On {{esql}} visualizations, {{esql}}-based Discover sessions, [custom panels](/explore-analyze/visualize/custom-panels.md) that have an {{esql}} query, and {{esql}}-powered [Vega and Vega-Lite panels](/explore-analyze/visualize/custom-visualizations-with-vega.md#vega-esql-queries) that use one `STATS` command, {icon}`bolt` **Fast mode** can return faster, estimated results. {{es}} still returns exact results when sampling would not speed up the query. Refer to [Use Fast mode](/explore-analyze/query-filter/languages/esql-kibana.md#esql-kibana-fast-mode-toggle).

{applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` Panels where {{es}} applied approximation show a {icon}`bolt` badge in the panel header. Refer to [Interpret approximate results](/explore-analyze/query-filter/languages/esql-kibana.md#esql-kibana-approximation-columns).
:::

### Filter dashboards using the KQL query bar [_filter_dashboards_using_the_kql_query_bar]

The query bar lets you build filters using [{{kib}} Query Language (KQL)](../query-filter/languages/kql.md). When typing, it dynamically suggests matching fields, operators, and values to help you get the exact results that you want.

You can use KQL to create complex queries that filter your dashboard data. For example:
- `status:error` to show only error records
- `response_time > 1000` to display requests slower than 1 second
- `user.name:"john doe" AND status:active` to combine multiple conditions

:::{tip}
:applies_to: {"stack": "preview 9.2", "serverless": "unavailable"}
When working with large datasets, complex KQL queries might cause dashboards to load slowly. In versions 9.2 and later, you can [send long-running searches to the background](../discover/background-search.md) and continue working on other tasks while the data loads.
:::

### Use filter pills [_use_filter_pills]

Use filter pills to focus in on the specific data you want.

:::{image} /explore-analyze/images/kibana-dashboard-filter-pills.png
:alt: Filter pills
:screenshot:
:width: 500px
:::


#### Add pills by interacting with visualizations [_add_pills_by_interacting_with_visualizations]

You can interact with some panel visualizations to explore specific data more in depth. When you select a value, {{kib}} adds a filter pill to the dashboard, so that surrounding panels and visualizations can also reflect your browsing.

![Browsing a chart creates a filter dynamically](https://images.contentstack.io/v3/assets/bltefdd0b53724fa2ce/blt83219d7540514a69/69e74978735697c284b920a5/filter-by-interacting.gif)

You can create filter pills by:

- **Clicking on chart elements**, such as data points, bars, or slices.
- **Using legend actions**: Hover over a legend item and select **Filter for** or **Filter out** to filter the dashboard by a specific series.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.4+` You can also select values in {{esql}}-based visualizations and in Discover sessions that you added to the dashboard. In a Discover session panel, you can't create a pill from a column that its {{esql}} query computes.

When you select a bar or a slice, the value is the group that it represents, such as a host, and not the number that it shows. In a table, the value is the one in the cell that you select. Where that value comes from determines which panels the pill filters, and whether you can create a pill at all:

- **A field in an {{es}} index**: The pill applies to the whole dashboard.
- **An index field that the visualization's {{esql}} query only renames**, for example with `RENAME` or `STATS count(*) BY host = hostname`:
  - {applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+` The pill applies to the original field, across the whole dashboard.
  - {applies_to}`stack: ga 9.0-9.4` You can't create a pill, because the index has no field with the new name.
- **A column that the visualization's {{esql}} query computes**, for example with `EVAL` or a `STATS` aggregation:
  - {applies_to}`serverless: ga` {applies_to}`stack: ga 9.7+` The pill filters only the panels whose {{esql}} query computes and returns a column with the same name. That includes a panel that groups its results by a field with that name, for example with `STATS count(*) BY host`. All other panels ignore the pill, including panels that don't use {{esql}}. A panel also ignores it if its query only returns the field, for example with `KEEP`, or computes the column but leaves it out of the results. If that column has a different data type in one of the filtered panels, such as numbers where you selected text, that panel shows an error while the pill is active.
  - {applies_to}`stack: ga 9.0-9.6` You can't create a pill, because the index has no matching field to filter on.
- {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` **A column that an [{{esql}} view](elasticsearch://reference/query-languages/esql/esql-views.md) returns**: The pill applies to the whole dashboard. If the view computes the column, for example with an aggregation, the column isn't a field in the underlying {{es}} index. By default, the pill then leaves panels that query the index directly with no results.
- **A number that a Lens formula or an aggregation calculates, in a visualization that doesn't use {{esql}}**: You can't create a pill from the number, because the index has no matching field to filter on.

To find out which values can open a drilldown, refer to [Values that cannot open a drilldown](drilldowns.md#drilldowns-requirements).


#### Add pills using the filter editor [_add_pills_using_the_filter_editor]

As an alternative to the main query bar, you can filter dashboard data by defining individual conditions on specific fields and values, and by combining these conditions together in a filter pill.

:::{image} /explore-analyze/images/kibana-dashboard-filter-editor.png
:alt: Filter editor with 2 conditions
:screenshot:
:::

#### Filter pill actions

:::{include} ../_snippets/global-filters.md
:::

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.7+` If you created the pill from a column that the visualization's {{esql}} query computes, **Edit filter** and **Pin across all apps** aren't available. To change the value, delete the pill and select another value in the visualization.


### Filter dashboards using the KQL query bar [_filter_dashboards_using_the_kql_query_bar]

The query bar lets you build filters using [{{kib}} Query Language (KQL)](../query-filter/languages/kql.md). When typing, it dynamically suggests matching fields, operators, and values to help you get the exact results that you want.

:::{image} /explore-analyze/images/kibana-dashboard-filter-kql.png
:alt: KQL filter dynamically suggesting values
:screenshot:
:width: 400px
:::


### Set a time range [_set_a_time_range]

The data visible in a dashboard highly depends on the time range that is applied. In a dashboard, you can select a time range that applies globally to all panels, or set a custom time range for specific panels.


#### Apply a global time range to an entire dashboard [_apply_a_global_time_range_to_an_entire_dashboard]

Use the global time filter next to the query bar in the dashboard header to select a time range and set how often the dashboard data refreshes. Refer to [Set the time range](../query-filter/filtering.md) for details.

:::{image} /explore-analyze/images/kibana-date-range-picker.png
:alt: Time filter showing presets and controls for custom ranges, auto-refresh, settings, and saving presets
:screenshot:
:width: 250px
:::


#### Apply a custom time range to a panel [_apply_a_custom_time_range_to_a_panel]

**To apply a panel-level time range:**

1. Hover over the panel and click ![Settings icon](/explore-analyze/images/kibana-settings-icon-hover-action.png "kibana-settings-icon-hover-action =4%x4%"). The **Settings** flyout appears.
2. Turn on **Apply a custom time range**.
3. Enter the time range you want to view, then click **Apply**.

**To view and edit the time range applied to a specific panel:**

When a custom time range is active for a single panel, it is indicated in the panel’s header.

To edit it, click the filter. You can then adjust and apply the updated **Time range**.


### Use available controls [_use_available_controls]

Dashboard authors can [add various types of additional controls](../visualize/dashboard-controls.md) to help you filter the data that you want to visualize.


#### Filter the data with Options list controls [filter-the-data-with-options-list-controls]

Filter the data with one or more options that you select.

1. Open the Options list dropdown.
2. Select the available options.

    Selecting *Exists* returns all documents that contain an indexed value for the field.

3. Select how to filter the options.

    * To display only the data for the options you selected, select **Include**.
    * To exclude the data for the options you selected, select **Exclude**.

4. To clear the selections, click ![The icon to clear all selected options in the Options list](/explore-analyze/images/kibana-dashboard_controlsClearSelections_8.3.0.png "").
5. To display only the options you selected in the dropdown, click ![The icon to display only the options you have selected in the Options list](/explore-analyze/images/kibana-dashboard_showOnlySelectedOptions_8.3.0.png "").

:::{tip}
:applies_to: {"stack": "ga 9.4+", "serverless": "ga"}
For *IP address* type fields, you can use CIDR notation (for example, `192.168.1.0/24`) to filter by IP ranges.
:::

:::{image} /explore-analyze/images/kibana-dashboard-controls-options-list.png
:alt: Options list control
:screenshot:
:width: 50%
:::


#### Filter the data with Range slider controls [filter-the-data-with-range-slider-controls]

Filter the data within a specified range of values.

1. On the Range slider, click a value.
2. Move the sliders to specify the values you want to display.

    The dashboard displays only the data for the range of values you specified.

3. To clear the specified values, click ![The icon to clear all specified values in the Range slider](/explore-analyze/images/kibana-dashboard_controlsClearSelections_8.3.0.png "").

:::{image} /explore-analyze/images/kibana-dashboard-controls-range-slider.png
:alt: Range slider control
:screenshot:
:width: 50%
:::


#### Filter the data with time slider controls [filter-the-data-with-time-slider-controls]

Filter the data within a specified range of time.

1. To view a different time range, click the time slider, then move the sliders to specify the time range you want to display.
2. To advance the time range forward, click ![The icon to advance the time range forward](/explore-analyze/images/kibana-dashboard_timeSliderControl_advanceForward_8.5.0.png "").
3. To advance the time range backward, click ![The icon to advance the time range backward](/explore-analyze/images/kibana-dashboard_timeSliderControl_advanceBackward_8.5.0.png "").
4. To animate the data changes over time, click ![The icon to clear all specified values in the Range slider](/explore-analyze/images/kibana-dashboard_timeSliderControl_animate_8.5.0.png "").
5. To clear the specified values, click ![The icon to clear all specified values in the Range slider](/explore-analyze/images/kibana-dashboard_controlsClearSelections_8.3.0.png "").

![Time slider control](https://images.contentstack.io/v3/assets/bltefdd0b53724fa2ce/blt5a4c08f013babda6/69e74c84e0862680360136cf/time-slider-control.gif)


### View the panel data and requests [download-csv]

Viewing the details of all requests used to build a visualization and the resulting data helps you confirm that the visualization is showing the right data and that the requests are performing as expected.

The available actions can vary depending on the panel you're inspecting. 

#### View and download the data in visualizations

This action is possible for all charts created using **Lens** or {{esql}}. It is not available for other types of panels, such as **Maps** or **Vega** visualizations.

1. Open the panel menu and select **Inspect**.
1. Open the **View** dropdown, then select **Data**.
1. If you'd like to download the data, select **Download CSV**, then select the format type from the dropdown:

    * **Formatted CSV**: Contains human-readable dates and numbers.
    * **Raw CSV**: Contains the data as provided, for example, dates as timestamps.

        When you download a visualization panel with multiple layers, each layer produces a CSV file, and the file names contain the visualization and layer {{data-source}} names.

#### What a dash or `(null)` in panel data means [missing-values-in-panel-data]

:::{include} ../_snippets/missing-value-placeholders.md
:::

#### View the requests that collect the data

:::{include} ../_snippets/inspect-request.md
:::

#### View the time range on specific panels

When a custom time range is active for a single panel, it is indicated in the panel’s header.

You can view it in more detail and edit it by clicking the filter.

### Open the data behind a panel in Discover [explore-panel-data-in-discover]

If a panel raises a question that the dashboard can't answer, you can open the data behind it in **Discover** and work with the individual documents. The option to use depends on the panel type. For all of them, you need at least **Read** access to the **Discover** feature.

* **Lens visualizations**: Open the panel menu and select **Explore in Discover**. **Discover** opens with the panel's data, and with the dashboard's filters, query, and time range applied. On {{esql}} panels, {{kib}} turns the dashboard filters and query into a `WHERE` clause and drops filters that {{esql}} can't express.

    The option doesn't appear when {{kib}} can't trace a chart back to one set of documents, for example when the chart has several data layers or a time shift. While you edit a visualization, you can also [explore its data in Discover](../visualize/lens.md#explore-lens-data-in-discover) from the editor toolbar.

* **Discover sessions**: In view mode, open the panel menu and select **Open in Discover**. **Discover** opens the session on the tab that the panel displays. If the session exists only on the dashboard, **Discover** opens with the panel's query, filters, and columns instead.

* {applies_to}`serverless: unavailable` **Other panels that use one data view**: In view mode, open the panel menu and select **Explore underlying data**. **Discover** opens with the filters, query, and time range of the dashboard and the panel.

    If you don't see this option, it might not be turned on. By default, {{kib}} doesn't offer it. Administrators can turn it on by setting [`xpack.discoverEnhanced.actions.exploreDataInContextMenu.enabled`](kibana://reference/configuration-reference/general-settings.md#settings-explore-data-in-context) to `true` in the {{kib}} settings. Refer to [Stack settings](/deploy-manage/stack-settings.md).

* {applies_to}`self: ga` **One value or time range in a chart**: Select a value in the chart, or drag across a time range, then select **Explore underlying data** in the menu that opens. **Discover** opens with the same filters, query, and time range as the panel, narrowed to the value or time range that you selected. The option isn't available on maps.

    This option is separate from the **Explore underlying data** option in the panel menu, and each one has its own setting. If you don't see it, it might not be turned on. By default, {{kib}} doesn't offer it. On self-managed deployments, administrators can turn it on by setting [`xpack.discoverEnhanced.actions.exploreDataInChart.enabled`](kibana://reference/configuration-reference/general-settings.md#settings-explore-data-in-chart) to `true` in `kibana.yml`.

### View and edit the visualization configuration
```{applies_to}
stack: ga 9.1
serverless: ga
```

When viewing a dashboard with read-only permissions, certain visualization panels allow you to view how the visualization itself is configured, and to temporarily edit that configuration.

1. Hover over a visualization panel and select **Show visualization configuration**. The **Configuration** flyout appears.

   If this option isn't available, it means one of two things:
   * The visualization panel type doesn't support this option.
   * You have **Edit** permissions for this dashboard. In this case, switch the dashboard to **Edit** mode. You will then be able to edit the configuration of the visualization for all viewers of the dashboard.

2. View the configuration of the visualization. You can make edits, but these will be lost as soon as you exit the flyout.
3. Select **Cancel** to exit the **Configuration** flyout.


### View data from multiple projects [dashboard-cps-scope]
```{applies_to}
serverless: ga
stack: unavailable
```

A dashboard can display data from multiple {{serverless-short}} projects when [{{cps}}](/explore-analyze/cross-project-search.md) is enabled. To check and control which projects are queried, use the [{{cps-init}} scope selector](/explore-analyze/cross-project-search/cross-project-search-manage-scope.md#cps-in-kibana) in the header. You can change this scope at any time during your session, and all panels update accordingly. Dashboard controls, such as **Options list** controls, also suggest values from all projects in the selected scope.

Sometimes, the scope behaves differently:

* **The dashboard restores a saved scope on open.** Some dashboards are configured to [store a {{cps}} scope](/explore-analyze/dashboards/create-dashboard.md). When you open them, the {{cps-init}} scope selector is set to the stored scope. You can still change it during your session.
* **A panel has a Custom CPS scope badge.** This means the panel uses [project routing](/explore-analyze/cross-project-search/cross-project-search-project-routing.md) to query a fixed set of projects. It is not affected when you change the dashboard's scope. Select the badge to view which projects the panel queries.
* **Query bar and filter suggestions come from the origin project only.** As you type a query or filter value, the autocomplete suggests values from the origin project, regardless of the selected scope. Filtering itself still respects the scope, so a value that exists only in a linked project works when you enter it manually. For value suggestions across all projects in scope, use an **Options list** control instead.


## Cancel a slow dashboard load [cancel-dashboard-load]
```{applies_to}
serverless: ga
stack: ga 9.6+
```

If a dashboard takes too long to load, you can stop it instead of waiting. While it loads, a **Cancel** button is available at the top of the dashboard. Select it to stop the queries that are still running. To load the dashboard again, select **Refresh**.


## Full screen mode and maximized panel views [_full_screen_mode_and_maximized_panel_views]

You can display dashboards in full screen mode to gain visual space and view or show visualizations without the rest of the {{kib}} interface.

To enter full screen mode, make sure the dashboard is in view mode, then open the {icon}`boxes_vertical` additional options menu in the application toolbar and select **Full screen**. Press **Escape** to exit.

If you need to focus on a particular panel, you can maximize it by opening the panel menu and selecting **Maximize**. You can minimize it again the same way.

::::{tip}
When sharing a dashboard with a link while a panel is in maximized view, the generated link will also open the dashboard on the same maximized panel view.
::::
