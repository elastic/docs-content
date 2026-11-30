---
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/reporting-getting-started.html
applies_to:
  stack:
products:
  - id: kibana
---

# Reporting and sharing [reporting-getting-started]

$$$install-reporting-packages$$$

$$$set-reporting-server-host$$$

$$$grant-user-access-basic$$$

$$$grant-user-access-external-provider$$$

$$$grant-user-access$$$

$$$reporting-elasticsearch-configuration$$$

$$$reporting-roles-user-api$$$

$$$securing-reporting$$$


{{kib}} provides you with several options to share **Discover** sessions, **Dashboards**, **Visualize Library** visualizations, and **Canvas** workpads. These sharing options are available from the icons **Share** {icon}`share` and **Export** {icon}`download` in the application menu. In **Canvas**, you use the **Share** menu in the workpad toolbar instead.

## Permissions

To be able to share objects or generate reports, you must have a role that allows these actions on the specific {{es}} indices and {{kib}} applications containing the data that you want to share. Check [Configuring reporting](/deploy-manage/kibana-reporting-configuration.md) for more information.

## Share with a direct link [share-a-direct-link]

You can share direct links to saved Discover sessions, dashboards, and visualizations. To do that, look for the {icon}`share` **Share** icon.

{applies_to}`stack: serverless, 9.1+` When applicable, you can choose to share the object using a relative or an absolute time range:
* **Relative time range**: The link shows current data. For example, if you share a "Last 7 days" view, users will see the most recent 7 days when they open the link.
* **Absolute time range**: The link shows a fixed time period. For example, if you share a "Last 7 days" view on January 7, 2025, the link will always show that exact week of January 1-7, 2025, regardless of when users open the link.

::::{applies-switch}
:display: list

:::{applies-item} stack: serverless, 9.2+
If you're using a relative time range, turn on **Use absolute time range** to share a fixed period.
:::

:::{applies-item} stack: =9.1
The link uses an absolute time range by default.
:::
::::

