---
navigation_title: "Learn data exploration and visualization"
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/get-started.html
description: Learn Kibana's core analyst features, including Discover, ES|QL, Lens, and Dashboards, by exploring data, building visualizations, and sharing a dashboard.
applies_to:
  stack: ga
  serverless: ga
products:
  - id: kibana
type: tutorial
---

# Learn data exploration and visualization with {{kib}} [kibana-get-started]

{{kib}} provides powerful tools for exploring and visualizing data stored in {{es}}. **Discover** lets you search and filter documents with Elasticsearch Query Language ({{esql}}), **Lens** transforms query results into charts, and **Dashboards** combine visualizations into shareable, interactive views. This tutorial teaches you how these core features work together by walking through a complete workflow, from querying data to sharing a finished dashboard.

You'll use {{kib}}'s built-in sample web logs dataset so you can focus on learning the tools without needing to set up data ingestion. Basic familiarity with {{es}} concepts (indices, documents, fields) is helpful but not required.

These features are available across all Elastic solutions and project types, so what you learn here applies regardless of your use case.

By the end of this tutorial, you'll know how to:

* Search, filter, and aggregate data in **Discover** using {{esql}}
* Create visualizations with **Lens**
* Combine panels into a **Dashboard** and customize the layout
* Navigate between **Discover**, **Lens**, and **Dashboards** to iterate on your analysis
* Share a dashboard with your team

## Before you begin [visualize-explore-prerequisites]

* An {{stack}} deployment or {{serverless-full}} project with {{es}} and {{kib}}. Don't have one yet? [Start a free trial](https://cloud.elastic.co/registration?page=docs&placement=docs-body). 
* The required privileges to complete the tutorial. Specifically:
  - **{{kib}} privileges**: `All` on **Discover** and **Dashboard** (to explore data and create dashboards).
  - **{{es}} index privileges**: `read` and `view_index_metadata` on the `kibana_sample_data_logs` index (to query the sample data in Discover).

  :::{note}
  If you created a trial account, you are the admin of your deployment and already have all the required privileges.
  :::

## Step 1: Load sample data [get-your-data-in]

Before you can explore and visualize, you need data in {{es}}. In this tutorial you use {{kib}}'s built-in sample web logs dataset, which you can load in a few clicks. No agents or integrations required.

1. Open the **Integrations** page from the navigation menu or using the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).
2. In the list of integrations, select **Sample Data**.
3. Install the **Sample web logs** data set:

   ::::{applies-switch}
   :display: list

   :::{applies-item} { serverless: ga, stack: ga 9.4+ }
   On the **Sample web logs** card, select **Install data**.
   :::

   :::{applies-item} stack: ga 9.0-9.3
   Select **Other sample data sets**, then on the **Sample web logs** card, select **Add data**.
   :::
   ::::

The sample data is loaded into the `kibana_sample_data_logs` index. It includes web server access logs with fields like `@timestamp`, `clientip`, `response`, `bytes`, `url`, `extension`, and `geo.src`.

:::{tip}
When you're ready to explore your own data, refer to [Ingest data](/manage-data/ingest.md) for an overview of ingestion options, including {{agent}}, Beats, and direct API uploads. Many [integrations](/reference/fleet/manage-integrations.md) also ship with pre-built dashboards, visualizations, {{anomaly-jobs}}, and alerting rules, so you can start analyzing your data as soon as it's ingested.
:::

## Step 2: Explore data in Discover with {{esql}} [explore-data-in-discover]

**Discover** is the starting point for data exploration. You can search, filter, and visualize your data interactively.

Discover supports two exploration modes. This tutorial uses **{{esql}}** (Elasticsearch Query Language), a piped query language that lets you chain operations like filtering, aggregating, and sorting in a single query. Unlike classic mode, {{esql}} doesn't require you to set up a {{data-source}} first: you query your data sources directly by name, so you can start exploring right away.

::::::{stepper}

:::::{step} Open Discover in {{esql}} mode

1. From the navigation menu, go to **Discover**.
2. If **Discover** doesn't open in {{esql}} mode, select {icon}`code` **Query in ES|QL** (**Try ES|QL** in earlier {{stack}} versions) in the application menu.

**Result:** **Discover** is in {{esql}} mode, with an editor where you can write piped queries.
:::::

:::::{step} Run your first query

Enter the following query, then select {icon}`play_filled` **Run** or **Search**. If you choose to type your own query, the editor helps you with relevant autocomplete suggestions for commands, fields, and values.

```esql
FROM kibana_sample_data_logs <1>
| KEEP @timestamp, clientip, response, message <2>
| SORT @timestamp DESC <3>
```

1. Reads from the sample web logs index.
2. Retains only these four fields in the output, discarding everything else.
3. Orders results by timestamp, most recent first.

