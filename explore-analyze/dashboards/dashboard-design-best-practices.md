---
navigation_title: Design best practices
description: Design Kibana dashboards that people can scan at a glance. Plan for your audience, order and group panels, and use charts, color, and text with purpose.
applies_to:
  stack: ga
  serverless: ga
products:
  - id: kibana
type: overview
---

# Dashboard design best practices [dashboard-design-best-practices]

If a dashboard feels crowded or hard to read, the cause is usually a design choice: what comes first, which panels sit together, or how much each chart tries to say. The practices on this page help you build dashboards that people can scan at a glance. They apply whether you build a dashboard in the {{kib}} UI, with the API, or with an [{{agent-builder}}](/explore-analyze/ai-features/elastic-agent-builder.md) agent.

Treat them as starting points and adjust for your data and your readers.

## Start with your audience and goal [dashboard-design-audience]

A dashboard works best when you know what it's for before you add the first panel. Answer these questions first:

- **Who reads it?** People who know the data well need shorter titles and fewer explanations than people who don't.
- **How much time do they have?** A dashboard for a quick check must read at a glance, so leave out anything that doesn't earn its space.
- **What is the main question, and what are the secondary ones?** The main question decides which panels lead. Secondary questions become supporting panels and sections.

## Order panels from summary to detail [dashboard-design-order]

Readers see the top of a dashboard first. Put the answer to the main question there, and let the detail follow for readers who want it:

1. Summary metrics, such as totals, averages, and other key performance indicators (KPIs).
2. Time series trends that show how those metrics change.
3. Breakdowns and distributions, such as rankings of the most frequent values and splits by category.
4. Detail tables.

![A dashboard wireframe with four numbered bands. Band 1 holds four summary metrics, band 2 a time series chart, band 3 a ranking and a bar chart, and band 4 a detail table.](/explore-analyze/images/kibana-dashboard-design-order.svg "")

On a 1080p screen, roughly 20–24 rows are visible without scrolling. Aim to fit your key metrics and trends in that space, usually 8–12 panels. Give the most important chart the most room: Primary charts get more width, and compact KPI metrics share a single row.

Every panel needs a purpose. Add panels when your data supports a question that readers ask, and leave out panels that only fill space.

If readers need context, start with a short text panel that says what the dashboard monitors and where its data comes from. Not every dashboard needs one. Keep the panel wide and short, because a narrow, tall panel pushes the panels beside it into awkward sizes.

Don't use text panels as section headers. They take vertical space without showing data. Use descriptive panel titles to say what each group of panels shows.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.1+` To label a whole group of panels, use the label of a [collapsible section](arrange-panels.md#collapsible-sections) instead.

## Group related panels [dashboard-design-group]

Readers assume that panels close to each other belong together. You can use that to guide them.

![Two metric panels, Inbound traffic in blue and Outbound traffic in teal, next to a line chart that draws the same two measures in the same colors and has no legend.](/explore-analyze/images/kibana-dashboard-design-group.svg "")

