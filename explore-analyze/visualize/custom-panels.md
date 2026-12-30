---
navigation_title: Custom panels
description: Add custom HTML panels to Kibana dashboards with Liquid templates and ES|QL queries. Generate the panel with Agent Builder chat or write the template yourself.
applies_to:
  stack: preview 9.6+
  serverless: preview
products:
  - id: kibana
type: how-to
---

# Custom panels for {{kib}} dashboards [custom-panels]

With a custom panel, you add layouts to a {{kib}} dashboard that other panel types can't produce: status boards, scorecards with colored badges, branded banners, or blocks that mix text with query results. You describe the panel in {{agent-builder}} chat, or write the HTML and CSS template yourself. To show data, add an {{esql}} query and place its results in the template with [Liquid](https://liquidjs.com/) tags, a template syntax for inserting values into HTML.

:::{image} /explore-analyze/images/custom-panels-dashboard.png
:alt: Dashboard made of custom panels: a narrative summary with a health score, four KPI tiles, and a Sankey diagram of traffic by destination, platform, and status
:screenshot:
:::

## Requirements [custom-panels-requirements]

To add custom panels to a dashboard, you need:

- **All** privilege for the **Dashboard** feature in {{kib}}.
- [{{agent-builder}} set up](/explore-analyze/ai-features/agent-builder/get-started.md) in your deployment or project, if you want to generate or refine panels with chat. Without it, you can still write templates yourself.
- Data that you can query with {{esql}}, if you want the panel to show query results. If you're new to {{esql}}, refer to [](/explore-analyze/query-filter/languages/esql-kibana.md).

## When to use a custom panel [custom-panels-when-to-use]

Use the panel type that fits your data, and choose a custom panel only when none of the standard types does:

- For standard charts such as time series, bar, pie, metric, or tables, use [Visualizations](lens.md), with or without an [{{esql}} query](esorql.md).
- For scatter plots, small multiples, or layered charts, use [Vega](custom-visualizations-with-vega.md).
- For text without data, use a [Markdown text panel](text-panels.md).
- For any other layout that HTML and CSS can express, use a custom panel. For example:
  - Chart types that aren't available in regular {{kib}} visualizations and are complex to build with Vega, such as flowcharts, Sankey diagrams, or Gantt charts.
  - Tables with conditional formatting more advanced than regular {{kib}} visualization options.
  - Banners with your logo or brand colors. Place the logo as inline SVG in the template and it travels with the dashboard when you export it to another space or deployment. Uploaded [image panels](image-panels.md) lose their files on export.
  - Summary cards that combine several metrics, with badges, thresholds, or CSS-only tabs that switch between views.

When you ask {{agent-builder}} to build a dashboard, the agent follows the same order and creates a custom panel only when nothing else fits.

## How custom panels work [custom-panels-how-they-work]

A custom panel stores two things:

