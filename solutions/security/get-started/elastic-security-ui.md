---
mapped_pages:
  - https://www.elastic.co/guide/en/security/current/es-ui-overview.html
  - https://www.elastic.co/guide/en/serverless/current/security-ui.html
applies_to:
  stack: ga
  serverless:
    security: ga
products:
  - id: security
  - id: cloud-serverless
---

# Elastic Security UI


The {{security-app}} is a highly interactive workspace designed for security analysts that provides a clear overview of events and alerts from your environment. You can use the interactive UI to drill down into areas of interest.


## Search [search-overview]

Filter for alerts, events, processes, and other important security data by entering [{{kib}} Query Language (KQL)](/explore-analyze/query-filter/languages/kql.md) queries in the search bar, which appears at the top of each page throughout the app. A date/time filter set to `Today` is enabled by default, but can be changed to any time range.

:::{image} /solutions/images/security-search-bar.png
:alt: search bar
:screenshot:
:::

* To refine your search results, select **Add Filter** (![Add filter icon](/solutions/images/security-add-filter-icon.png "title =20x20")), then enter the field, operator (such as `is not` or `is between`), and value for your filter.
* To save the current KQL query and any applied filters, select **Saved query menu** (![Saved query menu icon](/solutions/images/security-saved-query-menu-icon.png "title =20x20")), enter a name for the saved query, and select **Save saved query**.


## Visualization actions [visualization-actions]

Many {{elastic-sec}} histograms, graphs, and tables display an **Inspect** button (![Inspect icon](/solutions/images/security-inspect-icon.png "title =20x20")) when you hover over them. Click to examine the {{es}} queries used to retrieve data throughout the app.

:::{image} /solutions/images/security-inspect-icon-context.png
:alt: Inspect icon
:width: 400px
:screenshot:
:::

Other visualizations display an options menu ({icon}`boxes_vertical`), which allows you to inspect the visualization’s queries, add it to a case, save it to the library, or open it in Lens for customization.

:::{image} /solutions/images/security-viz-options-menu-open.png
:alt: Options menu opened
:width: 500px
:screenshot:
:::


## Inline actions for fields and values [inline-actions]

Throughout the {{security-app}}, you can hover over many data fields and values to display inline actions, which allow you to customize your view or investigate further based on that field or value.

:::{image} /solutions/images/security-inline-actions-menu.png
:alt: Inline additional actions menu
:width: 500px
:screenshot:
:::

In some visualizations, these actions are available in the legend by clicking a value’s options icon (![Vertical three-dot icon](/solutions/images/security-three-dot-icon-vertical.png "title =20x20")).

:::{image} /solutions/images/security-inline-actions-legend.png
:alt: Actions in a visualization legend
:width: 650px
:screenshot:
:::

Inline actions include the following (some actions are unavailable in some contexts):

* **Filter In**: Add a filter that includes the selected value.
* **Filter Out**: Add a filter that excludes the selected value.
* **Add to timeline**: Add a filter to Timeline for the selected value.
* **Toggle column in table**: Add or remove the selected field as a column in the alerts or events table. (This action is only available on an alert’s or event’s details flyout.)
* **Show top _x_**: Display a pop-up window that shows the selected field’s top events or detection alerts.
* **Copy to Clipboard**: Copy the selected field-value pair to paste elsewhere.


## Details flyouts [details-flyouts]

```yaml {applies_to}
stack: ga 9.5+
serverless: ga
```

Throughout the {{security-app}}, clicking an alert, event, attack, host, user, or other item opens its details in a flyout. By default, the flyout displays over the current page.

From within a details flyout, selecting certain elements (such as a rule name, a related entity, or an investigation tool like **Correlations** or **Analyzer**) opens a **child flyout** that layers on top of the current one, instead of expanding or replacing it.

::::{note}
You might see the term "tools flyout" used elsewhere to describe this pattern. That's internal engineering terminology; this documentation uses **child flyout** instead.
::::

Use these controls, which appear at the top of the flyout, to navigate:

