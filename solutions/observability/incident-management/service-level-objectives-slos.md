---
description: Define service level objectives (SLOs) in Elastic Observability. Set targets for availability, latency, and error rate, and track error budgets and burn rates.
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/slo.html
  - https://www.elastic.co/guide/en/serverless/current/observability-slos.html
products:
  - id: observability
  - id: cloud-serverless
applies_to:
  stack: ga
  serverless:
    observability: ga
---
# Service-level objectives (SLOs) [observability-slos]

% Stateful only for the following admon.

::::{important}
To create and manage SLOs, you need an [appropriate license](https://www.elastic.co/subscriptions), an {{es}} cluster with both `transform` and `ingest` [node roles](elasticsearch://reference/elasticsearch/configuration-reference/node-settings.md#node-roles) present, and [SLO access](/solutions/observability/incident-management/configure-service-level-objective-slo-access.md) must be configured.
::::

SLOs allow you to set clear, measurable targets for your service performance, based on factors like availability, response times, error rates, and other key metrics. You can define SLOs based on different types of data sources, such as custom KQL queries and APM latency or availability data.

Once you’ve defined your SLOs, you can monitor them in real time, with detailed dashboards and alerts that help you quickly identify and troubleshoot any issues that may arise. You can also track your progress against your SLO targets over time, with a clear view of your error budgets and burn rates.


## Important concepts [slo-important-concepts]

The following table lists some important concepts related to SLOs:

|  |  |
| --- | --- |
| **Service-level indicator (SLI)** | The measurement of your service’s performance, such as service latency or availability. |
| **SLO** | The target you set for your SLI. It specifies the level of performance you expect from your service over a period of time. |
| **Error budget** | The amount of time that your SLI can fail to meet the SLO target before it violates your SLO. |
| **Burn rate** | The rate at which your service consumes your error budget. |
| **Composite SLO** | {applies_to}`serverless: { observability: preview }` {applies_to}`stack: preview 9.5+` An aggregation of multiple SLOs into a single health indicator using a weighted average. Use composite SLOs to track reliability at the system or platform level. |

In addition to these key concepts related to SLO functionality, see [Understanding SLO internals](/troubleshoot/observability/troubleshoot-service-level-objectives-slos.md#slo-understanding-slos) for more information on how SLOs work and their relationship with other system components, such as [{{es}} Transforms](/explore-analyze/transforms.md).


## SLO overview [slo-in-elastic]

From the SLO overview, you can see all of your SLOs and a quick summary of what’s happening in each one:

:::{image} /solutions/images/observability-slo-dashboard.png
:alt: Dashboard showing list of SLOs
:screenshot:
:::

The **Overview** card at the top of the page counts your SLOs by status:

* **Healthy**: The SLI meets or exceeds the target.
* **Degrading**: The SLI is below the target, but some error budget remains.
* **Violated**: The SLI is below the target, and the error budget is used up.
* **No data**: The source has no events in the SLO time window. For example, a new SLO shows **No data** until the first matching events arrive.

The card also counts [**Stale** SLOs](/solutions/observability/incident-management/slo-management.md#purge-stale-slo-instances), which haven't received new data within the **Stale SLOs threshold** (48 hours by default). Stale SLOs aren't included in the other counts. Select a count to filter the list by that status. The **Burn rate** card shows active and recovered burn rate alerts from the last 24 hours, plus the number of burn rate rules.

Select an SLO from the overview to see additional details including:

* **Burn rate:** the percentage of bad events over different time periods (1h, 6h, 24h, 72h) and the risk of exhausting your error budget within those time periods.
* **Historical SLI:** the SLI value and how it’s trending over the SLO time window.
* **Error budget burn down:** the remaining error budget and how it’s trending over the SLO time window.
* **Alerts:** active alerts if you’ve set any [SLO burn rate alert rules](/solutions/observability/incident-management/create-an-slo-burn-rate-rule.md) for the SLO.

:::{image} /solutions/images/serverless-slo-detailed-view.png
:alt: Detailed view of a single SLO
:screenshot:
:::


## Search and filter SLOs [filter-SLOs]

You can apply searches and filters to quickly find the SLOs you’re interested in.

:::{image} /solutions/images/serverless-slo-filtering-options.png
:alt: Options for filtering SLOs in the overview
:screenshot:
:::

* **Apply structured filters:** Next to the search field, click the **Add filter** ![Add filter icon](/solutions/images/serverless-plusInCircleFilled.svg "") icon to add a custom filter. Notice that you can use `OR` and `AND` to combine filters. The structured filter can be disabled, inverted, or pinned across all apps.
* **Enter a semi-structured search:** In the search field, start typing a field name to get suggestions for field names and operators that you can use to build a structured query. The semi-structured search will filter SLOs for matches, and only return matching SLOs.
* Use the **Status** and **Tags** menus to include or exclude SLOs from the view based on the status or defined tags.

There are also options to sort and group the SLOs displayed in the overview:

:::{image} /solutions/images/serverless-slo-group-by.png
:alt: SLOs sorted by SLO status and grouped by tags
:screenshot:
:::

* **Sort by**: SLI value, SLO status, Error budget consumed, Error budget remaining, 5m burn rate, 1h burn rate, or 1d burn rate.
* **Group by**: None, Tags, Status, SLI type, or SLO instance ID.
* {applies_to}`serverless: { observability: ga }` {applies_to}`stack: ga 9.1+` To collect all instances of an SLO in one group, group by **SLO definition ID**.
* {applies_to}`serverless: unavailable` If the [SLOs settings](/solutions/observability/incident-management/configure-slo-settings.md) fetch SLOs from remote clusters, you can also group by **Remote cluster**.
* Click icons to switch between a card view (![Card view icon](/solutions/images/serverless-apps.svg "")), list view (![List view icon](/solutions/images/serverless-list.svg "")), or compact view (![Compact view icon](/solutions/images/serverless-tableDensityCompact.svg "")).


## SLO dashboard panels [observability-slos-slo-dashboard-panels]

SLO data is also available as Dashboard *panels*. Panels allow you to curate custom {{data-sources}} and visualizations to bring clarity to your data.

You can add the following SLO panels from the **Observability** group when you add a panel to a dashboard:

* **SLO Overview**: Visualize a selected SLO’s health, including name, current SLI value, target, and status. To summarize a set of SLOs instead, set **View type** to **Grouped SLOs**, then group them by status, tags, or SLI type.
* **SLO Burn Rate**: Visualize how fast a selected SLO uses its error budget over a duration you choose, such as `1h` or `1d`.
* **SLO Error Budget**: Visualize how much error budget a selected SLO has left and how it burns down over the SLO time window.
* **SLO Alerts**: Visualize one or more SLO alerts, including status, rule name, duration, and reason. In addition, configure and update alerts, or create cases directly from the panel.

:::{image} /solutions/images/serverless-slo-dashboard-panel.png
:alt: A dashboard in edit mode with SLO Overview and SLO Error Budget burn down panels for two SLOs, one healthy and one violated
:screenshot:
:::

## Upgrade from beta to GA [slo-upgrade-to-ga]

Starting in version 8.12.0, SLOs are generally available (GA). If you’re upgrading from a beta version of SLOs (available in 8.11.0 and earlier), you must migrate your SLO definitions to a new format.

Refer to [Upgrade from beta to GA](/troubleshoot/observability/troubleshoot-service-level-objectives-slos.md).


## Next steps [slo-overview-next-steps]

% Stateful only configure SLO access

Get started using SLOs to measure your service performance:

* [Configure SLO access](/solutions/observability/incident-management/configure-service-level-objective-slo-access.md)
* [Create an SLO](/solutions/observability/incident-management/create-an-slo.md)
* {applies_to}`serverless: { observability: preview }` {applies_to}`stack: preview 9.5+` [Create a composite SLO](/solutions/observability/incident-management/create-a-composite-slo.md)
* [SLO burn rate](/solutions/observability/incident-management/create-an-slo-burn-rate-rule.md)
* [View alerts](/solutions/observability/incident-management/view-alerts.md)
* [SLO burn rate breaches](/solutions/observability/incident-management/triage-slo-burn-rate-breaches.md)
* [Configure SLO settings](/solutions/observability/incident-management/configure-slo-settings.md)