- A **template**: HTML, CSS, and, when the panel has a query, Liquid tags that insert the query results. The template is what renders.
- An optional **{{esql}} query**. When the panel has a query, {{kib}} runs it and fills the template with the results.

   {applies_to}`serverless: preview` {applies_to}`stack: preview 9.7+` A panel can hold up to 10 queries, for example to show headline numbers next to a ranked list. Refer to [Use several queries in one panel](#custom-panels-several-queries).

When chat generates a panel, it writes the template once, at creation or edit time. Rendering never calls the model again, so the panel loads as fast as any other {{esql}} panel. Templates render in a sandbox that blocks scripts and external resources. For details, refer to [Limitations](#custom-panels-limitations).

## Create a custom panel [custom-panels-create]

A custom panel needs a template and, to show values from your data, an {{esql}} query. You can write the template yourself or generate it with {{agent-builder}}. Start from the dashboard to add the panel where you want it and work in the flyout. Start from a conversation to let the agent build the panel, or a whole dashboard, for you.

### Start from the dashboard [custom-panels-create-from-dashboard]

1. Open your dashboard in **Edit** mode.
2. Select **Add** in the application menu.
3. Select **Custom** under **Other visualizations**.

   :::{image} /explore-analyze/images/custom-panels-add-flyout.png
   :alt: Add to dashboard flyout with the Custom entry highlighted under Other visualizations
   :screenshot:
   :width: 50%
   :::

   {{kib}} adds an empty panel and opens the **Create custom panel** flyout.

   :::{image} /explore-analyze/images/custom-panels-create-flyout.png
   :alt: Dashboard in edit mode with an empty custom panel that reads Create your custom panel, next to the Create custom panel flyout with the Template (HTML) editor and the Data source (ES|QL) section
   :screenshot:
   :::

4. Provide the template and, optionally, the {{esql}} query that returns the data required by the template. You have several options to define these elements:

   - Manually, in **Template (HTML)** and **Data sources (ES|QL)**. For the template syntax, refer to [Write a template](#custom-panels-write-a-template). For the {{esql}} query, refer to [](/explore-analyze/query-filter/languages/esql-kibana.md).
   - Using AI. Select **Generate with chat** and describe the panel. The flyout closes and a conversation opens with the panel attached. When the answer completes, the panel shows the generated template and, if the panel shows values from your data, its query. Save the dashboard, or refer to [Refine a custom panel with chat](#custom-panels-refine-with-chat) to adjust the result.

5. If you chose to provide the template and the query manually, select **Search** (or **Preview data**, depending on your {{stack}} version) to check the returned columns. The preview shows up to five rows and shortens long cell values. Hover over a shortened cell to see the full value.

   If the flyout reports that the query isn't connected to the dashboard time filter, add a `WHERE` clause with the `?_tstart` and `?_tend` parameters on your time field. Refer to [Connect the panel to the time filter](#custom-panels-time-filter).

6. Select **Run preview** to render your draft in the panel without saving it.

   If the query or the template is invalid, the panel shows **Failed to render panel** with the {{esql}} or Liquid error.

7. Select **Apply and close**.

   If you select **Cancel** instead, {{kib}} removes the new panel.

8. Save the dashboard.

The panel now shows your content. If it has a query, change the dashboard time range to confirm that the content updates.

### Start from a conversation [custom-panels-create-with-chat]

1. Open [{{agent-builder}} chat](/explore-analyze/ai-features/agent-builder/chat.md). To add the panel to an existing dashboard, open that dashboard first and select **AI Agent** in the header, which opens the [chat sidebar](/explore-analyze/ai-features/agent-builder/standalone-and-flyout-modes.md#sidebar-mode) with the dashboard attached. From a conversation without a dashboard, the agent shows a single panel inline in the conversation, or builds a new dashboard when you ask for one.

   You can also select **Add** → **Custom** → **Generate with chat** from an existing dashboard.
2. Describe the panel you want. The agent chooses the panel type and uses a custom panel only when a standard visualization doesn't fit. If you want a custom panel, say so in the prompt by asking for a custom panel or an HTML panel. For example:

   - "Create a custom panel with a health status card for each host."
   - "Create an HTML banner with an animated image."
   - "Create a custom panel that shows how data flows across the services."

3. Review the result. When the panel needs data, the agent writes the {{esql}} query, samples its results, and generates a template that matches the returned columns. The panel renders on the dashboard, in the conversation's dashboard preview, or inline in the conversation. To keep an inline panel, [save it to a dashboard](/explore-analyze/ai-features/agent-builder/agent-builder-dashboards-and-visualizations.md#how-single-visualizations-appear-in-chat).

   :::{image} /explore-analyze/images/custom-panels-sankey-chat.png
   :alt: Dashboard with a Sankey diagram custom panel next to the Agent Builder conversation that created it
   :screenshot:
   :::

4. Save the dashboard, or keep chatting to the agent to change the panel.

For saving, previewing, and syncing agent-created dashboards, refer to [Dashboards and visualizations in {{agent-builder}} chat](/explore-analyze/ai-features/agent-builder/agent-builder-dashboards-and-visualizations.md).

## Edit a custom panel [custom-panels-edit]

1. In **Edit** mode, hover over the panel and select {icon}`pencil` **Edit Custom panel configuration**.

   The **Edit custom panel** flyout opens with the current template and queries.

2. Change the template, the query, or both. Use **Search** (or **Preview data**, depending on your {{stack}} version) to check the query results and **Run preview** to render your draft in the panel.

   If you change only the query, {{kib}} fills the existing template with the new results. Make sure the column names in the template match the new query output.

   If the query or the template is invalid, the panel shows **Failed to render panel** with the {{esql}} or Liquid error. Select **Search** before you apply to catch query errors early. For a chat-generated template, paste the error into the conversation and the agent corrects the template.

3. Select **Apply and close**, then save the dashboard.

The panel shows the updated content. If you changed the query, change the dashboard time range to confirm that the content updates.

To reuse a template in another panel, select the {icon}`copy` **Copy template** button in the editor to copy it to your clipboard.

## Refine a custom panel with chat [custom-panels-refine-with-chat]

When a panel is attached to a conversation, the agent can change its template and query, and each answer keeps a version you can go back to. To attach a panel, select **Refine with chat** in the **Edit custom panel** flyout. On an empty panel, the button reads **Generate with chat**. A new conversation opens with the panel attached as **Custom panel**.

1. Describe the panel or the change you want. The agent updates the template, the query, or both, and the panel on the dashboard updates when the answer completes. The answer also includes a card that shows that version of the panel, so you can review the result without leaving the conversation.
2. To go back to an earlier version, select **Preview** on the card of that answer. **Preview** applies that version to the panel on the dashboard. Each answer adds a card for its version, and the newest version is already applied to the panel. Keep the dashboard open while you do this.
3. Save the dashboard to keep the result.

The panel shows the version you applied last, and that version is what the dashboard saves.

Each card shows its version of the panel using the dashboard's time range, query bar, filters, and {{esql}} variable controls from the moment you opened the conversation. The card doesn't follow later changes to the dashboard, so it can differ from the panel on the dashboard. It also caps the height of very tall panels. To see a version at full height and with the current dashboard settings, apply it to the panel on the dashboard with **Preview**.

## Use several queries in one panel [custom-panels-several-queries]
```{applies_to}
serverless: preview
stack: preview 9.7+
```

One {{esql}} query returns one table of results. When a panel needs results of different kinds, such as headline numbers next to a ranked list, give it one query for each. A panel can hold up to 10 queries. {{kib}} runs all of them with the dashboard's time range, query bar, filters, and {{esql}} variable controls, and the template reads the results in the order of the query tabs.

To add queries in the flyout:

1. Open the **Create custom panel** or **Edit custom panel** flyout and enter your first query in **Data sources (ES|QL)**. Each query has its own tab, starting with **Query 1**.
2. Select {icon}`plus` **Add query** at the end of the tab row. **Add query** is available once **Query 1** has text, and it disappears when the panel has 10 queries.
3. Enter the next query in the new tab, then select **Search** to check its columns. The text under the tabs shows how the template reads the selected query: `rows` for **Query 1** and `queries[1].rows` for **Query 2**.
4. Select **Run preview** to render the panel with all of its queries, then select **Apply and close** and save the dashboard.

To add queries from a conversation, describe each part of the panel. The agent can create a query for each part. For example: "Create a custom panel for `logs-*` with a row of headline numbers, a table of the five hosts with the most requests, and a table of the five most common HTTP status codes." Results can vary between runs. Before you save the dashboard, review each query in the **Edit custom panel** flyout. When you refine the panel with chat later, the agent keeps the queries that your request doesn't change.

To read each query's results in the template, refer to [Write a template](#custom-panels-write-a-template). For an example of a complete panel with two queries, refer to [Headline numbers with a ranked list](custom-panel-examples.md#custom-panel-examples-several-queries).

To manage and troubleshoot a panel with several queries:

- **Remove a query**: Select **Remove query** from the {icon}`ellipsis` menu on the last tab. You can remove only the last query, because the template reads queries in the order of their tabs and removing an earlier one would move the queries after it. You can't remove **Query 1**.
- **Fill an empty tab**: A tab can't stay empty when a later tab has a query, for example after you clear **Query 2** while **Query 3** still has text. Until you fill the empty tab, the flyout shows a warning such as **Query 2 is empty**, and **Run preview**, **Apply and close**, and **Refine with chat** are unavailable. When you apply your changes, {{kib}} removes empty tabs after the last query.
- **Find a failing query**: If one query fails, the whole panel shows **Failed to render panel**. The message starts with the number of the failing query, such as `Query 2 failed:`, followed by the {{esql}} error. The panel renders again when every query succeeds.
- **Inspect each request**: To check what each query sends to {{es}}, select **Inspect** from the panel menu. The **Inspector** lists one request for each query, named **Data (query 1)**, **Data (query 2)**, and so on.

## Write a template [custom-panels-write-a-template]

A template is HTML with inline CSS in `<style>` tags. When the panel has a query, use [Liquid](https://liquidjs.com/) tags to insert the query results. The template receives the following variables:

| Variable | Description |
| --- | --- |
| `rows` | One object per result row. Access a column by its exact name in brackets, for example `row["total_revenue"]`. Each column resolves to an object with `.value`, the raw cell value, and `.pct`, the value as a percentage from 0 to 100 of that column's maximum across all rows. `.pct` is set for numeric columns only and is useful for bar widths. When the panel has several queries, `rows` holds the results of **Query 1**. |
| `max` | The maximum value of each numeric column, keyed by exact column name, for example `max["total_revenue"]`. |
| `queries` {applies_to}`serverless: preview` {applies_to}`stack: preview 9.7+` | The results of every query, in the order of the query tabs. Each entry has its own `rows` and `max`. For example, `{% for row in queries[1].rows %}` loops over the rows of **Query 2**. `queries[0]` holds the same data as `rows` and `max`. In each entry, `.pct` is relative to the maximum of that query's own rows. For details, refer to [Use several queries in one panel](#custom-panels-several-queries). |

The following template renders one bar per row for a query that returns `category` and `revenue` columns. The bar width is proportional to the column maximum:

```html
<style>
  .row { display: flex; align-items: center; gap: var(--cc-space-s); margin-bottom: var(--cc-space-xs); }
  .bar { height: var(--cc-space-l); background: var(--cc-color-primary); }
</style>
{% if rows.size == 0 %}<p>No data for the selected time range.</p>{% endif %}
{% for row in rows %}
  <div class="row">
    <span>{{ row["category"].value }}</span>
    <div class="bar" style="width: {{ row["revenue"].pct }}%"></div>
    <span>{{ row["revenue"].value | round: 2 }}</span>
  </div>
{% endfor %}
```

Keep the following in mind when you write templates:

- Grouping, sorting, and aggregation must happen in the {{esql}} query, for example with `STATS ... BY`. The template receives the rows exactly as the query returns them.
- A column that the query doesn't return has no value. Its `.value` and `.pct` render as empty strings, and filters such as `round` turn it into `0`. If the panel shows zeros or full-width bars after a query change, check the column names in the template.
- Missing rows are not an error. Check `rows.size` to render an empty state. When the panel has several queries, check each one, for example `queries[1].rows.size` for **Query 2**.

For complete templates with their queries and screenshots, refer to [Custom panel examples](custom-panel-examples.md).

### Match the {{kib}} theme [custom-panels-theme]

{{kib}} injects the following CSS custom properties into every custom panel. Use them instead of hard-coded colors, spacing, fonts, and motion so the panel follows the light or dark theme without reloading its data.

{{kib}} also applies a baseline body style: the theme font, padding, text color, and background. Your CSS can override that baseline, except the body background, which always follows the theme. If the browser requests reduced motion, the panel turns off animations and transitions.

| Property | Use for |
| --- | --- |
| `--cc-color-text` | Text |
| `--cc-color-background` | Panel background |
| `--cc-color-surface` | Card and container backgrounds |
| `--cc-color-primary` | Primary accent for UI emphasis |
| `--cc-color-accent` | Secondary accent for UI emphasis |
| `--cc-color-accent-2` | Additional accent for UI emphasis |
| `--cc-color-warning` | Warning states |
| `--cc-color-danger` | Error and danger states |
| `--cc-color-border` | Borders |
| `--cc-space-xs` | Extra-small spacing |
| `--cc-space-s` | Small spacing |
| `--cc-space-m` | Medium spacing |
| `--cc-space-l` | Large spacing |
| `--cc-space-xl` | Extra-large spacing |
| `--cc-radius` | Corner rounding for cards and containers |
| `--cc-radius-s` | Corner rounding for small elements such as badges |
| `--cc-font-family` | Font family |
| `--cc-motion-fast` | Fast animation duration |
| `--cc-motion-normal` | Normal animation duration |
| `--cc-motion-slow` | Slow animation duration |
| `--cc-ease` | Animation easing |
| `--cc-vis-0` to `--cc-vis-9` | Chart series colors, in order. This is the colorblind-safe visualization palette. Don't use the accent colors for data series. |

There is no dedicated property for a healthy or success state. For a three-state status board, pick one of the accent properties for the healthy state, or set your own color.

### Link to dashboards and Discover [custom-panels-links]

To turn a panel into a navigation hub, add standard HTML links to the template. For example, a set of cards can open related dashboards or **Discover**. For a complete template, refer to [Link to dashboards or Discover](custom-panel-examples.md#custom-panel-examples-links). A link opens its target in the current browser tab. If you generate the panel with chat, you can ask for these links in your prompt.

A custom panel link opens exactly the path you write. It doesn't carry the dashboard's time range, query, or filters, and it can't open an external site. To carry the time range, query, or filters, to open an external site, or to show a plain list of links, use a [Links panel](link-panels.md).

A link works when its `href` is a {{kib}} path to dashboards or **Discover**, that is, a path that starts with `/app/dashboards` or `/app/discover`. Don't include a host, a protocol, or a server base path. For example:

- `/app/dashboards#/view/<dashboard-id>` opens a dashboard. You can copy the ID from the dashboard's URL.
- `/app/discover` opens **Discover**.

A link stays in the current space unless you add a space prefix. To open a target in another space, put `/s/<space-id>` in front of the path, for example `/s/marketing/app/discover`.

When the panel has a query, you can build the `href` from a query column with a Liquid tag. The following query returns the `title` and `dashboard_id` of each dashboard to link to:

```esql
FROM my-index
| KEEP title, dashboard_id
```

This template renders one link per row:

```html
<ul>
{% for row in rows %}
  <li><a href="/app/dashboards#/view/{{ row["dashboard_id"].value }}">{{ row["title"].value }}</a></li>
{% endfor %}
</ul>
```

{{kib}} keeps the text of any other link and removes the link itself. This includes external URLs, paths to other {{kib}} apps, API paths, and URLs that start with `//`. On the links that work, {{kib}} removes every attribute except `href`, `class`, `style`, `id`, `title`, and `aria-label`, so `target="_blank"` has no effect.

Links in **Run preview** don't open, and neither do links in a dashboard that is embedded in another web page. To test a link, save the dashboard and select the link in view mode.

### Filter the dashboard from a custom panel [custom-panels-filter-dashboard]
```{applies_to}
serverless: preview
stack: preview 9.7+
```

A custom panel can filter the whole dashboard through buttons in its template. When a viewer selects a button, {{kib}} adds a filter pill that the viewer can change or remove like any other filter pill. The filter also applies to the panel itself. For example, in a panel that lists countries as buttons, selecting a country filters the dashboard by that country, and the list shows only that country until the viewer removes the pill.

A filter button is a `<button>` element in your template with the following attributes:

| Attribute | Description |
| --- | --- |
| `data-cc-action` | Set to `"filter"`, the only action available. |
| `data-cc-field` | A column that one of the panel's queries returns. A panel without a query can't filter. |
| `data-cc-value` | The value to filter on, usually the `.value` of that column in the current row. |
| `data-cc-op` | Optional. `is` (default) filters for the value, and `is_not` filters it out. |

The following query returns the five countries with the most requests in the **Sample web logs** [sample data](/manage-data/ingest/sample-data.md):

```html
{% for row in rows %}
  <button data-cc-action="filter" data-cc-field="geo.dest" data-cc-value="{{ row["geo.dest"].value }}">
    {{ row["geo.dest"].value }}: {{ row["requests"].value }}
  </button>
{% endfor %}
```

Keep the following in mind when you add filter buttons:

- Only a `<button>` element filters. Links and other elements ignore the attributes.
- If the column is a field of your data, or the query renames a field (for example `BY country = geo.dest`), {{kib}} filters the dashboard on that field. If the query creates a new column, for example with `EVAL size = CASE(...)`, {{kib}} adds an {{esql}} filter pill. That pill narrows only the panels whose {{esql}} queries create a column with the same name.
- If the query changes a field's values but keeps its name, for example `EVAL bytes = bytes / 1024`, the button filters the original field with the changed value. Give the column a new name instead.
- Put attribute values that come from your data in double quotes. An unquoted value ends at its first space: `New York` becomes `New`.
- Write numbers without units or thousands separators, such as `1234.5`, and booleans as `true` or `false`.
- When a viewer selects a value that already has a filter, {{kib}} changes that filter to the button's operator instead of adding a second one. Selecting the same button again doesn't remove the filter.
- If `data-cc-field` doesn't name a returned column, or the value is empty or doesn't match the column type, selecting the button does nothing and {{kib}} shows no error.
- A panel with filter buttons can't use form controls, such as the radio inputs behind CSS-only tabs. Refer to [Limitations](#custom-panels-limitations).

Filter buttons don't work in **Run preview**. In a panel shown in a chat conversation, they work only after you save the panel to a dashboard. To test a button, save the dashboard and select the button in view mode.

If you generate the panel with chat, ask for the buttons in your prompt. For example: "Show the top 10 hosts as buttons. Selecting a host filters the dashboard by that host."

## Dashboard interactions [custom-panels-dashboard-interactions]

When a custom panel has a query, it responds to filters and options active on the dashboard like other {{esql}} panels:

- The time filter. Refer to [Connect the panel to the time filter](#custom-panels-time-filter).
- The query bar and filter pills. The query fields are also available for suggestions in the query bar and filter editor.

  {applies_to}`serverless: preview` {applies_to}`stack: preview 9.7+` When a viewer selects a value in a column that an {{esql}} chart's query creates, for example with `EVAL`, {{kib}} adds an {{esql}} filter pill. If the custom panel's query creates a column with the same name, the pill narrows the panel too. For details, refer to [Add pills by interacting with visualizations](/explore-analyze/dashboards/using.md#_add_pills_by_interacting_with_visualizations).
- [Controls](dashboard-controls.md), including [{{esql}} variable controls](add-variable-controls.md).
- The [time slider control](add-time-slider-controls.md), if the dashboard has one:

  - {applies_to}`serverless: preview` {applies_to}`stack: preview 9.7+` When a viewer moves the slider, the panel's query runs over the selected range if the query is [connected to the time filter](#custom-panels-time-filter). A panel with **Apply custom time range** turned on keeps its own range and ignores the slider.
  - {applies_to}`stack: preview =9.6` The panel ignores the slider and follows only the dashboard time filter.
- [Fast mode](/explore-analyze/query-filter/languages/esql-kibana.md#esql-kibana-fast-mode-toggle) for approximate `STATS` results. A {icon}`bolt` badge in the panel header shows when approximation was applied. Refer to [Interpret approximate results](/explore-analyze/query-filter/languages/esql-kibana.md#esql-kibana-approximation-columns).

A panel without a query renders the same content regardless of the dashboard state.

To find out why a panel with a query shows unexpected values, open the panel menu and select **Inspect**. The **Inspector** shows each {{esql}} request with the dashboard's query bar, filters, time range, and variable controls applied, and the response that {{es}} returned. Refer to [View the panel data and requests](/explore-analyze/dashboards/using.md#download-csv).

{applies_to}`serverless: preview` {applies_to}`stack: preview 9.7+` To run a panel's query in **Discover** and keep working with the results there, open the panel menu and select **Explore in Discover**. The option appears when the panel has exactly one query and you have at least **Read** access to the **Discover** feature. For details, refer to [Open the data behind a panel in Discover](/explore-analyze/dashboards/using.md#explore-panel-data-in-discover).

### Connect the panel to the time filter [custom-panels-time-filter]

When the queried indices have a field named `@timestamp`, the dashboard time filter applies to the query automatically. For any other time field, add a `WHERE` clause with the `?_tstart` and `?_tend` parameters so the query follows the time filter. If you generate the query with chat, the agent can include these parameters. When a query has neither, the **Data sources (ES|QL)** section of the flyout shows a hint. The following query follows the time filter through `my_date_field`:

```esql
FROM my-index
| WHERE my_date_field >= ?_tstart AND my_date_field < ?_tend
| STATS revenue = SUM(amount) BY category
```

For details, refer to [Custom time parameters](/explore-analyze/query-filter/languages/esql-kibana.md#_custom_time_parameters).

To use a time range for this panel only, hover over the panel, select {icon}`gear` **Settings**, and turn on **Apply custom time range**. The query still needs `@timestamp` or the `?_tstart` and `?_tend` parameters. For the full procedure, refer to [Apply a custom time range to a panel](/explore-analyze/dashboards/using.md#_apply_a_custom_time_range_to_a_panel).

## Limitations [custom-panels-limitations]

Custom panels render in a sandbox that protects the dashboard and your browser:

- JavaScript doesn't run. `<script>` tags and inline event handlers have no effect. To show tooltips or switch views, use CSS: `:hover` rules for tooltips, or hidden radio inputs with `:checked` rules for tabs.
- {applies_to}`serverless: preview` {applies_to}`stack: preview 9.7+` On a dashboard, CSS-only tabs stop working in a panel that has [filter buttons](#custom-panels-filter-dashboard). {{kib}} removes the panel's `form`, `input`, `textarea`, `select`, and `label` elements and keeps their text, so hidden radio inputs can't switch tabs. For a section that expands and collapses, use `<details>` with a `<summary>`.
- Links work only for dashboards and **Discover**. For details, refer to [Link to dashboards and Discover](#custom-panels-links).
- External resources don't load: no scripts, fonts, or images from URLs. For icons and illustrations, use inline SVG, CSS shapes, or Unicode symbols.
- {applies_to}`serverless: preview` {applies_to}`stack: preview 9.7+` The Liquid `raw` filter and the `echo` and `cycle` tags can't add markup. The `raw` filter has no effect, and markup that `echo` or `cycle` write shows as text.
- A template can't exceed 500 KB.
- The number of {{esql}} queries a panel can hold depends on your version:
  - {applies_to}`serverless: preview` {applies_to}`stack: preview 9.7+` Up to 10 queries. For details, refer to [Use several queries in one panel](#custom-panels-several-queries).
  - {applies_to}`stack: preview =9.6` One query.
- You can't save a custom panel to the **Visualize Library**. Custom panels are saved with the dashboard.

## Related pages [custom-panels-related-pages]

- [Custom panel examples](custom-panel-examples.md): complete templates with their queries and screenshots
- [Panels and visualizations](../visualize.md): all panel types you can add to a dashboard
- [Dashboards and visualizations in {{agent-builder}} chat](/explore-analyze/ai-features/agent-builder/agent-builder-dashboards-and-visualizations.md)
- [Create dashboards using AI](/explore-analyze/dashboards/create-dashboards-using-ai.md)
- [](/explore-analyze/query-filter/languages/esql-kibana.md)
- [LiquidJS documentation](https://liquidjs.com/tutorials/intro-to-liquid.html)
