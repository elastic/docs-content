---
navigation_title: Waffle charts
applies_to:
  stack: ga
  serverless: ga
products:
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
description: Create waffle charts to show percentages as discrete units, visualize survey results, and compare similarly-sized proportions.
---

# Build waffle charts with {{kib}}

Waffle charts display data as a 10x10 grid of small squares, where each square represents 1% of the whole. They are ideal for showing percentages, visualizing survey results, and making proportions intuitive by representing data as discrete units. They work best with fewer than 10 categories.

Like [pie charts](pie-charts.md), waffle charts show part-to-whole relationships. However, waffle charts make it easier to compare similarly-sized proportions (for example, 23% vs. 27%) because areas in a grid are easier to distinguish than angles in a circle. Choose a pie chart when you have a small number of slices (2-4) with clearly different sizes, or when you want to use a donut layout.

You can build a waffle chart in {{kib}} in either of these ways:

- [With the point-and-click editor](#build-a-waffle-chart)
- [With an {{esql}} query](#build-a-waffle-chart-with-esql)

To automate chart or dashboard creation, use the [Dashboards and Visualizations APIs](../../dashboards/create-dashboards-programmatically.md). To create dashboards from natural-language instructions, use [{{agent-builder}} or the {{product.kibana}} dashboards agent skill](../../dashboards/create-dashboards-using-ai.md).

![Example Lens waffle charts showing response status breakdown and OS distribution](/explore-analyze/images/waffle-chart-example.png)

## Create a waffle chart [create-a-waffle-chart]

### Create a waffle chart with the point-and-click editor [build-a-waffle-chart]

:::{include} ../../_snippets/lens-prerequisites.md
:::

To build a waffle chart:

::::::{stepper}
:toc: false

:::::{step} Access Lens
:::{include} ../../_snippets/access-lens.md
:::
:::::

:::::{step} Set the visualization to Waffle
New visualizations often start as **Bar** charts.

Using the **Visualization type** dropdown, select **Waffle**.
:::::

:::::{step} Define the data to show
1. Select the {{data-source}} that contains your data.
2. Configure the [**Group by**](#group-by-settings) dimension to define the categories. Each category is displayed as a colored section of the waffle.
3. Configure the [**Metric**](#metric-settings) dimension to define the value for each category. This determines how many squares each category occupies.

Optionally:
   - Enable [**Multiple metrics**](#percentage-completion) in the layer settings to define each category as a separate metric.

The chart preview updates to show a grid of colored squares. Each color represents a category, and the number of squares reflects its proportion of the total.
:::::

:::::{step} Save the chart
:::{include} ../../_snippets/save-visualization.md
:::
:::::

::::::

### Create a waffle chart with an {{esql}} query [build-a-waffle-chart-with-esql]

:::{include} ../../_snippets/esql-visualization-prerequisites.md
:::

A waffle chart needs a categorical column to define its color groups and a numeric metric column to determine each group's share of the squares. In this query, `BY` returns one row for each operating system, `COUNT` provides its metric value, and `SORT` and `LIMIT` retain the five most common operating systems:

```esql
FROM kibana_sample_data_logs
| STATS requests = COUNT(*) BY machine.os.keyword
| SORT requests DESC
| LIMIT 5
```

To build the chart:

1. [Create an {{esql}} visualization](../esorql.md#_create_from_dashboard) and run the query.
2. Set the visualization type to **Waffle**.
3. Assign `machine.os.keyword` to **Group by** and `requests` to **Metric**.
4. Customize the chart appearance using the [waffle chart settings](#waffle-chart-settings).
5. Select **Apply and close**.

The chart preview shows the relative share of requests from each operating system.

## Apply waffle chart best practices [waffle-chart-best-practices]

After building the chart with the point-and-click editor or an {{esql}} query, customize its appearance for your data and audience:

**Limit categories**
:   Keep your waffle chart to a maximum of 6-8 categories. More categories make the chart difficult to read.

**Use intuitive colors**
:   Assign colors that have semantic meaning when possible (for example, green for success, red for errors). Use the [color mapping feature](../lens.md#assign-colors-to-terms) for consistent coloring.

**Order categories meaningfully**
:   Arrange categories from largest to smallest or in a natural order (such as satisfaction ratings from low to high).

Refer to [Waffle chart settings](#waffle-chart-settings) for all waffle chart configuration options. For panel sizing and layout guidance, refer to [Organize dashboard panels](../../dashboards/arrange-panels.md#dashboard-grid-layout).

## Advanced waffle chart scenarios

### Show percentage completion with multiple metrics [percentage-completion]

You can use **Multiple metrics** to show progress toward a goal, with filled squares for completed work and empty squares for remaining work.

#### Example: Revenue progress toward a sales target

This example uses the **Kibana Sample Data eCommerce** data set. If you haven't installed it yet, refer to [Sample data](/manage-data/ingest/sample-data.md) for instructions.

1. Create a **Waffle** chart using the **Kibana Sample Data eCommerce** {{data-source}}.
2. Open the layer settings:

   ::::{applies-switch}
   :display: list

   :::{applies-item} { serverless: ga, stack: ga 9.3 }
   Select {icon}`gear` **Settings**/**Layer settings**.
   :::

   :::{applies-item} stack: ga 9.0-9.2
   Select {icon}`boxes_horizontal`, then select **Layer settings**.
   :::
   ::::

3. Select **Multiple metrics**, then close the layer settings.
4. Add two metrics:
   - **Revenue earned**: Set to `Sum` of `taxful_total_price`. Name it "Revenue earned" and assign a green color.
   - **Remaining to goal**: Set to a [formula](/explore-analyze/visualize/lens.md#lens-formulas): `500000 - sum(taxful_total_price)`. Name it "Remaining to goal" and assign a gray color.
5. The chart shows how close revenue is to the $500,000 target. Each green square represents 1% of the goal achieved.

![Waffle chart showing revenue progress toward a sales target](/explore-analyze/images/waffle-scenario-completion.png "=70%")

:::::::{dropdown} Create this chart using the API
:applies_to: { stack: "ga 9.5+, preview =9.4", serverless: ga }

This example uses two metrics without a `group_by` to create a goal-tracking waffle: one metric shows earned revenue and the other calculates the gap to a $500K target.


:::{include} ../../_snippets/api-payload-version-note.md
:::

:::::{tab-set}

::::{tab-item} Console
:sync: api-console
```console
POST kbn://api/visualizations
{
  "type": "waffle", <1>
  "title": "Revenue progress toward sales target",
  "filters": [],
  "query": { "expression": "" },
  "legend": { "size": "auto" },
  "metrics": [
    {
      "operation": "sum", <2>
      "field": "taxful_total_price",
      "label": "Revenue earned",
      "format": {
        "type": "number"
      },
      "filter": { "expression": "" }
    },
    {
      "operation": "formula", <3>
      "formula": "500000 - sum(taxful_total_price)",
      "label": "Remaining to goal",
      "format": {
        "type": "number"
      },
      "filter": { "expression": "" }
    }
  ],
  "data_source": {
    "type": "data_view_spec",
    "index_pattern": "kibana_sample_data_ecommerce",
    "time_field": "order_date"
  },
  "styling": { "values": { "mode": "percentage" } }
}
```

1. `waffle` renders a 10x10 grid of squares where each square represents 1% of the whole.
2. The first metric fills squares proportionally to earned revenue, showing progress at a glance.
3. The `formula` metric computes the gap between a $500K target and actual revenue, filling the remaining squares.

::::

::::{tab-item} curl
:sync: api-curl
```bash
curl -X POST "${KIBANA_URL}/api/visualizations" \
  -H "Authorization: ApiKey ${API_KEY}" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
  "type": "waffle", <1>
  "title": "Revenue progress toward sales target",
  "filters": [],
  "query": { "expression": "" },
  "legend": { "size": "auto" },
  "metrics": [
    {
      "operation": "sum", <2>
      "field": "taxful_total_price",
      "label": "Revenue earned",
      "format": {
        "type": "number"
      },
      "filter": { "expression": "" }
    },
    {
      "operation": "formula", <3>
      "formula": "500000 - sum(taxful_total_price)",
      "label": "Remaining to goal",
      "format": {
        "type": "number"
      },
      "filter": { "expression": "" }
    }
  ],
  "data_source": {
    "type": "data_view_spec",
    "index_pattern": "kibana_sample_data_ecommerce",
    "time_field": "order_date"
  },
  "styling": { "values": { "mode": "percentage" } }
}'
```

1. `waffle` renders a 10x10 grid of squares where each square represents 1% of the whole.
2. The first metric fills squares proportionally to earned revenue, showing progress at a glance.
3. The `formula` metric computes the gap between a $500K target and actual revenue, filling the remaining squares.

::::

:::::

For more information, refer to the [Visualizations API](https://www.elastic.co/docs/api/doc/kibana/group/endpoint-visualizations).
:::::::

## Waffle chart settings [waffle-chart-settings]

Customize your waffle chart to display exactly the information you need, formatted the way you want.

### Group by settings [group-by-settings]

The **Group by** dimension defines how the waffle is divided into colored sections. Waffle charts support a single **Group by** dimension.

**Data**
:   The **Group by** dimension supports the following functions:

    :::{include} ../../_snippets/lens-bucket-top-values.md
    :::
      :::{include} ../../_snippets/lens-rank-by-options.md
      :::
      :::{include} ../../_snippets/lens-breakdown-advanced-settings.md
      :::
    :::{include} ../../_snippets/lens-bucket-date-histogram.md
    :::
      :::{include} ../../_snippets/lens-histogram-settings.md
      :::
    :::{include} ../../_snippets/lens-bucket-intervals.md
    :::
    :::{include} ../../_snippets/lens-bucket-filters.md
    :::

    :::{include} ../../_snippets/lens-collapse-by.md
    :::

**Appearance**
:   - **Name**: Customize the legend label.
    - **Color mapping**: Select a color palette or assign specific colors to categories. Refer to [Assign colors to terms](../lens.md#assign-colors-to-terms) for details.

### Metric settings [metric-settings]

The **Metric** dimension defines the value for each category, determining how many squares each section occupies.

**Data**
:   The value that determines how many squares each category fills. When you drag a field onto the chart, {{kib}} suggests a function based on the field type. You can use aggregation functions like `Sum`, `Average`, `Count`, `Median`, and more, or create custom calculations with [formulas](/explore-analyze/visualize/lens.md#lens-formulas).

    :::{include} ../../_snippets/lens-value-advanced-settings.md
    :::

**Appearance**
:   - **Name**: Customize the metric label displayed in tooltips and legends.
    - **Value format**: Control how numeric values are displayed (number, percent, bytes, and more).
    - **Series color**: When using multiple metrics without a **Group by** dimension, assign a specific color to each metric.

### General layout [appearance-options]

When creating or editing a visualization, you can customize the legend from the ![Legend icon](/explore-analyze/images/kibana-legend-icon.svg "") **Legend** menu.

:::{note}
Waffle charts do not have configurable style settings. The chart automatically displays labels and percentages on each section.
:::

#### Legend settings

**Visibility**
:   Specify whether to automatically show the legend or hide it:
    - **Auto**: Show the legend when there are multiple categories.
    - **Show**: Always show the legend (default).
    - **Hide**: Never show the legend.

**Width**
:   Control the width of the legend panel. Select **Auto**, **Small**, **Medium**, **Large**, or **Extra large**. **Auto** sizes the legend to fit its labels, and the other options set a fixed width. The default and available options depend on your environment:

    ::::{applies-switch}
    :display: list

    :::{applies-item} { serverless: ga, stack: ga 9.6+ }
    **Auto** is the default.
    :::

    :::{applies-item} stack: ga 9.0-9.5
    **Medium** is the default. **Auto** is available in the interface only for charts whose width is already set to **Auto**, for example charts created with the API, or charts created before 8.3 that had no width set.
    :::
    ::::

**Show value**
:   Toggle whether to display the numeric value alongside each legend entry. This is enabled by default.

**Label truncation**
:   Toggle whether to truncate long legend labels. When enabled, set the **Line limit** to control how many lines to display before truncating (1-5, default: 1).

## Waffle chart examples

<!-- MAINTENANCE: the API payload examples in this section were verified
against the Visualizations API spec. To re-verify after a schema change, run:
  KIBANA_URL=… API_KEY=… python3 .github/scripts/verify-lens-api-examples.py --file waffle-charts.md
See .github/scripts/verify-lens-api-examples.py for full usage. -->

The following examples show various configuration options for building impactful waffle charts.

**Response status breakdown**
:   Visualize the proportion of successful and failed HTTP requests at a glance:

    * Example based on: {{kib}} Sample Data Logs
    * **Group by**: Filters
      - "Success (2xx/3xx)": `response.keyword >= "200" AND response.keyword < "400"`
      - "Client errors (4xx)": `response.keyword >= "400" AND response.keyword < "500"`
      - "Server errors (5xx)": `response.keyword >= "500"`
    * **Metric**: Count
    * **Color mapping**: Green for success, yellow for client errors, red for server errors

![Waffle chart showing response status breakdown](/explore-analyze/images/waffle-example-response-status.png "=70%")

:::::::{dropdown} Create this chart using the API
:applies_to: { stack: "ga 9.5+, preview =9.4", serverless: ga }

This example uses `filters` grouping to define three custom categories based on HTTP response code ranges, each filling a proportional section of the waffle grid.


:::{include} ../../_snippets/api-payload-version-note.md
:::

:::::{tab-set}

::::{tab-item} Console
:sync: api-console
```console
POST kbn://api/visualizations
{
  "type": "waffle",
  "title": "Response status breakdown",
  "filters": [],
  "query": { "expression": "" },
  "legend": { "size": "auto" },
  "metrics": [
    {
      "operation": "count",
      "format": { "type": "number" },
      "filter": { "expression": "" }
    }
  ],
  "group_by": [
    {
      "operation": "filters", <1>
      "filters": [
        {
          "filter": { "expression": "response.keyword >= \"200\" AND response.keyword < \"400\"" },
          "label": "Success (2xx/3xx)"
        },
        {
          "filter": { "expression": "response.keyword >= \"400\" AND response.keyword < \"500\"" },
          "label": "Client errors (4xx)"
        },
        {
          "filter": { "expression": "response.keyword >= \"500\"" },
          "label": "Server errors (5xx)"
        }
      ],
      "color": { <2>
        "mode": "categorical",
        "palette": "default",
        "mapping": [
          { "values": ["Success (2xx/3xx)"], "color": { "type": "color_code", "value": "#209280" } },
          { "values": ["Client errors (4xx)"], "color": { "type": "color_code", "value": "#D6BF57" } },
          { "values": ["Server errors (5xx)"], "color": { "type": "color_code", "value": "#CC5642" } }
        ]
      }
    }
  ],
  "data_source": {
    "type": "data_view_spec",
    "index_pattern": "kibana_sample_data_logs",
    "time_field": "timestamp"
  },
  "styling": { "values": { "mode": "percentage" } }
}
```

1. `filters` creates one waffle section per KQL query, letting you define arbitrary status categories rather than grouping by raw field values.
2. `color` assigns explicit hex colors to each category by label — green for success, yellow for client errors, red for server errors.

::::

::::{tab-item} curl
:sync: api-curl
```bash
curl -X POST "${KIBANA_URL}/api/visualizations" \
  -H "Authorization: ApiKey ${API_KEY}" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
  "type": "waffle",
  "title": "Response status breakdown",
  "filters": [],
  "query": { "expression": "" },
  "legend": { "size": "auto" },
  "metrics": [
    {
      "operation": "count",
      "format": { "type": "number" },
      "filter": { "expression": "" }
    }
  ],
  "group_by": [
    {
      "operation": "filters", <1>
      "filters": [
        {
          "filter": { "expression": "response.keyword >= \"200\" AND response.keyword < \"400\"" },
          "label": "Success (2xx/3xx)"
        },
        {
          "filter": { "expression": "response.keyword >= \"400\" AND response.keyword < \"500\"" },
          "label": "Client errors (4xx)"
        },
        {
          "filter": { "expression": "response.keyword >= \"500\"" },
          "label": "Server errors (5xx)"
        }
      ],
      "color": { <2>
        "mode": "categorical",
        "palette": "default",
        "mapping": [
          { "values": ["Success (2xx/3xx)"], "color": { "type": "color_code", "value": "#209280" } },
          { "values": ["Client errors (4xx)"], "color": { "type": "color_code", "value": "#D6BF57" } },
          { "values": ["Server errors (5xx)"], "color": { "type": "color_code", "value": "#CC5642" } }
        ]
      }
    }
  ],
  "data_source": {
    "type": "data_view_spec",
    "index_pattern": "kibana_sample_data_logs",
    "time_field": "timestamp"
  },
  "styling": { "values": { "mode": "percentage" } }
}'
```

1. `filters` creates one waffle section per KQL query, letting you define arbitrary status categories rather than grouping by raw field values.
2. `color` assigns explicit hex colors to each category by label — green for success, yellow for client errors, red for server errors.

::::

:::::

For more information, refer to the [Visualizations API](https://www.elastic.co/docs/api/doc/kibana/group/endpoint-visualizations).
:::::::

**OS distribution**
:   Show the distribution of operating systems used by your website visitors:

    * Example based on: {{kib}} Sample Data Logs
    * **Group by**: `machine.os.keyword` (Top 5 values)
    * **Metric**: Count

![Waffle chart showing OS distribution](/explore-analyze/images/waffle-example-os.png "=70%")

:::::::{dropdown} Create this chart using the API
:applies_to: { stack: "ga 9.5+, preview =9.4", serverless: ga }

This example creates a waffle chart grouped by operating system, where each colored section represents a different OS and its size shows the proportion of visitors using it.


:::{include} ../../_snippets/api-payload-version-note.md
:::

:::::{tab-set}

::::{tab-item} Console
:sync: api-console
```console
POST kbn://api/visualizations
{
  "type": "waffle",
  "title": "OS distribution",
  "filters": [],
  "query": { "expression": "" },
  "legend": { "size": "auto" },
  "metrics": [{ "operation": "count", "format": { "type": "number" }, "filter": { "expression": "" } }],
  "group_by": [ <1>
    {
      "operation": "terms",
      "fields": ["machine.os.keyword"],
      "limit": 5
    }
  ],
  "data_source": {
    "type": "data_view_spec",
    "index_pattern": "kibana_sample_data_logs",
    "time_field": "timestamp"
  },
  "styling": { "values": { "mode": "percentage" } } <2>
}
```

1. `group_by` splits the waffle into sections by `machine.os.keyword`, with the top 5 OSes each getting a proportionally sized colored section.
2. `percentage` mode labels each section with its share of total traffic, which maps naturally to the waffle's 100-square grid.

::::

::::{tab-item} curl
:sync: api-curl
```bash
curl -X POST "${KIBANA_URL}/api/visualizations" \
  -H "Authorization: ApiKey ${API_KEY}" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
  "type": "waffle",
  "title": "OS distribution",
  "filters": [],
  "query": { "expression": "" },
  "legend": { "size": "auto" },
  "metrics": [{ "operation": "count", "format": { "type": "number" }, "filter": { "expression": "" } }],
  "group_by": [ <1>
    {
      "operation": "terms",
      "fields": ["machine.os.keyword"],
      "limit": 5
    }
  ],
  "data_source": {
    "type": "data_view_spec",
    "index_pattern": "kibana_sample_data_logs",
    "time_field": "timestamp"
  },
  "styling": { "values": { "mode": "percentage" } } <2>
}'
```

1. `group_by` splits the waffle into sections by `machine.os.keyword`, with the top 5 OSes each getting a proportionally sized colored section.
2. `percentage` mode labels each section with its share of total traffic, which maps naturally to the waffle's 100-square grid.

::::

:::::

For more information, refer to the [Visualizations API](https://www.elastic.co/docs/api/doc/kibana/group/endpoint-visualizations).
:::::::
