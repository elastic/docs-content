---
description: Use AIOps Labs in Kibana to analyze log rate spikes and drops, find patterns in log messages, and detect change points in your time series data.
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/xpack-ml-aiops.html
  - https://www.elastic.co/guide/en/serverless/current/observability-machine-learning.html
  - https://www.elastic.co/guide/en/serverless/current/observability-aiops-analyze-spikes.html
  - https://www.elastic.co/guide/en/serverless/current/observability-aiops-detect-change-points.html
applies_to:
  stack: ga
  serverless: ga
products:
  - id: kibana
  - id: cloud-serverless
---

# AIOps Labs [xpack-ml-aiops]

**AIOps Labs** is a part of {{ml-app}} in {{kib}}. It provides features that use advanced statistical methods to help you interpret your data and its behavior, so you can quickly identify the causes behind unusual changes without manually digging through the data.

::::{tip}
:applies_to: {"stack": "ga 9.4", "serverless": "ga"}
Each AIOps tool includes a date picker to control the time range for your analysis. Click **Zoom in** or **Zoom out** next to the date picker to quickly narrow or widen the time range.
::::

## Log rate analysis [log-rate-analysis]

**Log rate analysis** uses advanced statistical methods to identify reasons for increases or decreases in log rates and displays the statistically significant data in a tabular format. It helps you find and investigate causes of unusual spikes or drops through the analysis workflow view. You can examine the histogram chart of the log rates for a given {{data-source}} and find the reason behind a particular change possibly in millions of log events across multiple fields and values.

You can find log rate analysis embedded in multiple apps. In {{kib}}, you can find it under **{{ml-app}}** → **AIOps Labs** or by using the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md). Here, you can select the {{data-source}} or saved Discover session that you want to analyze.

:::{image} /explore-analyze/images/kibana-ml-log-rate-analysis-before.png
:alt: Log event histogram chart
:screenshot:
:::

To start the analysis, select a spike or drop in the log event histogram chart. It identifies statistically significant field-value combinations that contribute to the spike or drop and displays them in a table, along with an indicator of the level of impact and a sparkline showing its shape. When you hover over a row, it displays the impact on the histogram chart in more detail.

From the **Actions** column, you can:

- Inspect a field in **Discover**
- Further investigate in **Log pattern analysis**
- Copy the table row information as a query filter to the clipboard

You can also click a table row to pin it, then move the cursor to the histogram chart. It displays a tooltip with exact count values for the pinned field, which enables closer investigation.

Brushes in the chart show the baseline time range and the deviation in the analyzed data. You can move the brushes to redefine both the baseline and the deviation and rerun the analysis with the modified values.

% :::{image} /explore-analyze/images/kibana-ml-log-rate-analysis.png
% :alt: Log rate spike explained
% :screenshot:
% :::

## Log pattern analysis [log-pattern-analysis]

**Log pattern analysis** helps you to find patterns in unstructured log messages and makes it easier to examine your data. It performs categorization analysis on a selected field of a {{data-source}}, creates categories based on the data, and displays them together with a chart showing the distribution of each category and an example document that matches it.

You can find log pattern analysis under **{{ml-app}}** → **AIOps Labs** or by using the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md). Here, you can select the {{data-source}} or saved Discover session that you want to analyze. You can also access it from **Discover** as an available action for any text field.

:::{image} /explore-analyze/images/kibana-ml-log-pattern-analysis.png
:alt: Log pattern analysis UI
:screenshot:
:::

You select a field for categorization, optionally apply filters, then start the analysis, which uses the same algorithms as a {{ml}} categorization job. The table shows the analysis results and lets you open **Discover** to show or filter out the given category, which helps you further examine your log messages.

## Change point detection [change-point-detection]
```{applies_to}
stack: ga 9.5+, preview 9.0-9.4
serverless: ga
```

**Change point detection** uses the [change point aggregation](elasticsearch://reference/aggregations/search-aggregations-change-point-aggregation.md) to detect distribution changes, trend changes, and other statistically significant change points in a metric of your time series data.

To detect change points with an {{esql}} query and investigate them in **Discover**, refer to [Detect change points in Discover](/explore-analyze/discover/detect-change-points.md). The workflow on this page uses the **AIOps Labs** interface.

You can find change point detection under **{{ml-app}}** → **AIOps Labs** or by using the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md). Here, you can select the {{data-source}} or saved Discover session that you want to analyze.

:::{image} /explore-analyze/images/kibana-ml-change-point-detection.png
:alt: Change point detection UI
:screenshot:
:::

You choose a function and a metric field, and a date range, to detect change points within that range. Optionally, you can split the data by a field. If the cardinality of the split field exceeds 10,000, then only the first 10,000, sorted by document count, are analyzed. You can configure a maximum of six combinations of a function applied to a metric field, partitioned by a split field, to identify change points.

When a change point is detected, a row displays basic information including the timestamp, a preview chart, the type, its p-value, and the name and value of the split field. You can use the change point type selector to filter the results by specific types of change points.

You can further examine a selected change point in a detailed view. A chart visualizes it within the analyzed time window, which helps you interpret it. If the analysis is split by a field, {{kib}} shows a separate chart for every partition with a detected change point. Each chart displays the type of change point, its value, and the timestamp of the bucket where it's detected. The corresponding p-value indicates the magnitude of the change. Lower values indicate more significant changes.

:::{image} /explore-analyze/images/kibana-ml-change-point-detection-selected.png
:alt: Selected change points
:screenshot:
:::