- **Keep related panels together.** Place panels that show the same kind of data, or that answer the same question, next to each other, ideally in the same row. When related panels sit far apart, readers have to work to connect them.
- **Match colors across related panels.** When a metric panel and a line chart use the same color for the same measure, readers can tell them apart without a legend, and you can hide the legend on the line chart.
- {applies_to}`serverless: ga` {applies_to}`stack: ga 9.1+` **Use sections to group larger dashboards.** Once a dashboard holds about six or more visualizations, [collapsible sections](arrange-panels.md#collapsible-sections) help readers find their way. Give each section one job, such as summary metrics, trends, or breakdowns, or give it one area of your data, such as a service, and repeat the summary-to-detail order inside it. Small dashboards read better without sections.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.1+` To keep the main view focused, collapse sections that hold secondary content, such as supporting panels and detail tables. A section that stays collapsed loads only when a reader expands it, so the dashboard loads faster too.

## Fill the space [dashboard-design-fill-space]

Gaps and uneven rows make a dashboard look unfinished and harder to scan:

- **Match heights in a row.** Give side-by-side panels the same height. Mismatched heights leave gaps next to the shorter panels.
- **Fill each row.** Make the widths in a row add up to the 48 columns of the dashboard grid, and avoid leaving a single chart alone in a row when it can pair with a neighbor.
- **Keep metrics small.** Group metrics in one row. A single number stretched across the full width wastes space.
- **Mix chart types.** Several time series in a row show the same kind of information repeatedly. A breakdown or a distribution next to a trend adds contrast.

![Two dashboard wireframes. In the first, a stretched metric, panels of different heights, and a lone chart leave gaps. In the second, four metrics share a row and charts of equal height fill each row.](/explore-analyze/images/kibana-dashboard-design-fill-space.svg "")

For recommended widths and heights by panel type, refer to [Dashboard grid layout and panel sizes](arrange-panels.md#dashboard-grid-layout).

## Layout examples [dashboard-layout-examples]

The following layouts apply these practices. Start from one and adjust it for your data.

**Starting point**: A metric row, two half-width charts, and a detail table.

![A wireframe on the 48-column grid with a row of four metrics, two charts side by side, and a full-width table. Each metric is 12 columns wide and 5 rows tall, each chart is 24 columns by 10 rows, and the table is 48 columns by 12 to 16 rows.](/explore-analyze/images/kibana-dashboard-design-layout-starting-point.svg "")

::::{dropdown} Screenshot
![A polished dashboard with metrics at the top, time series charts in the middle, and a bar chart and table at the bottom](/explore-analyze/images/kibana-learning-tutorial-dashboard-polished.png "")
::::

**Dense layout**: Six compact metrics, two rows of three charts at third width, and a table.

![A wireframe on the 48-column grid with a row of six metrics, two rows of three charts, and a full-width table. Each metric is 8 columns wide and 5 rows tall, each chart is 16 columns by 10 rows, and the table is 48 columns by 12 to 16 rows.](/explore-analyze/images/kibana-dashboard-design-layout-dense.svg "")

::::{dropdown} Screenshot
![A Kibana dashboard showing KPI metrics at the top, followed by charts and a data table](/explore-analyze/images/kibana-dashboard-overview.png "")
::::

## Match the chart to your data [dashboard-design-chart-choice]

The right chart makes a pattern obvious. Use the following table to decide, and refer to each chart's page for its settings:

| Panel type | Use it when you want to |
| ---------- | ----------------------- |
| [Metric](../visualize/charts/metric-charts.md) | Show a single number, such as a count, an average, or a KPI. Add a secondary metric or a background chart for context, and leave out the panel title because the metric shows its own label. |
| [Gauge](../visualize/charts/gauge-charts.md) | Show a value within a range, progress toward a goal, or performance against thresholds. |
| [Line](../visualize/charts/line-charts.md), [area](../visualize/charts/area-charts.md), and [bar](../visualize/charts/bar-charts.md) charts | Show trends over time, compare several series, or show distributions. |
| [Heat map](../visualize/charts/heat-map-charts.md) | Show density or intensity when both axes are buckets, such as errors by service and by hour. |
| [Tag cloud](../visualize/charts/tag-cloud-charts.md) | Size short terms, such as tags or status codes, by how often they occur. For long text, such as error messages, use a table. |
| [Region map](../visualize/charts/region-map-charts.md) | Compare a metric across geographic regions. |
| [Table](../visualize/charts/tables.md) | Show exact values, sortable columns, or a breakdown across several fields. |
| [Pie](../visualize/charts/pie-charts.md) | Show parts of a whole for a few categories, ideally fewer than seven. |
| [Treemap](../visualize/charts/treemap-charts.md) | Compare sizes across many categories, or show a hierarchy. |
| [Waffle](../visualize/charts/waffle-charts.md) | Show a percentage or a few proportions as a grid of squares. |
| [Mosaic](../visualize/charts/mosaic-charts.md) | Show how two categories combine, such as request method by status code. |

A few choices make a chart easier to read:

- **Use area charts for up to three series when volume matters.** With more series, the fills overlap and hide each other, so use a line chart.
- **Use a stacked bar chart when small values matter.** Steep lines in an area chart can hide small values next to large ones.
- **Replace a chart that has a single bar.** A bar chart with one bar says little. Show that value as a metric.
- **Give time series room to run wide.** Wide shapes show trends and small variations best. Avoid charts that are very narrow or very short.

![Two charts of the same six series. In the area chart, overlapping fills hide each other. In the line chart, every series stays visible.](/explore-analyze/images/kibana-dashboard-design-chart-choice.svg "")

## Use color with purpose [dashboard-design-color]

Color helps readers when it carries meaning and distracts them when it doesn't:

- **Start with the default palettes.** They give your panels consistent colors without choosing each one. To use one palette across every panel, turn on **Sync color palettes across panels** in the dashboard settings.
- **Add color only where it means something.** Use neutral colors for general elements and one accent color for the behavior you want readers to notice. Keep red, yellow, and green for status.
- **Keep one color per category.** When a service or a status code appears in several panels, give it the same color in each.
- **Color the value, not the whole panel.** In a metric, color the number rather than the panel background, and only when the value means something, such as an error rate against a threshold.
- **Limit custom colors.** If you need brand colors, use only a few, and keep enough contrast between them and the background for everyone to read.

![Two bar charts. In the first, every bar has a different color. In the second, all bars are neutral except one blue accent bar. A strip shows the ten colors of the default Elastic palette.](/explore-analyze/images/kibana-dashboard-design-color.svg "")

## Keep titles, labels, and numbers short [dashboard-design-text]

Text that repeats what the chart already shows takes space from the data:

- **Describe the dashboard.** Give it a title and a description that say what it measures.
- **Write panel titles that explain the chart.** A self-explanatory title lets you hide the axis titles and leave more room for the data. Leave out the title when the panel already shows its own label, as metrics do. To change a panel title, refer to [Customize a panel's title, description, and border](arrange-panels.md#customize-panel-settings).
- **Cut repeated words.** If most panels on a dashboard show usage, the word "usage" doesn't need to appear in every title and label.
- **Use few decimals and natural units.** Show as many decimals as readers need and no more, and use the unit that fits the data, such as percentages, bytes, or durations. When readers need exact values, use a table.
- **Show legends where they help.** Place the legend at the bottom of the chart. Show it when a chart has several series, and hide it when the chart has one series or when matching colors already identify the series.
- **Keep margins between panels.** Turn on **Use margins between panels** in the [dashboard settings](create-dashboard.md#create-dashboard-steps) so panels stay visually separate.

![Two line charts of the same data. The first has a generic title, two axis titles, and a legend for one series. The second has the title Inbound traffic (KB/s) and no axis titles or legend.](/explore-analyze/images/kibana-dashboard-design-text.svg "")

## Add controls for the fields people filter by [dashboard-design-controls]

Filter controls let readers narrow the whole dashboard without editing a query. Three to five controls on the fields people ask about, such as service, host, or status code, usually cover the common questions.

![A dashboard with three controls at the top, Service, Host, and Status code, followed by four metrics and a time series chart.](/explore-analyze/images/kibana-dashboard-design-controls.svg "")

Select fields with a limited set of values. A control on a field with many unique values, such as an ID, produces a long list that is hard to use. Skip controls on a dashboard that already covers a single entity, such as one host.

For the steps to add controls, refer to [Dashboard controls](../visualize/dashboard-controls.md).

## Let an agent apply these practices [dashboard-design-ai]

If you'd rather not apply these practices by hand, an agent can build or improve a dashboard for you:

- {applies_to}`serverless: ga` {applies_to}`stack: preview =9.4, ga 9.5+` [Create dashboards using AI](create-dashboards-using-ai.md): Generate a dashboard from a request in natural language.
- {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` [Enhance a dashboard with AI](enhance-dashboard-with-ai.md): Improve the text, layout, and chart styling of a dashboard that you already built.

[{{agent-builder}}](/explore-analyze/ai-features/elastic-agent-builder.md) agents and the [kibana-dashboards agent skill](https://github.com/elastic/agent-skills/tree/main/skills/kibana/kibana-dashboards) apply these practices by default, for example when you enhance a dashboard with AI. Results can vary between runs, so review the dashboard before you save it.

## Related pages [dashboard-design-related]

- [Organize dashboard panels](arrange-panels.md): Set the grid size of each panel, group panels in collapsible sections, and move or resize panels.
- [Create a dashboard from the {{kib}} UI](create-dashboard.md): Build a dashboard panel by panel.
- [Lens visualizations](../visualize/lens.md): Create the charts that you add to a dashboard.