| Icon | Name | Action |
|------|------|--------|
| {icon}`link` or {icon}`share` (depending on your version) | Copy link or Share (depending on your version) | Available on some flyouts, such as alert, event, and attack details. Copies a shareable URL. Don't copy from the browser address bar, since it might include filters or relative time ranges that produce inconsistent results. |
| {icon}`undo` | Back | Appears after you open a child flyout. Select to return to the previous flyout. |
| {icon}`clock_counter` | History | Appears after you've navigated through more than one flyout. View the flyouts you've opened in this session and select one to jump back to it. |
| {icon}`chevron_limit_left` {icon}`chevron_single_left` {icon}`chevron_single_right` {icon}`chevron_limit_right` {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` | First, previous, next, and last page | Appear in the header of an alert or event details flyout that you open from the Alerts table or a Timeline table with more than one result, along with your position, such as **1** of **12**. Select an arrow to move to another alert or event without closing the flyout. |

Most details flyouts also have a footer with:

* **Ask AI Assistant** or **Add to chat**: Continue investigating the item in [AI Assistant](/solutions/security/ai/ai-assistant.md) or [{{agent-builder}}](/solutions/security/ai/agent-builder/agent-builder.md), depending on which chat experience your space uses.
* **Take action**: Opens a menu with more options for the item, such as adding it to a case, applying tags, or investigating in Timeline. Available actions vary depending on the flyout.

::::{note}
:applies_to: stack: ga 9.0-9.4
In these versions, some details flyouts are organized into a right panel, a left panel, and preview panels, instead of the single flyout with child flyouts described here.
::::

### Flyout settings [flyout-settings]

Use the **Flyout settings** menu to change how details flyouts, such as alert, event, host, user, and rule details flyouts, appear. To change these settings, click {icon}`gear` **Flyout settings** in the flyout header. The menu isn't available in child flyouts, or when a flyout opens from Discover.

* **Flyout type**: Select **Overlay** to display the flyout over the page (the default), or **Push** to display it next to the page. The change applies immediately, and your browser remembers it for flyouts you open later.
* **Flyout size**: Drag the left edge of a flyout to resize it. Your browser remembers the width, and details flyouts open at that width. Click **Reset size** to return to the default width. **Reset size** is unavailable until you resize a flyout. Child flyouts always open at their default width.

## {{security-app}} pages [_security_app_pages]

The {{security-app}} contains the following pages that enable analysts to view, analyze, and manage security data.

{applies_to}`stack: ga 9.5` {applies_to}`serverless: ga` You can reorder these items in the navigation menu, or hide the ones you don't use. Refer to [Customize your navigation menu](/explore-analyze/find-and-organize/customize-navigation.md).

### Discover [security-ui-discover]

Use the [Discover](/explore-analyze/discover.md) UI to filter your data or learn about its structure.


### Dashboards [_dashboards]

Expand this section to access the following dashboards, which provide interactive visualizations that summarize your data:

- Overview
- Detection & Response
- {applies_to}`stack: beta 9.3+` {applies_to}`serverless: beta` Kubernetes
- Cloud Security Posture
- Cloud Native Vulnerability Management
- Entity Analytics
- Data Quality.

You can also create and view custom dashboards. Refer to [](/solutions/security/dashboards.md) for more information.


### Rules [_rules]

Expand this section to access the following pages:

* [{{siem-rules-ui}}](/solutions/security/detect-and-alert/manage-detection-rules.md): Create and manage rules to monitor suspicious events.

* [Benchmarks](/solutions/security/cloud/benchmarks.md): View, set up, or configure cloud security benchmarks.

* [Shared Exception Lists](/solutions/security/detect-and-alert/rule-exceptions.md#shared-exception-list-intro): View and manage rule exceptions and shared exception lists.

* [MITRE coverage](/solutions/security/detect-and-alert/mitre-attack-coverage.md): Review your coverage of MITRE tactics and techniques, based on installed rules.


### Detections [_detections]

```yaml {applies_to}
stack: preview =9.4, ga 9.5+
serverless: ga
```

Expand this section to access the following pages:

* [Alerts](/solutions/security/detect-and-alert/manage-detection-alerts.md): View and manage detection alerts to monitor activity within your network.
* [Attacks](/solutions/security/ai/attack-discovery/manage-discoveries-from-attacks-page.md): View and triage correlated attack chains alongside their associated alerts.

Open **Attacks** at **Detections** → **Views** → **Attacks**.

Refer to [Detections and alerts](/solutions/security/detect-and-alert.md) for more information.

### Alerts [_alerts]

```yaml {applies_to}
stack: ga 9.0-9.3
```

View and manage alerts to monitor activity within your network. Refer to [Detections and alerts](/solutions/security/detect-and-alert.md) for more information.

### Workflows
```yaml {applies_to}
stack: preview 9.3+
serverless: preview
```

:::{admonition} Requirements
To access this section, turn on the Elastic Workflows (`workflows:ui:enabled`) [advanced setting](kibana://reference/advanced-settings.md#kibana-general-settings).
:::

Create and manage workflows that automate tasks such as incident response, case creation, and notification routing. Refer to [](/explore-analyze/workflows.md) for more information.

### Attack discovery

```yaml {applies_to}
serverless: removed
stack: removed 9.6+, deprecated =9.5, ga 9.0-9.4
```

Use large language models (LLMs) to analyze alerts in your environment and identify threats. Refer to [](/solutions/security/ai/attack-discovery/index.md) for more information. In {{serverless-short}}, only [Elastic AI SOC Engine (EASE)](/solutions/security/ai/ease/ease-intro.md) projects include this section.


### Assets [security-ui-assets]

The Assets section allows you to manage the following features:



* [{{fleet}}](/reference/fleet/manage-elastic-agents-in-fleet.md)
* [Endpoint protection](/solutions/security/manage-elastic-defend.md)

    * [Endpoints](/solutions/security/manage-elastic-defend/endpoints.md): View and manage hosts running {{elastic-defend}}.
    * [Policies](/solutions/security/manage-elastic-defend/policies.md): View and manage {{elastic-defend}} integration policies.
    * [Trusted applications](/solutions/security/manage-elastic-defend/trusted-applications.md): View and manage trusted Windows, macOS, and Linux applications.
    * [Event filters](/solutions/security/manage-elastic-defend/event-filters.md): View and manage event filters, which allow you to filter endpoint events you don’t need to want stored in {{es}}.
    * [Host isolation exceptions](/solutions/security/manage-elastic-defend/host-isolation-exceptions.md): View and manage host isolation exceptions, which specify IP addresses that can communicate with your hosts even when those hosts are blocked from your network.
    * [Blocklist](/solutions/security/manage-elastic-defend/blocklist.md): View and manage the blocklist, which allows you to prevent specified applications from running on hosts, extending the list of processes that {{elastic-defend}} considers malicious.
    * [Response actions history](/solutions/security/endpoint-response-actions/response-actions-history.md): Find the history of response actions performed on hosts.


### Cases [_cases]

Open and track security issues. Refer to [Cases](/solutions/security/investigate/security-cases.md) to learn more.


### Entity analytics
```yaml {applies_to}
stack: ga 9.1
serverless: ga
```

:::{admonition} Requirements
:applies_to: {stack: removed 9.3, serverless: removed}
To access this section, turn on the `securitySolution:enablePrivilegedUserMonitoring` [advanced setting](kibana://reference/advanced-settings.md#kibana-siem-settings).
:::

Expand this section to access the following pages:

- [Entity analytics](/solutions/security/advanced-entity-analytics/monitor-entity-risk.md): Access a comprehensive overview of entity risk scores and anomalies identified by prebuilt {{anomaly-jobs}}.
- [Privileged user monitoring](/solutions/security/advanced-entity-analytics/monitor-privileged-user-activities.md): Set up your privileged users and monitor their activities to identify suspicious behavior.


### Explore [_explore] 

* [Hosts](/solutions/security/advanced-entity-analytics/hosts-page.md): Examine key metrics for host-related security events using graphs, charts, and interactive data tables.

* [Network](/solutions/security/advanced-entity-analytics/network-page.md): Explore the interactive map to discover key network activity metrics and investigate network events further in Timeline.

* [Users](/solutions/security/advanced-entity-analytics/users-page.md): Access a comprehensive overview of user data to help you understand authentication and user behavior within your environment.


### Investigations [security-ui-investigations]

Expand this section to access the following pages:

* [Timelines](../investigate/timeline.md): Investigate alerts and complex threats — such as lateral movement — in your network. Timelines are interactive and allow you to share your findings with other team members.

    ::::{tip}
    Click the **Timeline** button at the bottom of the {{security-app}} to start an investigation.

    ::::

* [Notes](/solutions/security/investigate/notes.md): View and interact with all existing notes.

* [Osquery](../investigate/osquery.md): Deploy Osquery with {{agent}}, then run and schedule queries.


### Findings [_findings]

Identify misconfigurations and vulnerabilities in your cloud infrastructure. For setup instructions, refer to [Cloud Security Posture Management](/solutions/security/cloud/cloud-security-posture-management.md), [Kubernetes Security Posture Management](/solutions/security/cloud/kubernetes-security-posture-management.md), or [Cloud Native Vulnerability Management](/solutions/security/cloud/cloud-native-vulnerability-management.md).


### Intelligence [_intelligence]

The Intelligence section contains the Indicators page, which collects data from enabled threat intelligence feeds and provides a centralized view of indicators of compromise (IoCs). Refer to [Indicators of compromise](/troubleshoot/security/indicators-of-compromise.md) to learn more.


### {{ml-cap}} [security-ui-ml-cap]

Manage {{ml}} jobs and settings. Refer to [{{ml-cap}} docs](/explore-analyze/machine-learning/anomaly-detection.md) for more information.

### Get started [_get_started]

Quickly add security integrations that can ingest data and monitor your hosts.

### Developer tools [security-ui-dev-tools]

Use additional API and analysis tools to interact with your data.

### Management [_manage]

Use the management or project settings pages to access and manage:

- Additional security features
- {applies_to}`serverless: unavailable` [Stack monitoring](/deploy-manage/monitor/stack-monitoring.md)
- [{{integrations}}](/reference/fleet/manage-integrations.md)
- Indices, data streams, and rollups
- {applies_to}`serverless: ga` [Billing](/deploy-manage/cloud-organization/billing/serverless-project-billing-dimensions.md) and [subscription](/deploy-manage/cloud-organization/billing/manage-subscription.md) options for your {{serverless-short}} project


## Accessibility features [timeline-accessibility-features]

Accessibility features, such as keyboard focus and screen reader support, are built into the Elastic Security UI. These features offer additional ways to navigate the UI and interact with the application.


### Interact with draggable elements [draggable-timeline-elements]

Use your keyboard to interact with draggable elements in the Elastic Security UI:

* Press the `Tab` key to apply keyboard focus to an element within a table. Or, use your mouse to click on an element and apply keyboard focus to it.

  :::{image} /solutions/images/security-timeline-accessiblity-keyboard-focus.gif
  :alt: timeline accessibility keyboard focus
  :width: 650px
  :screenshot:
  :::

* Press `Enter` on an element with keyboard focus to display its menu and press `Tab` to apply focus sequentially to menu options. The `f`, `o`, `a`, `t`, `c` hotkeys are automatically enabled during this process and offer an alternative way to interact with menu options.

  :::{image} /solutions/images/security-timeline-accessiblity-keyboard-focus-hotkeys.gif
  :alt: timeline accessibility keyboard focus hotkeys
  :width: 500px
  :screenshot:
  :::

* Press the spacebar once to begin dragging an element to a different location and press it a second time to drop it. Use the directional arrows to move the element around the UI.

  :::{image} /solutions/images/security-timeline-ui-accessiblity-drag-n-drop.gif
  :alt: timeline ui accessibility drag n drop
  :screenshot:
  :::

* If an event has an event renderer, press the `Shift` key and the down directional arrow to apply keyboard focus to the event renderer and `Tab` or `Shift` + `Tab` to navigate between fields. To return to the cells in the current row, press the up directional arrow. To move to the next row, press the down directional arrow.

  :::{image} /solutions/images/security-timeline-accessiblity-event-renderers.gif
  :alt: timeline accessibility event renderers
  :screenshot:
  :::


### Navigate the Elastic Security UI [timeline-tab]

Use your keyboard to navigate through rows, columns, and menu options in the Elastic Security UI:

* Use the directional arrows to move keyboard focus right, left, up, and down in a table.

  :::{image} /solutions/images/security-timeline-accessiblity-directional-arrows.gif
  :alt: timeline accessibility directional arrows
  :width: 500px
  :screenshot:
  :::

* Press the `Tab` key to navigate through a table cell with multiple elements, such as buttons, field names, and menus. Pressing the `Tab` key will sequentially apply keyboard focus to each element in the table cell.

  :::{image} /solutions/images/security-timeline-accessiblity-tab-keys.gif
  :alt: timeline accessibility tab keys
  :width: 400px
  :screenshot:
  :::

* Use `CTRL + Home` to shift keyboard focus to the first cell in a row. Likewise, use `CTRL + End` to move keyboard focus to the last cell in the row.

  :::{image} /solutions/images/security-timeline-accessiblity-shifting-keyboard-focus.gif
  :alt: timeline accessibility shifting keyboard focus
  :screenshot:
  :::

* Use the `Page Up` and `Page Down` keys to scroll through the page.

  :::{image} /solutions/images/security-timeline-accessiblity-page-up-n-down.gif
  :alt: timeline accessibility page up n down
  :screenshot:
  :::