{applies_to}`stack: serverless, 9.6+` To copy a link that reopens a specific document in **Discover**, refer to [Share a link to a document](discover/copy-and-share-documents.md#share-a-document-link).

::::{tip}
When sharing an object with unsaved changes, you get a temporary link that might break in the future, for example in case of upgrade. Save the object to get a permanent link instead.
::::


To access the object shared with the link, users need to authenticate.

{applies_to}`stack: <9.0+, unavailable serverless` Anonymous users can also access the link if you have configured [Anonymous authentication](/deploy-manage/users-roles/cluster-or-deployment-auth/kibana-authentication.md#anonymous-authentication) and your anonymous service account has privileges to access what you want to share.


## Export as a file [manually-generate-reports]

:::{note}
For more information on how to configure reporting in {{kib}}, refer to [Configure reporting in {{kib}}](/deploy-manage/kibana-reporting-configuration.md).
:::

Create and download PDF, PNG, or CSV reports of Discover sessions, dashboards, visualizations, and workpads. For dashboard-specific export instructions, refer to [](/explore-analyze/dashboards/sharing.md).

* **PDF** {applies_to}`serverless: unavailable` — Generate and download PDF files of dashboards, visualizations, and **Canvas** workpads. PDF reports are a [subscription feature](https://www.elastic.co/subscriptions).
* **PNG** {applies_to}`serverless: unavailable` — Generate and download PNG files of dashboards and visualizations. PNG reports are a [subscription feature](https://www.elastic.co/subscriptions).
* **CSV reports**: Generate CSV reports of Discover sessions. You don't need to save a session before you export it.
* **CSV download** — Generate and download CSV files of Lens visualizations.
* **Download as JSON** {applies_to}`serverless: unavailable` — Generate and download JSON files of **Canvas** workpads.
* **Export JSON**
    * {applies_to}`stack: ga serverless, ga 9.6+, preview 9.4-9.5` For a dashboard, export the JSON source in a format that the dashboards API can consume. Refer to [Export as dashboards API-compatible JSON](dashboards/sharing.md#export-dashboard-json).
    * {applies_to}`stack: serverless, 9.6+` For a Discover session, export the definition as JSON, not the query results, to inspect its definition or to use that JSON as the starting point for managing the session as code. This export copies or downloads the JSON from the open session. It does not queue a report. Refer to [Export a Discover session as JSON](discover/export-discover-session.md#export-discover-session-json).

:::{tip}
Several applications let you [schedule exports](report-and-share/automating-report-generation.md#schedule-report-generation).
:::

1. Open the Discover session, dashboard, visualization, or **Canvas** workpad you want to share.
2. Select a file type for the report.

    ::::{applies-switch}
    :display: list

    :::{applies-item} stack: serverless, 9.1+
    In the application menu, select {icon}`download` **Export**, then select a file type.
    :::

    :::{applies-item} stack: =9.0
    In the application menu, select **Share** → **Export** tab, then select a file type.
    :::
    ::::

    {applies_to}`stack: <9.0+, unavailable serverless` In **Canvas**, select **Share** in the workpad toolbar, then **PDF reports** or **Download as JSON**.

    In **Discover**, look for the CSV export action in the actions available in the application menu. Depending on your version, this action can be called **Export** → **CSV**, **Export tab results** → **CSV**, or **Export** → **Tab results as CSV**, and can be nested under {icon}`ellipsis` **More** or {icon}`share` **Share**.

    Some export formats have specific considerations:

    :::{dropdown} PDF
    :applies_to: stack: <9.0+, unavailable serverless

    * When a dashboard report includes a data table or Discover session, the PDF includes only the visible data.
    * For dashboard PDFs, turn on **Print format** (or **Optimize for printing**, depending on your {{stack}} version) to get a printer-friendly report that uses multiple A4 portrait pages and shows at most two visualizations per page. Use it for reports that you want to print or share, and for dashboards that are too tall or too wide for a standard PDF. If a dashboard is more than 16000 pixels tall or 14400 pixels wide, {{kib}} fails the report and suggests print format in the error message. The option appears in the export flyout and, when you [schedule exports](report-and-share/automating-report-generation.md#schedule-report-generation), in the schedule form.
    * For workpad PDFs, select **Full page layout** to create PDFs without the margins that surround the workpad.
    * Certain [limitations apply](#pdf-limitations).
    :::

    :::{dropdown} CSV
    * {applies_to}`stack: serverless, 9.5+` When you export a Discover session whose {{esql}} query references a [variable control](/explore-analyze/discover/esql-variable-controls.md), the report uses the values currently selected in the controls. In earlier versions, these exports failed with an unknown query parameter error.
    * Certain [limitations apply](#csv-limitations).
    :::

3. Select the button that generates or exports the report. A message appears, indicating that the report is in the export queue.

    ::::{note}
    To generate reports without exporting them by hand, use one of these methods:

    * {applies_to}`stack: serverless, ga 9.3+, preview 9.1-9.2` Schedule a recurring task in {{kib}} that generates reports on a repeating basis. Refer to [Automatically generate reports](report-and-share/automating-report-generation.md) to learn more.
    * {applies_to}`serverless: unavailable` To generate the report from outside of {{kib}}, use the POST URL, then submit an HTTP `POST` request using a script.
    * {applies_to}`serverless: unavailable` Trigger reports from [{{watcher}}](report-and-share/automating-report-generation.md#use-watcher).
    ::::

Go to the **Reporting** page to access all of your reports. To find the page, navigate to **Stack Management** → **Alerts and Insights** → **Reporting** in the main menu, or use the [global search field](find-and-organize/find-apps-and-objects.md).

::::{note}
:applies_to: { stack: { version: '<9.0+, unavailable serverless', deployment: 'ech, self' } }

In self-managed installations and {{ech}} deployments, reports are stored in {{es}} and managed by the `kibana-reporting` {{ilm}} ({{ilm-init}}) policy. By default, the policy stores reports forever. To learn more about {{ilm-init}} policies, refer to the {{es}} [{{ilm-init}} documentation](/manage-data/lifecycle/index-lifecycle-management.md).
::::

### Resize PDF and PNG reports [reporting-layout-sizing]
```{applies_to}
serverless: unavailable
```

The layout and size of PDF and PNG reports depend on what you are sharing. For saved Discover sessions, dashboards, and visualizations, the layout depends on the size of the panels. For workpads, the layout depends on the size of the worksheet dimensions.

To change the output size, resize the browser before generating the report. The browser resizes the shareable container, which then determines the report dimensions. It might take some trial and error before you're satisfied.

### CSV report limitations [csv-limitations]

We recommend using CSV reports to export moderate amounts of data only. The feature enables analysis of data in external tools, but it is not intended for bulk export or to backup Elasticsearch data. The following conditions increase the risk of timeouts or incomplete data:

* More than 250 MB of data is being exported
* Data is stored on slow storage tiers
* Any shard needed for the search is unavailable
* Network latency between nodes is high
* Queries use cross-cluster search (CCS) across many indices or remote clusters
* ES|QL is used and result row count exceeds the limits of ES|QL queries

In Discover, a CSV report also stops at a row limit, and the file is truncated at a size limit. To find both limits for your deployment and how they work in each query mode, refer to [Export Discover session results as CSV](discover/export-discover-session.md#export-discover-session-csv).

For large or long-running exports, use the Elasticsearch APIs directly. They are the recommended path for bulk data extraction. To reduce report size, use filters to create multiple smaller reports.

For more information on using Elasticsearch APIs directly, see [Scroll API]({{es-apis}}operation/operation-scroll), [Point in time API]({{es-apis}}operation/operation-open-point-in-time), [ES|QL](elasticsearch://reference/query-languages/esql/esql-rest.md) or [SQL](elasticsearch://reference/query-languages/sql/sql-rest-format.md#_csv) with CSV response data format. We recommend that you use an official Elastic language client: details for each programming language library that Elastic provides are in the [{{es}} Client documentation](/reference/elasticsearch-clients/index.md).

[Reporting parameters](kibana://reference/configuration-reference/reporting-settings.md) can be adjusted to overcome some of these limiting scenarios. Results are dependent on data size, availability, and latency factors and are not guaranteed.


### PNG/PDF report limitations [pdf-limitations]
```{applies_to}
serverless: unavailable
```

We recommend using PNG/PDF reports to export moderate amounts of data only. The feature enables a high-level export capability, but it’s not intended for bulk export. If you need to export several pages of image data, consider using multiple report jobs to export a small number of pages at a time. If the screenshot of exported dashboard contains a large number of pixels, consider splitting the large dashboard into smaller artifacts to use less memory and CPU resources.

For the most reliable configuration of PDF/PNG {{report-features}}, consider installing {{kib}} using [Docker](/deploy-manage/deploy/self-managed/install-kibana-with-docker.md) or using [Elastic Cloud](https://cloud.elastic.co).


## Create JSON files [download-as-json]
```{applies_to}
serverless: unavailable
```

Create and share JSON files for workpads.

1. Go to **Canvas**.
2. Open the workpad you want to share.
3. In the workpad toolbar, select **Share**, then **Download as JSON**.


## Embed outside of {{kib}} [_embed_outside_of_kib]
```{applies_to}
serverless: unavailable
```

* {applies_to}`stack: beta` **Share on a website** — Download and securely share **Canvas** workpads on any website.
* **Embed code** — Embed fully interactive dashboards as an iframe on web pages. Refer to [Embed in a webpage](/explore-analyze/dashboards/sharing.md#embed-dashboard) for detailed instructions.

::::{note}
:name: reporting-on-cloud-resource-requirements
:applies_to: { stack: { version: '<9.0+', deployment: ech } }

For {{ech}} deployments, {{kib}} instances require a minimum of 2 GB RAM to generate PDF or PNG reports. For large dashboards or dashboards showing panels with complex queries, we recommend a minimum of 4 GB RAM.

To change {{kib}} sizing, [edit the deployment](https://cloud.elastic.co?page=docs&placement=docs-body).
::::



### Share workpads on a website [add-workpad-website]
```{applies_to}
stack: beta <9.0+
```

Create and securely share static **Canvas** workpads on a website. To customize the behavior of the workpad on your website, you can choose to autoplay the pages or hide the workpad toolbar.

1. Go to **Canvas**.
2. Open the workpad you want to share.
3. Click **Share** → **Share on a website**.
4. To customize the workpad behavior to autoplay the pages or hide the toolbar, use the inline parameters.

   To make sure that your data remains secure, the data in the JSON file is not connected to {{kib}}. **Canvas** does not display elements that manipulate the data on the workpad.

   ::::{note}
   Shareable workpads encode the current state of the workpad in a JSON file. When you make changes to the workpad, the changes do not appear in the shareable workpad on your website.
   ::::

5. To change the settings, click the settings icon, then choose the settings you want to use.


### Embed code [embed-code]

Display your dashboards on an internal company website or personal web page with an iframe. To embed other {{kib}} objects, manually create the HTML code.

For information about granting access to embedded dashboards, refer to [Authentication](/deploy-manage/users-roles/cluster-or-deployment-auth/user-authentication.md).

1. Open the dashboard you want to share.
2. Click **Share** → **Embed code**.
3. Specify which parts of the dashboard you want to include: Top menu, query, time filter, and filter bar.
4. Click **Copy embed code**.