You can attach change point charts to a dashboard or a case from the context menu. If the split field is selected, you can either select specific charts (partitions) or set the maximum number of top change points to plot. You can preserve the applied time range or use the time bound from the page date picker. You can also add or edit change point charts directly from the **Dashboard** app.

### Add change point charts and tables to a dashboard [change-point-dashboard]
```{applies_to}
serverless: ga
stack: ga 9.5+, preview 9.0-9.4
```

A **Change point detection** panel shows where a metric spikes, dips, or shifts, next to your other dashboard panels. You can view the results as charts or as a table.

You can add a **Change point detection** panel if you have at least the [**Read** privilege for the **Machine Learning** feature](/explore-analyze/machine-learning/setting-up-machine-learning.md#kib-security-privileges) and:

- {applies_to}`serverless: ga` A project of any type, except {{observability}} projects on the Logs Essentials tier.
- {applies_to}`stack: ga` A [Platinum or Enterprise subscription](https://www.elastic.co/subscriptions) or an active trial.

::::::{applies-switch}

:::::{applies-item} {serverless: ga, stack: ga 9.7+}

On {{stack}}, these steps require the **Enable ES|QL** [advanced setting](kibana://reference/advanced-settings.md#enableESQL) to be on. It's on by default.

1. On a dashboard in edit mode, select **Add** in the application menu and, if required, **New panel**. Then select **Change point detection** under **Machine Learning and Analytics**. A flyout opens where you set up the panel.
2. To define the query, select **Build with form** or **Write a query**:

   - With **Build with form**, {{kib}} builds the {{esql}} query from your selections:

     - **Data view**: The data to analyze. It needs a time field.
     - **Function** and **Metric field**: The value to track over time, such as the `avg` of `bytes`. The function can be `avg`, `max`, `min`, or `sum`.
     - **Split field** (optional): Looks for changes separately in each value of a keyword or IP field, such as each destination country.
     - **Partitions** (optional): After you select a split field, limits the analysis to the values you select.

   - With **Write a query**, enter an {{esql}} query that includes a [`CHANGE_POINT`](elasticsearch://reference/query-languages/esql/commands/change-point.md) command.

     For example, with the [**Sample web logs** data](/manage-data/ingest/sample-data.md), this query finds changes in the average number of bytes transferred to each destination country:

     ```esql
     FROM kibana_sample_data_logs
     | STATS avg_bytes = AVG(bytes) BY geo.dest, day = BUCKET(@timestamp, 1d)
     | CHANGE_POINT avg_bytes ON day BY geo.dest
     | WHERE type IS NOT NULL
     ```

     To get results from the sample data, set the dashboard time range from 15 days ago to 60 days from now.

3. In **View type**, select **Charts** to add change point charts, or **Table** to add the results as a Discover session panel. **Table** is available only if you have at least the **Read** privilege for the **Discover** feature.

   **Charts** shows one chart for each split value with a detected change, such as each destination country, up to 8 charts, in the order the query returns them.

   With the form, **Table** also shows **Only show detected change points**. It's on by default and leaves out the rows where no change was detected. With **Write a query**, add `| WHERE type IS NOT NULL` to your query for the same result.

4. Check the preview. **Confirm configurations** stays disabled until the preview loads without an error.

   With the sample query and **Table** selected, the preview lists each detected change, such as a spike or a dip, with its destination country:

   :::{image} /explore-analyze/images/kibana-change-point-dashboard-preview.png
   :alt: Change point detection flyout with the sample query and a preview table of spikes and dips by destination country
   :screenshot:
   :width: 50%
   :::

   If the preview shows no change points, widen the dashboard time range or try another metric. Detection needs data in at least 22 time intervals, counted separately for each split value. With the form, {{kib}} divides the time range into up to 75 intervals.

5. Select **Confirm configurations**.

**Result:** The panel appears on the dashboard.

To change a chart later, open the panel menu in edit mode and select **Edit change point detection**. The flyout opens with the panel's current settings. You can't change the view type of an existing panel. If you wrote the query yourself, or the form can't otherwise recreate the saved query, the flyout opens in **Write a query**. You edit a table like any other Discover session panel. Refer to [Manage Discover session panels on a dashboard](/explore-analyze/discover/use-sessions-in-dashboards.md#manage-discover-session-panels).

:::::

:::::{applies-item} {stack: ga 9.0-9.6}

1. On a dashboard in edit mode, open the list of panels:

   - {applies_to}`stack: ga 9.2-9.6` Select **Add** in the application menu and, if required, **New panel**.
   - {applies_to}`stack: ga 9.0-9.1` Select **Add panel** in the application menu.

2. Select **Change point detection** under **Machine Learning and Analytics**. A flyout opens where you set up the panel.
3. In **View type**, select **Charts** or **Table**.
4. Describe what to measure:

   - **Data view**: The data to analyze. It needs a time field.
   - **Function** and **Metric field**: The value to track over time, such as the `avg` of `bytes`. The function can be `avg`, `max`, `min`, or `sum`.
   - **Split field** (optional): Looks for changes separately in each value of a keyword or IP field, such as each destination country.
   - **Partitions** (optional): After you select a split field, limits the analysis to the values you select.

5. To show more or fewer change points, change **Max series**. The default is 6 and the maximum is 50. The panel shows the most significant change points first. If you select partitions, you can't change **Max series**.
6. Select **Confirm configurations**.

**Result:** The panel appears on the dashboard and follows the dashboard time range. If it shows no change points, widen the dashboard time range or try another metric.

To change the panel later, edit it from its panel menu. The same flyout opens.

:::::

::::::
