---
navigation_title: Export and share dashboards
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/share-the-dashboard.html
description: Export a Kibana dashboard as PDF, PNG, CSV, or JSON. You can also share a link with your team or embed the dashboard in a webpage.
applies_to:
  stack: ga
  serverless: ga
products:
  - id: kibana
type: how-to
---

# Export and share {{kib}} dashboards [share-the-dashboard]

You can export a {{kib}} dashboard as PDF, PNG, CSV, or JSON for reporting, backup, or reuse, and share it with others:

- [Share with a link](#share-dashboard-link): Copy a direct link to the dashboard.
- [Embed in a webpage](#embed-dashboard): Embed an interactive dashboard as an iframe on external web pages.
- [Export as PDF or PNG](#export-dashboard-pdf-png): Generate a report file of the dashboard.
- [Export visualization data as CSV](#download-csv): Export the data from a visualization as a CSV file.
- [Export Discover session data as CSV](#export-discover-session-panel-csv): Export the rows of a Discover session panel as a CSV report.
- [Export JSON](#export-dashboards): Export the dashboard's definition as a JSON file to back it up, move it, or manage it as code.
- [Export a panel as JSON](#export-panel-json): Export a supported panel's configuration without exporting the whole dashboard.

You can also [set whether other users of your space can edit dashboards you own](#manage-dashboard-access).

If you're building an integration and want to package dashboards with it, refer to [Add dashboards to an integration](integrations://extend/create-dashboards.md).

## Share with a link [share-dashboard-link]

Share a direct link to a dashboard so that others can access it in {{kib}}.

1. Open the dashboard, then select {icon}`share` **Share** in the application menu, and go to the **Link** tab.
2. {applies_to}`stack: ga 9.1` {applies_to}`serverless: ga` If your current time range is relative, use the **Use absolute time range** switch to choose what the link captures:
   - **Off** (default): the link uses a relative time range and always shows current data. For example, a "Last 7 days" view always shows the most recent 7 days when users open the link.
   - **On**: the link captures a fixed time period. For example, a "Last 7 days" view shared on January 7, 2025 always shows January 1-7, 2025, regardless of when users open the link.
3. Select **Copy link**.

:::{image} /explore-analyze/images/share-dashboard.png
:screenshot:
:width: 40%
:::

The link opens the dashboard in the same {{kib}} instance with your current view, including any filters and search query you have applied. Recipients need access to that instance to open the link. Keep the following in mind when you share a link:

- **Authentication**: Recipients must log in to {{kib}} with an account that has permission to view the dashboard.
- {applies_to}`serverless: unavailable` **Anonymous access**: Users can open the link without logging in if you have configured [Anonymous authentication](/deploy-manage/users-roles/cluster-or-deployment-auth/kibana-authentication.md#anonymous-authentication) and your anonymous service account has the necessary privileges.
- **Permanent links**: If the dashboard has unsaved changes, you get a temporary link that might break later, for example after an upgrade. Save the dashboard first to get a permanent link.

## Embed in a webpage [embed-dashboard]
```{applies_to}
stack: ga
serverless: unavailable
```

Embed a fully interactive dashboard as an iframe on an internal company website or personal web page.

1. Open the dashboard, select {icon}`share` **Share** in the application menu, then go to the **Embed** tab.
2. Under **Include**, select which parts of the dashboard to display in the embedded view:
   - **Top menu**: the menu bar at the top of the dashboard
   - **Query**: the search query bar
   - **Time filter**: the time range selector
   - **Filter bar** (enabled by default): the bar showing applied filters
3. Select **Copy embed code**.
4. Paste the iframe code into your web page HTML.

Save the dashboard before you generate the embed code. Embedding a dashboard with unsaved changes might result in an embed code that does not work properly.

For information about granting access to embedded dashboards, refer to [Authentication](/deploy-manage/users-roles/cluster-or-deployment-auth/user-authentication.md).

## Export as PDF or PNG [export-dashboard-pdf-png]
```{applies_to}
stack: ga
serverless: unavailable
```

Generate and download a PDF or PNG file of a dashboard. The report is a static, point-in-time capture of the dashboard as currently displayed, including any filters, query, and time range you have applied. PDF and PNG reports are a [subscription feature](https://www.elastic.co/subscriptions).

To generate reports, you need the **Generate PDF or PNG reports** privilege, located under **Reporting** in the **Dashboard** feature privileges. The same privilege grants access to the **Reporting** page, where generated reports are listed.

1. Open the dashboard, then select {icon}`upload` **Export** in the application menu.
2. Choose the PDF or PNG option.
3. Optional: For PDF exports, enable **Print format** (or **Optimize for printing**, depending on your {{stack}} version) to create a printer-friendly report with multiple A4 portrait pages and two visualizations per page.
4. Optional: To generate the report programmatically outside {{kib}}, for example in Watcher, copy the value from the **Post URL** field.
5. Select **Export PDF** or **Export PNG** to generate the report.

A notification confirms that the report is queued. When it is ready, download it from the **Reporting** page under **Stack Management** → **Alerts and Insights** → **Reporting**. If the report contains a data table or Discover session, the PDF includes only the visible data.

{applies_to}`stack: ga 9.3+, preview 9.1-9.2` You can also schedule recurring exports. Refer to [Automatically generate reports](../report-and-share/automating-report-generation.md) to learn more.

For general information about reporting across all {{kib}} apps, including known limitations and troubleshooting, refer to [Reporting and sharing](../report-and-share.md). To set up reporting, see [Configure reporting](/deploy-manage/kibana-reporting-configuration.md).

## Export visualization data as CSV [download-csv]

You can export the data displayed in a visualization on a dashboard as a CSV file. The option is available for chart and table visualizations that expose tabular data, typically those created with **Lens**. It does not appear on panel types such as **Markdown**, **Image**, **Links**, or **Maps**. To export the rows of a Discover session panel, [generate a CSV report](#export-discover-session-panel-csv) instead.

1. On the dashboard, open the panel menu of the visualization.
2. Select **Download CSV**. The file downloads to your machine.

To see how the CSV file shows a missing value, which depends on your version and on whether the panel is a table or a chart, refer to [What a dash or `(null)` in panel data means](using.md#missing-values-in-panel-data).

## Export Discover session data as CSV [export-discover-session-panel-csv]

To analyze the rows of a [Discover session panel](../discover/use-sessions-in-dashboards.md) in a spreadsheet or another tool, generate a CSV report from the panel. Unlike **Download CSV** on a visualization, the file doesn't download right away.

To generate the report, you need the **Generate CSV reports from Discover session panels** privilege, located under **Reporting** in the **Dashboard** feature privileges. The **All** privilege for **Dashboard** includes it by default. Without it, **Generate CSV report** doesn't appear in the panel menu.

1. If you're editing the dashboard, save it, then select **Exit edit** or **Switch to view mode** (depending on your {{stack}} version) in the application menu. **Generate CSV report** appears only in view mode. If you leave edit mode without saving, {{kib}} asks you to confirm and then discards your unsaved changes, including a panel you just added.
2. Hover over the Discover session panel, open the panel menu {icon}`boxes_vertical`, and select **Generate CSV report**.

**Result:** A notification confirms that the report is queued and links to the **Reporting** page. To download the file when it's ready, refer to [Manually generate reports](../report-and-share.md#manually-generate-reports).

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.4` If the panel's {{esql}} query uses a [variable control](../visualize/add-variable-controls.md), the report uses the values currently selected on the dashboard.

If the report fails or doesn't include every row, refer to [CSV report limitations](../report-and-share.md#csv-limitations).

## Export JSON [export-dashboards]

You can export a dashboard's configuration to recreate it in another space or instance, back it up, or version-control it.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` To export only a supported panel's configuration, use [panel JSON export](#export-panel-json).

$$$export-dashboard-json$$$ $$$export-ndjson$$$

:::::{applies-switch}

::::{applies-item} {serverless: ga, stack: "ga 9.6+, preview 9.4-9.5"}

Export the dashboard's JSON source in a format that the [{{kib}} dashboards API](https://www.elastic.co/docs/api/kibana/group/endpoint-dashboards) can consume, so you can manage dashboards as code or work with the API. Use this option when you want to inspect the state of a dashboard, save it to a file, or send it to the API to recreate the dashboard in another space or instance. To version-control this JSON and deploy it across environments through a Git-based workflow, refer to [Manage dashboards as code](manage-dashboards-as-code.md).

1. Open the dashboard, then select {icon}`upload` **Export** → **Export JSON** from the application menu.
2. In the flyout, review the JSON source. If a panel type or property is not yet supported by the dashboards API, it is removed from the export and listed under **Unsupported properties were removed**. Expand **Show details** to see what was removed.
3. Choose how to use the JSON source:

   - Select **Copy to clipboard** to copy the JSON.
   - Select **Open in Console** to open {{kib}} Dev Tools Console with a Create dashboard API request pre-populated with the JSON source. This option is available if you have access to **Dev Tools**.
   - Select **Download JSON** to save the JSON source to a file.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` To recreate the dashboard from a downloaded file, [import it from the **Dashboards** app](import-dashboards.md).

::::

::::{applies-item} {stack: ga 9.0-9.3}

Export dashboards as NDJSON files to migrate them to other {{kib}} instances, back them up, or share them with other teams. You can export dashboards from **Stack Management** → **Saved Objects**. To configure and start the export:

1. Select the dashboard that you want, then select **Export**.
2. Enable **Include related objects** if you want objects associated with the selected dashboard, such as data views and visualizations, to also be exported. This option is enabled by default and recommended if you plan to import that dashboard again in a different space or cluster.
3. Select **Export**.

To automate {{kib}}, you can export dashboards as NDJSON using the [Export saved objects API]({{kib-apis}}group/endpoint-saved-objects). It is important to export dashboards with all necessary references.

:::{note}
You can still use the NDJSON export on later versions, but the API-compatible JSON export is the recommended way to manage a single dashboard as code.
:::

::::

:::::

## Export a panel as JSON [export-panel-json]
```{applies_to}
serverless: ga
stack: ga 9.6+
```

You can export the configuration of individual dashboard elements as API-compatible JSON. Use this when you need one panel's definition without exporting the rest of the dashboard. You can inspect the JSON, or copy it into a [Dashboards API](create-dashboards-programmatically.md) request to add that panel to another dashboard.

The **Export JSON** option is available for:

- Visualizations created with the [point-and-click editor](../visualize/lens.md) or with an [{{esql}} query](../visualize/esorql.md)
- [**Links**](../visualize/link-panels.md) and [**Markdown**](../visualize/text-panels.md) panels
- {applies_to}`stack: ga 9.7+` [**Vega**](../visualize/custom-visualizations-with-vega.md) panels created from that version.
- Unpinned [**Options list**](../visualize/dashboard-controls.md#control-types), [**Range slider**](../visualize/dashboard-controls.md#control-types), and [**Variable**](../visualize/add-variable-controls.md) controls

   :::{tip}
   Pinned controls don't offer the option. Unpin them first.
   :::

The panel export excludes the filters, query, and time range applied at the dashboard level, even though they affect the data displayed by the panel. It includes filters, queries, and custom time ranges configured in the visualization itself. A control export also includes the control's current selection.

1. On the dashboard, from the panel menu, select **Export JSON**.

   :::{image} /explore-analyze/images/dashboard-panel-menu-export-json.png
   :alt: Dashboard panel menu with the Export JSON option highlighted
   :screenshot:
   :width: 90%
   :::

2. Review the JSON source in the flyout. For a panel linked to the library, the export shows the library reference by default. Turn on **Show full configuration** to export the panel's full configuration instead of its library reference.
3. Select **Copy to clipboard** to copy the JSON, or **Download JSON** to save it to a file on your machine. Confirm that the JSON is available on your clipboard or in your browser's download location.

A panel export contains only the panel configuration, not a complete dashboard definition. To export the dashboard or open a pre-populated Dashboards API request in Console, use [dashboard JSON export](#export-dashboard-json).

## Set edit permissions [manage-dashboard-access]
```{applies_to}
serverless: ga
stack: ga 9.3+
```

As the owner of a dashboard or {{kib}} administrator, you can control whether other users in the space can edit it or only view it. To set this, open the dashboard, select {icon}`share` **Share** in the application menu, and choose:

- **Can edit**: Everybody in the space can edit, delete, and fully manage the dashboard.
- **Can view**: Everybody in the space can view the dashboard, but cannot edit or delete it. They can duplicate it. The owner or a {{kib}} administrator can change this setting at any time.

:::{image} /explore-analyze/images/share-dashboard.png
:screenshot:
:width: 40%
:::

:::{include} ../_snippets/dashboard-ownership.md
:::