You can add more {{esql}} commands and functions to control the results of the query. For example, a `| LIMIT` command to cap the number of rows returned (the default is 1,000). Refer to the [{{esql}} reference](elasticsearch://reference/query-languages/esql/esql-syntax-reference.md) for the full list of commands.

**Result:** The results table displays the most recent web log entries with only the fields you selected. Because the query uses `KEEP`, Discover doesn't show the chart of results over time. Instead, it shows a chart based on the columns you keep only when those columns suit one, so it's normal if no chart appears. To discover which fields are available, browse the field list in the sidebar.

:::{tip}
**No results?** The time range filter defaults to the last 15 minutes. Sample data timestamps are relative to when you loaded the dataset, so you may need to select a wider range, such as **Last 90 days**, or more, to see results.
:::

:::{image} /explore-analyze/images/kibana-learning-tutorial-esql-first-query.png
:alt: Discover showing an ES|QL query that keeps four fields and sorts by timestamp, with a results table of those four columns
:screenshot:
:::

:::::

:::::{step} Inspect individual results and documents

The results table gives you an overview, but sometimes you need the full details of a single event. To inspect a document:

1. Select {icon}`maximize` **View details** (**Toggle dialog with details** in earlier {{stack}} versions) on any row in the results table. A flyout opens.
2. The flyout shows the fields returned by your query in a detailed view. Use the **Table** tab to see field names and values, or the **JSON** tab to see the raw document.
3. Use the navigation arrows at the top of the flyout to move between documents without closing it. This is useful when you need to compare consecutive events or trace a sequence.

:::{image} /explore-analyze/images/kibana-learning-tutorial-document-viewer.png
:alt: Document viewer flyout showing all fields for a single web log entry
:screenshot:
:::
:::::

:::::{step} Filter and aggregate

Browsing individual events is useful, but you can also summarize data directly in {{esql}}. In this step, you check which HTTP response codes appear in the logs and how frequently. Use `WHERE` to filter out rows with missing values and `STATS` to count events per response code:

```esql
FROM kibana_sample_data_logs
| WHERE response IS NOT NULL <1>
| STATS event_count = COUNT(*) BY response <2>
```

1. Excludes rows where the HTTP response code is missing.
2. Groups rows by response code and counts events in each group.

**Result:** The table lists each HTTP response code with its event count. A chart appears above the table to visualize the aggregation, so you can see at a glance how traffic breaks down by status (200, 404, 503, and so on). A three-line query turned thousands of raw log entries into a breakdown with a chart. Notice that the field list in the sidebar now only shows the fields produced by the query (`event_count` and `response`), reflecting the narrower result set.

{applies_to}`serverless: preview` {applies_to}`stack: preview 9.4+` Instead of a flat table, Discover shows each response code as a group that you can expand to see the documents behind it. To return to a flat table, open the **Group by** menu and select **none**. Refer to [Inspect grouped STATS results in Discover](discover/inspect-grouped-stats.md).

:::{image} /explore-analyze/images/kibana-learning-tutorial-esql-aggregation.png
:alt: Discover showing a STATS aggregation as a bar chart of event count by response code, with the response codes listed as expandable groups
:screenshot:
:::
:::::

:::::{step} Save the visualization to a dashboard

The aggregation query produced a chart showing event counts by response code. You can save this chart directly to a dashboard:

1. Select {icon}`add_to_dashboard` **Save visualization to dashboard** (or {icon}`save` **Save visualization** in earlier versions) next to the chart. You can also select {icon}`pencil` **Edit visualization** to open the Lens editor inline and customize the chart before saving it.
2. Enter a title, for example `Events by response code`.
3. Under **Add to dashboard**, select **New**.
4. Select **Save and go to dashboard**.

:::{image} /explore-analyze/images/kibana-learning-tutorial-save-to-dashboard.png
:alt: The Discover chart with the Save visualization to dashboard button highlighted and its tooltip showing
:screenshot:
:::

**Result:** {{kib}} opens a new, unsaved dashboard with your response code chart already on it. The chart is saved to the library and linked to the dashboard, so any edits you make to the chart are reflected on every dashboard that uses it. Panels you add directly to a dashboard without saving to the library are local to that dashboard only.

:::{tip}
Want to show the results table on a dashboard instead of the chart? Save your Discover session (select **Save** in the toolbar), then from your dashboard, import it from the library as a new panel. This embeds the table view, including the query and any filters you applied.
:::
:::::

::::::

You've queried, filtered, aggregated, and inspected data, all within Discover using {{esql}}. You also saved a visualization to a new dashboard, which is where you're headed next. When you work with specific types of data, Discover adapts its interface accordingly. For example, it provides [specialized log exploration tools](/solutions/observability/logs/explore-logs.md) with built-in parsing and categorization when it detects log data. To learn more about Discover, refer to [Discover](discover.md). For the full {{esql}} language reference, refer to [{{esql}}](elasticsearch://reference/query-languages/esql/esql-syntax-reference.md).

## Step 3: Build your dashboard [build-your-dashboard]

Now that you have a dashboard with your first panel, add more visualizations to tell a complete story about your web traffic.

::::::{stepper}

:::::{step} Save the dashboard

Before adding more panels, save your dashboard so you don't lose your work:

1. In the toolbar, select **Save**.
2. Enter a title, for example `Web logs overview`.
3. Select **Save**.
:::::

:::::{step} Add a metric panel for median response size

1. Create the visualization:

   ::::{applies-switch}
   :display: list

   :::{applies-item} { serverless: '', stack: ga 9.2+ }
   Select **Add** → **Create visualization** (**Visualization** in earlier versions) in the toolbar.
   :::

   :::{applies-item} stack: ga 9.0-9.1
   Select **Create visualization**.
   :::
   ::::

2. Make sure the **Kibana Sample Data Logs** {{data-source}} is selected. If another one is selected, switch to **Kibana Sample Data Logs** so the fields in the next steps are available.
3. Once in the Lens editor, switch the visualization type to **Metric**.
4. From the **Available fields** list on the left, drag **bytes** to the **Primary metric** area. Lens selects the **Median** aggregation automatically.
5. Select the "Median of bytes" **Primary metric** that we just added, then go to the **Appearance** section and configure the following:
   - **Name**: `Median response size`
   - **Value format**: `Bytes (1024)`
   - **Background chart** (or **Supporting visualization**): `Line`. A sparkline appears behind the number, showing how the median changes over the selected time range.
   - **Mode** (**Color mode** or **Color by value** in earlier versions): `Dynamic`. Set three color stops: green at `0`, yellow at `6000`, and red at `10000`. With these thresholds, the panel color reflects whether the median response size is small (under 6 KB), moderate, or large (over 10 KB).

:::{image} /explore-analyze/images/kibana-learning-tutorial-metric-lens.png
:alt: Lens editor showing a metric panel with median response size, background sparkline, and dynamic coloring
:screenshot:
:::

6. Select **Close**, then select **Save and return**.


**Result:** A metric panel appears on the dashboard showing the median response size in a human-readable format (for example, 5.6 KB instead of 5,748), with a background sparkline for context.

:::{dropdown} Optional: add more metrics to build a row
A dashboard often starts with a row of metrics for key numbers at a glance. Using the same steps, you can create additional metrics such as:

- **Unique visitors**: drag `clientip`. Lens picks **Unique count** for IP fields.
- **Total requests**: drag `Records`. Lens creates a simple count. To add a trend indicator, drag `Records` again to the **Secondary metric** area and set its **Time shift** to `1d`. Then set **Color mode** (**Color by value** in earlier versions) to `Dynamic` and **Compare to** to `Primary metric` to show whether traffic is trending up or down. For details, refer to [Show trends in Metric charts](visualize/charts/metric-charts.md#metric-trends).
- **Unique URLs**: drag `request.keyword`. Lens picks **Unique count**, showing how many distinct pages were requested.
:::

:::::

:::::{step} Add a line chart of log volume over time

1. Create the visualization:

   ::::{applies-switch}
   :display: list

   :::{applies-item} { serverless: '', stack: ga 9.2+ }
   Select **Add** → **Create visualization** (**Visualization** in earlier versions) in the toolbar.
   :::

   :::{applies-item} stack: ga 9.0-9.1
   Select **Create visualization**.
   :::
   ::::

2. Once in the Lens editor, switch the visualization type to **Line**.

3. From the **Available fields** list, drag **Records** to the workspace.

   Because the data contains a time field, Lens places **@timestamp** on the horizontal axis and **Count of Records** on the vertical axis automatically.

4. From the **Available fields** list, drag **host.keyword** to the **Breakdown** area. Lens draws one line per host, each in a different color, so you can compare traffic patterns across servers.

5. Add a reference line to give the chart visual context:
   1. Select the **Add layer** icon {icon}`plus_square`, then select **Reference lines**.
   2. Select the reference line value and enter `80`. This marks a "high traffic" threshold on the chart. The value is only an example, so you can enter a different one.
   3. Set the color to red. In **Name**, enter a label such as `High traffic`, then set **Text decoration** to **Name**.

:::{image} /explore-analyze/images/kibana-learning-tutorial-line-chart-lens.png
:alt: Lens editor showing a line chart of count of records over time with a reference line
:screenshot:
:::

6. Select **Save and return**.

Add a panel title:

1. Hover over the panel and select {icon}`gear` **Settings**.
2. In the **Title** field, enter `Log volume over time per host`, then select **Apply**.

:::{dropdown} Optional: add more time series
To compare trends, create additional time series. For example, create a **Response size over time per host** panel: drag `bytes` to a new Line panel, then drag `host.keyword` to the **Breakdown** area to see how response sizes vary per host.
:::

:::::

:::::{step} Add a bar chart of requests by file extension

1. Create the visualization:

   ::::{applies-switch}
   :display: list

   :::{applies-item} { serverless: '', stack: ga 9.2+ }
   Select **Add** → **Create visualization** (**Visualization** in earlier versions) in the toolbar.
   :::

   :::{applies-item} stack: ga 9.0-9.1
   Select **Create visualization**.
   :::
   ::::

2. Make sure the correct {{data-source}} is selected (for example, `kibana_sample_data_logs`).
3. From the **Available fields** list, drag **extension.keyword** to the workspace.

   Lens detects that this is a categorical field and creates a bar chart of its top values by count. It picks the chart type and axis configuration automatically.

:::{image} /explore-analyze/images/kibana-learning-tutorial-bar-chart-lens.png
:alt: Lens editor showing a bar chart of top values of extension.keyword by count of records
:screenshot:
:::

4. Select **Save and return**.

Add a panel title:

1. Hover over the panel and select {icon}`gear` **Settings**. The **Settings** flyout appears.
2. In the **Title** field, enter `Requests by file extension`, then select **Apply**.

**Result:** A bar chart appears on the dashboard showing the most common file extensions by request count.
:::::

:::::{step} Add a table of recent events with {{esql}}

You can also add panels powered by {{esql}} queries directly from the dashboard. This is useful when you want to display raw events or run a specific query without going through Discover first.

1. Add a new panel:

   ::::{applies-switch}
   :display: list

   :::{applies-item} { serverless: '', stack: ga 9.2+ }
   Select **Add** in the application menu, then select **Create visualization (query)** (**Visualization (query)** or **New panel** → **{{esql}}** under **Visualizations** in earlier versions).
   :::

   :::{applies-item} stack: ga 9.0-9.1
   Select **Add panel** in the application menu, then select **{{esql}}** under **Visualizations**.
   :::
   ::::

2. Enter the following query and run it:

   ```esql
   FROM kibana_sample_data_logs
   | KEEP @timestamp, request, response, bytes <1>
   | SORT @timestamp DESC <2>
   | LIMIT 100 <3>
   ```

   1. Selects only the columns you want in the table.
   2. Shows the most recent events first.
   3. Caps the table at 100 records.

3. In the visualization type dropdown, select **Table**.
4. In the styling options, enable **Paginate table** so the panel stays compact on the dashboard while still giving access to all rows.

:::{image} /explore-analyze/images/kibana-learning-tutorial-esql-table.png
:alt: {{esql}} visualization editor showing a table of recent log events with the query and table configuration
:screenshot:
:::

5. Select **Apply and close**.

**Result:** Your dashboard now has at least five panels: the response code chart from Discover, the metric, the line chart, the bar chart, and the ES|QL table, plus any additional panels you may have created from the optional suggestions.
:::::

:::::{step} Expand your dashboard

Lens supports many visualization types beyond metrics, lines, bars, and tables. To keep building your dashboard, you can add panels such as:

- A [**pie chart**](visualize/charts/pie-charts.md) of traffic distribution by operating system (`machine.os.keyword`).
- A [**treemap**](visualize/charts/treemap-charts.md) breaking down requests by geography (`geo.dest`).

Each one follows the same workflow you have used so far: create a visualization, pick a type, drag fields, and save.
:::::

:::::{step} Customize a panel with inline editing

You can fine-tune any Lens panel without leaving the dashboard. Try it on the **Requests by file extension** panel:

1. Hover over the panel and select {icon}`pencil` **Edit visualization**. A **Configuration** flyout opens on the right side of the panel.
2. In the flyout, select the **Horizontal axis** configuration.
3. Expand **Advanced**, then in the **Include values** field, enter `.+` and select **Use regular expression**. This regular expression matches any non-empty string, which filters out documents where the extension field is blank. The panel updates immediately to reflect the change.
4. Select **Back**, then **Apply and close**.

:::{image} /explore-analyze/images/kibana-learning-tutorial-inline-editing.png
:alt: Dashboard panel with the inline Configuration flyout open on the right
:screenshot:
:::

:::{tip}
For more advanced editing, select **Edit in Lens** in the inline editing flyout to open the full Lens editor. When you are done, select **Save and return** to go back to the dashboard.
:::
:::::

:::::{step} Try interactive filtering

Dashboard panels are interactive. Try selecting the `404` bar in the **Events by response code** chart. {{kib}} adds a filter for that value, and the other panels update to show only the matching log events. The metric, bar chart, and line chart now reflect only the 404 traffic.

To remove the filter, select the {icon}`cross` next to it in the dashboard's filter bar.

:::{tip}
If you know which dimensions your viewers will want to filter by, you can add [controls](visualize/dashboard-controls.md) (dropdown menus, range sliders) directly to the dashboard so they don't have to build those filters themselves.
:::
:::::

:::::{step} Arrange and save

Drag panels by their header to reposition them, and drag the corner handles to resize them. A well-organized layout helps readers find what matters quickly. Aim for a compact, dense layout so the most important information is visible without scrolling:

- **Top row:** place metric panels side by side for key numbers at a glance. Keep them short, about 5 grid rows, so they don't dominate the page.
- **Middle rows:** arrange time series charts (line charts) and bar charts below the metrics. A moderate height (roughly 10–12 grid rows) gives charts enough room to be readable without wasting space.
- **Bottom row:** use wider panels for tables that benefit from more horizontal space and can afford a taller height.

For a panel sizing reference with recommended widths and heights for each chart type, refer to [Organize dashboard panels](dashboards/arrange-panels.md#dashboard-grid-layout).

To reduce clutter, consider hiding redundant axis titles. For example, on a bar chart the x-axis title may not add value when the panel title already describes the data. To hide it, edit the panel in Lens, open the {icon}`brush` **Style** panel, then under **Bottom axis**, set **Axis title** to **None**.

:::{image} /explore-analyze/images/kibana-learning-tutorial-dashboard-polished.png
:alt: A dashboard with metric panels, time series charts, bar charts, a pie chart, a treemap, and a table of recent events
:screenshot:
:::

:::{tip}
For larger dashboards, you can also group panels into [collapsible sections](dashboards/arrange-panels.md) to keep things organized.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.7+` To gather several panels into a section at once, hold {kbd}`cmd` (Mac) or {kbd}`ctrl` (Windows and Linux) while you select them. Then select **Group into a section** in the toolbar that appears with your selection. To learn more, refer to [Select several panels to copy, remove, or group them](dashboards/arrange-panels.md#select-several-panels).
:::

When you are happy with the layout, select **Save** in the toolbar.
:::::

::::::

Your dashboard now combines multiple panel types built with Lens, and you've seen how inline editing and interactive filtering make the dashboard both customizable and interactive. To learn more, refer to [Dashboards](dashboards.md), [Lens](visualize/lens.md), and [Panels and visualizations](visualize.md).


## Step 4: Share the dashboard [share-the-dashboard]

Once your dashboard is ready, share it with your team:

1. In the toolbar, select {icon}`share` **Share**.
2. [Copy the link](report-and-share.md#share-a-direct-link) and share it with your team.

Users who receive the link need to authenticate and have the appropriate privileges to access the underlying data. 

{applies_to}`serverless:` {applies_to}`stack: ga 9.3+` From the same **Share** menu, you can also set whether other users in the space can edit or only view the dashboard. Users with view-only access can still duplicate it to create their own version.

For more details on sharing options, access control, and managing dashboard ownership, refer to [Sharing dashboards](dashboards/sharing.md).

## Recreate the dashboard with the API [recreate-dashboard-api]
```{applies_to}
stack: ga 9.5+, preview =9.4
serverless: ga
```

Everything you built in this tutorial can also be reproduced in a single API call. The [Dashboards API](dashboards/create-dashboards-programmatically.md) accepts a JSON payload that encodes the complete dashboard, including panel types, data sources, layout, and display options, making it straightforward to version-control dashboards or provision consistent environments programmatically.

<!--
  The curl example below is verified end-to-end by
  .github/scripts/verify-dashboards-api-example.py. Re-run that script (with
  KIBANA_URL and API_KEY set) whenever you edit the payload, or whenever the
  Dashboards API reference at
  https://www.elastic.co/docs/api/kibana/group/endpoint-dashboards changes. Last
  verified against dashboards-api-spec @ 84120e3 on 2026-05-06.
-->
:::::::{dropdown} Recreate this dashboard with one API call

The following request creates the same dashboard as the one you built in this tutorial, including the optional panels suggestions.

:::{include} _snippets/api-payload-version-note.md
:::

:::::{tab-set}

::::{tab-item} Console
:sync: api-console
```console
POST kbn://api/dashboards
{
  "title": "Web logs overview",
  "description": "Recreates the dashboard built in the Kibana data exploration tutorial.",
  "time_range": { "from": "now-90d", "to": "now" },
  "panels": [
    {
      "grid": { "x": 0, "y": 0, "w": 12, "h": 5 },
      "type": "vis",
      "config": {
        "type": "metric",
        "data_source": {
          "type": "data_view_spec",
          "index_pattern": "kibana_sample_data_logs",
          "time_field": "timestamp"
        },
        "metrics": [
          {
            "type": "primary",
            "operation": "median",
            "field": "bytes",
            "label": "Median response size", <1>
            "format": { "type": "bytes", "decimals": 2 },
            "background_chart": { "type": "trend" },
            "color": {
              "type": "dynamic",
              "range": "absolute",
              "steps": [
                { "lt": 6000, "color": "#24c292" },
                { "gte": 6000, "lt": 10000, "color": "#fcd883" },
                { "gte": 10000, "color": "#f6726a" }
              ]
            },
            "apply_color_to": "background"
          }
        ]
      }
    },
    {
      "grid": { "x": 12, "y": 0, "w": 12, "h": 5 },
      "type": "vis",
      "config": {
        "type": "metric",
        "data_source": {
          "type": "data_view_spec",
          "index_pattern": "kibana_sample_data_logs",
          "time_field": "timestamp"
        },
        "metrics": [
          {
            "type": "primary",
            "operation": "unique_count",
            "field": "clientip",
            "label": "Unique visitors" <2>
          }
        ]
      }
    },
    {
      "grid": { "x": 24, "y": 0, "w": 12, "h": 5 },
      "type": "vis",
      "config": {
        "type": "metric",
        "data_source": {
          "type": "data_view_spec",
          "index_pattern": "kibana_sample_data_logs",
          "time_field": "timestamp"
        },
        "metrics": [
          {
            "type": "primary",
            "operation": "count",
            "label": "Total requests" <3>
          },
          {
            "type": "secondary",
            "operation": "count",
            "label": "Week to week",
            "time_shift": "1w",
            "compare": { "to": "primary", "palette": "compare_to", "icon": true, "value": true }
          }
        ]
      }
    },
    {
      "grid": { "x": 36, "y": 0, "w": 12, "h": 5 },
      "type": "vis",
      "config": {
        "type": "metric",
        "data_source": {
          "type": "data_view_spec",
          "index_pattern": "kibana_sample_data_logs",
          "time_field": "timestamp"
        },
        "metrics": [
          {
            "type": "primary",
            "operation": "unique_count",
            "field": "request.keyword",
            "label": "Unique URLs" <4>
          }
        ]
      }
    },
    {
      "grid": { "x": 0, "y": 5, "w": 24, "h": 10 },
      "type": "vis",
      "config": {
        "type": "xy",
        "title": "Response size over time, per host", <5>
        "layers": [
          {
            "type": "line",
            "data_source": {
              "type": "data_view_spec",
              "index_pattern": "kibana_sample_data_logs",
              "time_field": "timestamp"
            },
            "x": { "operation": "date_histogram", "field": "timestamp" },
            "y": [{ "operation": "median", "field": "bytes" }],
            "breakdown_by": {
              "operation": "terms",
              "fields": ["host.keyword"],
              "limit": 9
            }
          }
        ]
      }
    },
    {
      "grid": { "x": 24, "y": 5, "w": 24, "h": 10 },
      "type": "vis",
      "config": {
        "type": "xy",
        "title": "Log volume over time, per host", <6>
        "layers": [
          {
            "type": "line",
            "data_source": {
              "type": "data_view_spec",
              "index_pattern": "kibana_sample_data_logs",
              "time_field": "timestamp"
            },
            "x": { "operation": "date_histogram", "field": "timestamp" },
            "y": [{ "operation": "count" }],
            "breakdown_by": {
              "operation": "terms",
              "fields": ["host.keyword"],
              "limit": 9
            }
          },
          {
            "type": "reference_lines",
            "data_source": {
              "type": "data_view_spec",
              "index_pattern": "kibana_sample_data_logs",
              "time_field": "timestamp"
            },
            "thresholds": [
              {
                "operation": "static_value",
                "value": 80,
                "label": "High traffic",
                "color": { "type": "static", "color": "#f6726a" },
                "icon": "alert"
              }
            ]
          }
        ]
      }
    },
    {
      "grid": { "x": 0, "y": 15, "w": 24, "h": 10 },
      "type": "vis",
      "config": {
        "type": "xy",
        "title": "Events by response code", <7>
        "layers": [
          {
            "type": "bar_stacked",
            "data_source": {
              "type": "esql",
              "query": "FROM kibana_sample_data_logs | WHERE response IS NOT NULL | STATS event_count = COUNT(*) BY response | SORT event_count DESC | LIMIT 50"
            },
            "x": { "column": "response" },
            "y": [{ "column": "event_count" }]
          }
        ]
      }
    },
    {
      "grid": { "x": 24, "y": 15, "w": 24, "h": 10 },
      "type": "vis",
      "config": {
        "type": "xy",
        "title": "Requests by file extension", <8>
        "layers": [
          {
            "type": "bar_stacked",
            "data_source": {
              "type": "data_view_spec",
              "index_pattern": "kibana_sample_data_logs",
              "time_field": "timestamp"
            },
            "x": {
              "operation": "terms",
              "fields": ["extension.keyword"],
              "limit": 9,
              "includes": { "as_regex": true, "values": [".+"] }
            },
            "y": [{ "operation": "count" }]
          }
        ]
      }
    },
    {
      "grid": { "x": 0, "y": 25, "w": 24, "h": 10 },
      "type": "vis",
      "config": {
        "type": "pie",
        "title": "Traffic distribution by operating system", <9>
        "data_source": {
          "type": "data_view_spec",
          "index_pattern": "kibana_sample_data_logs",
          "time_field": "timestamp"
        },
        "metrics": [{ "operation": "count" }],
        "group_by": [
          {
            "operation": "terms",
            "fields": ["machine.os.keyword"],
            "limit": 9
          }
        ]
      }
    },
    {
      "grid": { "x": 24, "y": 25, "w": 24, "h": 10 },
      "type": "vis",
      "config": {
        "type": "treemap",
        "title": "Requests by geography", <10>
        "data_source": {
          "type": "data_view_spec",
          "index_pattern": "kibana_sample_data_logs",
          "time_field": "timestamp"
        },
        "metrics": [{ "operation": "count" }],
        "group_by": [
          {
            "operation": "terms",
            "fields": ["geo.dest"],
            "limit": 9
          }
        ]
      }
    },
    {
      "grid": { "x": 0, "y": 35, "w": 48, "h": 17 },
      "type": "vis",
      "config": {
        "type": "data_table",
        "title": "Last 100 events", <11>
        "data_source": {
          "type": "esql",
          "query": "FROM kibana_sample_data_logs | KEEP @timestamp, request, response, bytes | SORT @timestamp DESC | LIMIT 100"
        },
        "rows": [
          { "column": "@timestamp" },
          { "column": "request" },
          { "column": "response" }
        ],
        "metrics": [
          { "column": "bytes" }
        ]
      }
    }
  ]
}
```

How each panel maps back to the tutorial:

1. **Median response size**: Lens metric panel from the [Add a metric panel for median response size](#add-a-metric-panel-for-median-response-size) sub-step, including the bytes `format`, the trend `background_chart` for the sparkline, and the dynamic `color` thresholds.
2. **Unique visitors**: `unique_count` of `clientip`, from the [Optional: add more metrics to build a row](#add-a-metric-panel-for-median-response-size) suggestion.
3. **Total requests**: `count` with a secondary metric configured for week-over-week comparison via `time_shift: "1w"` and `compare`. Same source as the unique-visitors suggestion.
4. **Unique URLs**: `unique_count` of `request.keyword`, also from the optional metrics row.
5. **Response size over time, per host**: line chart of median `bytes` split by host, from the [Optional: add more time series](#add-a-line-chart-of-log-volume-over-time) suggestion in the line-chart sub-step.
6. **Log volume over time, per host**: the line chart from the [Add a line chart of log volume over time](#add-a-line-chart-of-log-volume-over-time) sub-step. The reference line at value `80` is a separate `reference_lines` layer in the same panel.
7. **Events by response code**: the {{esql}} bar chart saved to the dashboard from Discover in [Step 2](#explore-data-in-discover). ES|QL chart layers reference query result columns directly in `x` and `y` (for example, `"x": { "column": "response" }`), instead of the `operation`-based form used by data view layers.
8. **Requests by file extension**: bar chart from the [Add a bar chart of requests by file extension](#add-a-bar-chart-of-requests-by-file-extension) sub-step. The `includes` filter with `as_regex: true` and value `.+` mirrors the regex applied during the inline-edit step.
9. **Traffic distribution by operating system**: pie chart from the [Expand your dashboard](#expand-your-dashboard) sub-step. Pie panels use `config.type: "pie"` with a `metrics` array and a `group_by` array.
10. **Requests by geography**: treemap from the same sub-step. Treemaps use the same `metrics` + `group_by` shape as pies.
11. **Last 100 events**: {{esql}} data table from the [Add a table of recent events with {{esql}}](#add-a-table-of-recent-events-with-esql) sub-step. Categorical columns go in `rows`, numeric columns go in `metrics`.

::::

::::{tab-item} curl
:sync: api-curl
```bash
curl -X POST "${KIBANA_URL}/api/dashboards" \
  -H "Authorization: ApiKey ${API_KEY}" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
  "title": "Web logs overview",
  "description": "Recreates the dashboard built in the Kibana data exploration tutorial.",
  "time_range": { "from": "now-90d", "to": "now" },
  "panels": [
    {
      "grid": { "x": 0, "y": 0, "w": 12, "h": 5 },
      "type": "vis",
      "config": {
        "type": "metric",
        "data_source": {
          "type": "data_view_spec",
          "index_pattern": "kibana_sample_data_logs",
          "time_field": "timestamp"
        },
        "metrics": [
          {
            "type": "primary",
            "operation": "median",
            "field": "bytes",
            "label": "Median response size", <1>
            "format": { "type": "bytes", "decimals": 2 },
            "background_chart": { "type": "trend" },
            "color": {
              "type": "dynamic",
              "range": "absolute",
              "steps": [
                { "lt": 6000, "color": "#24c292" },
                { "gte": 6000, "lt": 10000, "color": "#fcd883" },
                { "gte": 10000, "color": "#f6726a" }
              ]
            },
            "apply_color_to": "background"
          }
        ]
      }
    },
    {
      "grid": { "x": 12, "y": 0, "w": 12, "h": 5 },
      "type": "vis",
      "config": {
        "type": "metric",
        "data_source": {
          "type": "data_view_spec",
          "index_pattern": "kibana_sample_data_logs",
          "time_field": "timestamp"
        },
        "metrics": [
          {
            "type": "primary",
            "operation": "unique_count",
            "field": "clientip",
            "label": "Unique visitors" <2>
          }
        ]
      }
    },
    {
      "grid": { "x": 24, "y": 0, "w": 12, "h": 5 },
      "type": "vis",
      "config": {
        "type": "metric",
        "data_source": {
          "type": "data_view_spec",
          "index_pattern": "kibana_sample_data_logs",
          "time_field": "timestamp"
        },
        "metrics": [
          {
            "type": "primary",
            "operation": "count",
            "label": "Total requests" <3>
          },
          {
            "type": "secondary",
            "operation": "count",
            "label": "Week to week",
            "time_shift": "1w",
            "compare": { "to": "primary", "palette": "compare_to", "icon": true, "value": true }
          }
        ]
      }
    },
    {
      "grid": { "x": 36, "y": 0, "w": 12, "h": 5 },
      "type": "vis",
      "config": {
        "type": "metric",
        "data_source": {
          "type": "data_view_spec",
          "index_pattern": "kibana_sample_data_logs",
          "time_field": "timestamp"
        },
        "metrics": [
          {
            "type": "primary",
            "operation": "unique_count",
            "field": "request.keyword",
            "label": "Unique URLs" <4>
          }
        ]
      }
    },
    {
      "grid": { "x": 0, "y": 5, "w": 24, "h": 10 },
      "type": "vis",
      "config": {
        "type": "xy",
        "title": "Response size over time, per host", <5>
        "layers": [
          {
            "type": "line",
            "data_source": {
              "type": "data_view_spec",
              "index_pattern": "kibana_sample_data_logs",
              "time_field": "timestamp"
            },
            "x": { "operation": "date_histogram", "field": "timestamp" },
            "y": [{ "operation": "median", "field": "bytes" }],
            "breakdown_by": {
              "operation": "terms",
              "fields": ["host.keyword"],
              "limit": 9
            }
          }
        ]
      }
    },
    {
      "grid": { "x": 24, "y": 5, "w": 24, "h": 10 },
      "type": "vis",
      "config": {
        "type": "xy",
        "title": "Log volume over time, per host", <6>
        "layers": [
          {
            "type": "line",
            "data_source": {
              "type": "data_view_spec",
              "index_pattern": "kibana_sample_data_logs",
              "time_field": "timestamp"
            },
            "x": { "operation": "date_histogram", "field": "timestamp" },
            "y": [{ "operation": "count" }],
            "breakdown_by": {
              "operation": "terms",
              "fields": ["host.keyword"],
              "limit": 9
            }
          },
          {
            "type": "reference_lines",
            "data_source": {
              "type": "data_view_spec",
              "index_pattern": "kibana_sample_data_logs",
              "time_field": "timestamp"
            },
            "thresholds": [
              {
                "operation": "static_value",
                "value": 80,
                "label": "High traffic",
                "color": { "type": "static", "color": "#f6726a" },
                "icon": "alert"
              }
            ]
          }
        ]
      }
    },
    {
      "grid": { "x": 0, "y": 15, "w": 24, "h": 10 },
      "type": "vis",
      "config": {
        "type": "xy",
        "title": "Events by response code", <7>
        "layers": [
          {
            "type": "bar_stacked",
            "data_source": {
              "type": "esql",
              "query": "FROM kibana_sample_data_logs | WHERE response IS NOT NULL | STATS event_count = COUNT(*) BY response | SORT event_count DESC | LIMIT 50"
            },
            "x": { "column": "response" },
            "y": [{ "column": "event_count" }]
          }
        ]
      }
    },
    {
      "grid": { "x": 24, "y": 15, "w": 24, "h": 10 },
      "type": "vis",
      "config": {
        "type": "xy",
        "title": "Requests by file extension", <8>
        "layers": [
          {
            "type": "bar_stacked",
            "data_source": {
              "type": "data_view_spec",
              "index_pattern": "kibana_sample_data_logs",
              "time_field": "timestamp"
            },
            "x": {
              "operation": "terms",
              "fields": ["extension.keyword"],
              "limit": 9,
              "includes": { "as_regex": true, "values": [".+"] }
            },
            "y": [{ "operation": "count" }]
          }
        ]
      }
    },
    {
      "grid": { "x": 0, "y": 25, "w": 24, "h": 10 },
      "type": "vis",
      "config": {
        "type": "pie",
        "title": "Traffic distribution by operating system", <9>
        "data_source": {
          "type": "data_view_spec",
          "index_pattern": "kibana_sample_data_logs",
          "time_field": "timestamp"
        },
        "metrics": [{ "operation": "count" }],
        "group_by": [
          {
            "operation": "terms",
            "fields": ["machine.os.keyword"],
            "limit": 9
          }
        ]
      }
    },
    {
      "grid": { "x": 24, "y": 25, "w": 24, "h": 10 },
      "type": "vis",
      "config": {
        "type": "treemap",
        "title": "Requests by geography", <10>
        "data_source": {
          "type": "data_view_spec",
          "index_pattern": "kibana_sample_data_logs",
          "time_field": "timestamp"
        },
        "metrics": [{ "operation": "count" }],
        "group_by": [
          {
            "operation": "terms",
            "fields": ["geo.dest"],
            "limit": 9
          }
        ]
      }
    },
    {
      "grid": { "x": 0, "y": 35, "w": 48, "h": 17 },
      "type": "vis",
      "config": {
        "type": "data_table",
        "title": "Last 100 events", <11>
        "data_source": {
          "type": "esql",
          "query": "FROM kibana_sample_data_logs | KEEP @timestamp, request, response, bytes | SORT @timestamp DESC | LIMIT 100"
        },
        "rows": [
          { "column": "@timestamp" },
          { "column": "request" },
          { "column": "response" }
        ],
        "metrics": [
          { "column": "bytes" }
        ]
      }
    }
  ]
}'
```

How each panel maps back to the tutorial:

1. **Median response size**: Lens metric panel from the [Add a metric panel for median response size](#add-a-metric-panel-for-median-response-size) sub-step, including the bytes `format`, the trend `background_chart` for the sparkline, and the dynamic `color` thresholds.
2. **Unique visitors**: `unique_count` of `clientip`, from the [Optional: add more metrics to build a row](#add-a-metric-panel-for-median-response-size) suggestion.
3. **Total requests**: `count` with a secondary metric configured for week-over-week comparison via `time_shift: "1w"` and `compare`. Same source as the unique-visitors suggestion.
4. **Unique URLs**: `unique_count` of `request.keyword`, also from the optional metrics row.
5. **Response size over time, per host**: line chart of median `bytes` split by host, from the [Optional: add more time series](#add-a-line-chart-of-log-volume-over-time) suggestion in the line-chart sub-step.
6. **Log volume over time, per host**: the line chart from the [Add a line chart of log volume over time](#add-a-line-chart-of-log-volume-over-time) sub-step. The reference line at value `80` is a separate `reference_lines` layer in the same panel.
7. **Events by response code**: the {{esql}} bar chart saved to the dashboard from Discover in [Step 2](#explore-data-in-discover). ES|QL chart layers reference query result columns directly in `x` and `y` (for example, `"x": { "column": "response" }`), instead of the `operation`-based form used by data view layers.
8. **Requests by file extension**: bar chart from the [Add a bar chart of requests by file extension](#add-a-bar-chart-of-requests-by-file-extension) sub-step. The `includes` filter with `as_regex: true` and value `.+` mirrors the regex applied during the inline-edit step.
9. **Traffic distribution by operating system**: pie chart from the [Expand your dashboard](#expand-your-dashboard) sub-step. Pie panels use `config.type: "pie"` with a `metrics` array and a `group_by` array.
10. **Requests by geography**: treemap from the same sub-step. Treemaps use the same `metrics` + `group_by` shape as pies.
11. **Last 100 events**: {{esql}} data table from the [Add a table of recent events with {{esql}}](#add-a-table-of-recent-events-with-esql) sub-step. Categorical columns go in `rows`, numeric columns go in `metrics`.

::::

:::::

For the full request schema, including sections, filter controls, and library-linked panels, refer to the [Dashboards API reference](https://www.elastic.co/docs/api/kibana/operation/operation-create-dashboard).
:::::::


## Navigate between Discover and dashboards [navigate-between-apps]

One of {{kib}}'s strengths is how you can move between exploring raw data and visualizing it. Here are the key navigation paths:

**From Discover to a dashboard**
:   When an {{esql}} aggregation produces a chart in Discover, select {icon}`add_to_dashboard` **Save visualization to dashboard** (or {icon}`save` **Save visualization** in earlier versions) next to the chart, then select **Add to dashboard** to send it to an existing or new dashboard. In classic mode, the chart has no save button. Select {icon}`pencil` **Edit visualization** to open the chart in **Lens**, then save it from there, as [Add Discover visualizations to dashboards](discover/use-sessions-in-dashboards.md#add-discover-visualization-classic) describes. You can also save the current view of the table to a dashboard from the Discover table toolbar, or save the entire Discover session to the library and add it as a panel from a dashboard.

**From a dashboard panel back to Discover**
:   Open the context menu on any Lens panel and select **Explore in Discover**. {{kib}} opens Discover with the panel's query and filters already applied, so you can drill into the underlying data.

**Inline and full Lens editing from a dashboard**
:   Select {icon}`pencil` on any panel to open the inline **Configuration** flyout. For deeper changes, select **Edit in Lens** in the flyout to switch to the full editor, then **Save and return** to go back to the dashboard.

**Add a new visualization directly from a dashboard**
:   From a dashboard, select **Add**, then select **Create visualization** (**Visualization** in earlier versions) to open the Lens editor, or **Create visualization (query)** (**Visualization (query)** in earlier versions) to create a chart from an {{esql}} query without going through Discover first.

:::{tip}
This back-and-forth workflow is especially useful when investigating anomalies: spot something unusual on a dashboard, jump to Discover to examine the raw events, refine your query, then save an updated visualization back to the dashboard.
:::

## Next steps [next-steps]

You've completed the core workflow, from sample data to a shareable dashboard. Here are some directions to explore next:

**Bring in your own data**
: The same workflow applies to any data in {{es}}. Use [{{agent}}](/reference/fleet/install-elastic-agents.md) to ingest your own logs, metrics, or traces. Refer to [Ingest data](/manage-data/ingest.md) for an overview of all ingestion options.

**Deepen your {{esql}} knowledge**
: {{esql}} supports advanced operations like `ENRICH`, `LOOKUP JOIN`, `DISSECT`, and `GROK`, and more to transform your data on the fly. Refer to the [{{esql}} reference](elasticsearch://reference/query-languages/esql/esql-syntax-reference.md) and [Use {{esql}} in {{kib}}](query-filter/languages/esql-kibana.md).

**Explore different types of data**
: Depending on what you monitor, you can use specialized tools:
  * **Logs**: [Explore logs in Discover](/solutions/observability/logs/explore-logs.md) with field-level filtering and log parsing.
  * **Metrics**: [Get started with system metrics](/solutions/observability/infra-and-hosts/get-started-with-system-metrics.md) and the {{infrastructure-app}}.
  * **Traces**: [Get started with {{product.apm}}](/solutions/observability/apm/get-started.md) to trace requests across distributed services.

**Try more visualization techniques**
: Build richer dashboards with the following step-by-step tutorials:
  * [Dashboard with web server data](dashboards/create-dashboard-of-panels-with-web-server-data.md)
  * [Dashboard with time series eCommerce data](dashboards/create-dashboard-of-panels-with-ecommerce-data.md)

**Add geographic context**
: The sample web logs data includes `geo.src` and `geo.dest` fields. [Maps](visualize/maps.md) lets you visualize this data on interactive maps and add them to dashboards.

**Set up alerts**
: Don't wait for problems to show up on a dashboard. [Create alerting rules](alerting/alerts/alerting-getting-started.md) to get notified when your data crosses a threshold.

**Try machine learning**
: Use {{ml}} to [detect anomalies](/explore-analyze/machine-learning/anomaly-detection/ml-getting-started.md) in time-series data, forecast trends, or categorize log messages. The sample data sets include pre-configured {{anomaly-jobs}} you can experiment with.

## Related pages [related-pages]

* [Discover](discover.md)
* [Dashboards](dashboards.md)
* [Panels and visualizations](visualize.md)
* [Lens](visualize/lens.md)
* [{{esql}} in {{kib}}](query-filter/languages/esql-kibana.md)
* [Sharing dashboards](dashboards/sharing.md)
