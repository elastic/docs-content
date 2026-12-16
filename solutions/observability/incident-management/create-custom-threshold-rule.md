---
navigation_title: Custom threshold
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/custom-threshold-alert.html
  - https://www.elastic.co/guide/en/serverless/current/observability-create-custom-threshold-alert-rule.html
applies_to:
  stack: ga
  serverless: ga
products:
  - id: observability
  - id: cloud-serverless
---

# Create a custom threshold rule [observability-create-custom-threshold-alert-rule]

Create a custom threshold rule to trigger an alert when an {{obs-serverless}} data type reaches or exceeds a given value.

1. To access this page, select **Alerts** from the main navigation.
2. Click **Manage Rules** → **Create rule**.
3. Under **Select rule type**, select **Custom threshold**.

:::{image} /solutions/images/serverless-custom-threshold-rule.png
:alt: Rule details (custom threshold)
:screenshot:
:::

:::{include} /solutions/_snippets/api-key-rules.md
:::

## Define rule data [custom-threshold-scope]

Specify the following settings to define the data the rule applies to:

* **Select a data view:** Click the data view field to search for and select a data view that points to the indices or data streams that you're creating a rule for. You can also create a *new* data view by clicking **Create a data view**. Refer to [Create a data view](/explore-analyze/find-and-organize/data-views/create-data-view.md) for more on creating data views.
* **Define query filter (optional):** Use a query filter to narrow down the data that the rule applies to. For example, set a query filter to a specific host name using the query filter `host.name:host-1` to only apply the rule to that host.

## Set rule conditions [custom-threshold-rule-conditions]

Set the conditions for the rule to detect using aggregations, an equation, and a threshold.

### Set aggregations [custom-threshold-aggregation]

Aggregations summarize your data to make it easier to analyze. Set any of the following aggregation types to gather data to create your rule: `Average`, `Max`, `Min`, `Cardinality`, `Count`, `Sum,` `Percentile`, or `Rate`. For more information about these options, refer to [Aggregation options](/solutions/observability/incident-management/aggregation-options.md).

{applies_to}`stack: ga 9.4` Each aggregation type supports a **KQL Filter** field to limit which documents are included in the aggregation. For example, use `http.response.status_code: 500` to aggregate only over error responses. The available inputs depend on the aggregation type:

* **Count**: Enter a KQL query in the **KQL Filter** field to count only documents that match. **Field name** doesn't need to be specified since `Count` doesn't aggregate a specific field value.
* **Average, Max, Min, Cardinality, Sum, Percentile, Rate**: Set the **Field name** to specify which field to aggregate. (Optional) To restrict which documents are included, also enter a KQL filter.

#### Example: Count filtered documents

To gather the total number of log documents with a log level of `warn`:

1. Set the **Aggregation** to **Count**, and set the **KQL Filter** to `log.level: "warn"`.
2. Set the threshold to `IS ABOVE 100` to trigger an alert when the number of log documents with a log level of `warn` reaches 100.

#### Example: Ratio-based alert

 Trigger an alert when the percentage of error responses exceeds a threshold by filtering separate aggregations with KQL:

1. Set the following aggregations:

    * **Aggregation A:** Count with **KQL Filter** `http.response.status_code: 500`
    * **Aggregation B:** Count (no filter, to count all requests)

2. Set the equation to `A / B * 100`.
3. Set the threshold to `IS ABOVE 5` to alert when more than 5% of requests return a `500` status code.

### Set the equation and threshold [custom-threshold-equation]

Set an equation using your aggregations. Based on the results of your equation, set a threshold to define when to trigger an alert. The equations use basic math or boolean logic. Refer to the following examples for possible use cases.

### Add a warning threshold [custom-threshold-warning-threshold]

```{applies_to}
stack: ga 9.5+
serverless: ga
```

Optionally turn on **Add warning threshold** to set a less severe threshold alongside your critical threshold. Crossing the warning threshold triggers the **Warning** action group. Crossing the critical threshold triggers the **Alert** action group. When you set up actions for the rule, choose which action group each one runs for, so you can send different notifications (or none at all) for warnings versus critical alerts.

For example, you could trigger a warning when average CPU usage goes above 80%, and a critical alert when it goes above 95%.

The alert's severity matches whichever threshold triggered it: `warning` or `critical`. You can use these severity values in [per-alert snooze](/explore-analyze/alerting/alerts/view-alerts.md) conditions to automatically unsnooze an alert when its severity changes.

### Basic math equation [custom-threshold-math-equation]

Add, subtract, multiply, or divide your aggregations to define conditions for alerting.

**Example:** Set an equation and threshold to trigger an alert when a metric is above a threshold. For this example, we'll use average CPU usage—the percentage of CPU time spent in states other than `idle` or `IOWait` normalized by the number of CPU cores—and trigger an alert when CPU usage is above a specific percentage. To do this, set the following aggregations, equation, and threshold:

1. Set the following aggregations:

    * **Aggregation A:** Average `system.cpu.user.pct`
    * **Aggregation B:** Average `system.cpu.system.pct`
    * **Aggregation C:** Max `system.cpu.cores`.

2. Set the equation to `(A + B) / C * 100`
3. Set the threshold to `IS ABOVE 95` to alert when CPU usage is above 95%.

### Boolean logic [custom-threshold-boolean-equation]

Use conditional operators and comparison operators with you aggregations to define conditions for alerting.

**Example:** Set an equation and threshold to trigger an alert when the number of stateful pods differs from the number of desired pods. For this example, we'll use `kubernetes.statefulset.ready` and `kubernetes.statefulset.desired`, and trigger an alert when their values differ. To do this, set the following aggregations, equation, and threshold:

1. Set the following aggregations:

    * **Aggregation A:** Sum `kubernetes.statefulset.ready`
    * **Aggregation B:** Sum `kubernetes.statefulset.desired`

2. Set the equation to `A == B ? 1 : 0`. If A and B are equal, the result is `1`. If they're not equal, the result is `0`.
3. Set the threshold to `IS BELOW 1` to trigger an alert when the result is `0` and the field values do not match.

## Preview chart [custom-threshold-chart-preview]

The preview chart provides a visualization of how many entries match your configuration. The shaded area shows the threshold you've set.

If you use the **Group alerts by** option, the maximum bar size will be 3. It will only show the top 3 fields.

## Group alerts by (optional) [custom-threshold-group-by]

Set one or more **group alerts by** fields for custom threshold rules to perform a composite aggregation against the selected fields. When any of these groups match the selected rule conditions, an alert is triggered *per group*.

When you select multiple groupings, the group name is separated by commas.

For example, if you group alerts by the `host.name` and `host.architecture` fields, and there are two hosts (`Host A` and `Host B`) and two architectures (`Architecture A` and `Architecture B`), the composite aggregation forms multiple groups.

If the `Host A, Architecture A` group matches the rule conditions, but the `Host B, Architecture B` group doesn't, one alert triggers for `Host A, Architecture A`.

If you select one field—for example, `host.name`—and `Host A` matches the conditions but `Host B` doesn't, one alert triggers for `Host A`. If both groups match the conditions, alerts trigger for both groups.

## Handle missing data [observability-create-custom-threshold-alert-rule-trigger-no-data-alerts-optional]

Configure how the rule responds when it has no data to evaluate or when a previously detected group stops reporting.

:::::{applies-switch}
::::{applies-item} {serverless: ga, stack: ga 9.2+}

The **If there is no data** setting is available in Elastic Stack 9.2.8 and later 9.2 patches, and in 9.3.3 and later releases. In earlier 9.2 and 9.3 patches, select **Alert me if there's no data** to get alerts about missing data.

- **Recover active alerts**. Recover active alerts when data is missing without creating new alerts.

  If you upgrade from a version that used the **Alert me if there's no data** checkbox, rules with that checkbox unchecked continue to behave this way.

- **Alert me about the missing data**
  - If **Group alerts by** is used: Trigger a “no data” alert when a previously detected group stops reporting data; not recommended for dynamically scaling infrastructures that start and stop nodes automatically.
  - If **Group alerts by** is not used: Trigger a “no data” alert when no data is returned during rule execution, or when the rule fails to query {{es}}.
- **Do nothing**: Keep active alerts unchanged and do not create new alerts for missing data.

::::
::::{applies-item} stack: ga 9.0-9.1

To get an alert about missing data, select **Alert me if there's no data**.

:::{warning}
Leaving the checkbox unchecked disables alerts about missing data. If an alert is already active when data stops arriving, Kibana can mark it as recovered.
:::

With the checkbox selected, **Group alerts by** determines when Kibana triggers a "no data" alert.

* **No "group alerts by" fields**: (Default) A "no data" alert triggers if the condition fails to report data over the expected time period, or the rule fails to query {{es}}. This alert means that something is wrong and there is not enough data to evaluate the related threshold.
* **Has "group alerts by" fields**: If a previously detected group stops reporting data, a "no data" alert triggers for the missing group.

  For example, consider a scenario where `host.name` is the **group alerts by** field for CPU usage above 80%. The first time the rule runs, two hosts report data: `host-1` and `host-2`. The second time the rule runs, `host-1` does not report any data, so a "no data" alert triggers for `host-1`. When the rule runs again, if `host-1` starts reporting data again, there are a couple possible scenarios:

  * If `host-1` reports data for CPU usage and it is above the threshold of 80%, no new alert triggers. Instead the existing alert changes from "no data" to a triggered alert that breaches the threshold. Keep in mind that no notifications are sent in this case because the issue persists.
  * If `host-1` reports CPU usage below the threshold of 80%, the alert status changes to `recovered`.
::::
:::::

::::{note}
**How to untrack decommissioned hosts**

If a host (for example, `host-1`) is decommissioned, you probably no longer want to see "no data" alerts about it. To mark an alert as untracked: Go to the Alerts table, click the ![More actions](/solutions/images/serverless-boxesHorizontal.svg "") icon to expand the "More actions" menu, and click *Mark as untracked*.

::::

## Select role visibility [observability-create-custom-threshold-alert-rule-custom-threshold-role-visibility]

Specify the rule's scope, which determines the [{{kib}} feature privileges](../../../deploy-manage/users-roles/cluster-or-deployment-auth/kibana-privileges.md#kibana-feature-privileges) that a role must have to access the rule and its alerts. Depending on your role's access, you can select one of the following:

- {applies_to}`stack: ga 9.3+` **All**: (Default) Roles must have the appropriate privileges for one of the following features:

  - Infrastructure metrics (**Observability** → **Infrastructure**)
  - Logs (**Observability** → **Logs**)
  - APM (**Observability** → **APM and User Experience**)
  - Synthetics (**Observability** → **Synthetics and Uptime**)
  - Stack rules (**Management** → **{{stack-rules-feature}}**)

- **Logs**: When selected, roles must have the appropriate **Observability** → **Logs** feature privileges.
- **Metrics**: Roles must have the appropriate **Observability** → **Infrastructure** feature privileges.
- **Stack Management**: Roles must have the appropriate **Management** → **{{stack-rules-feature}}** feature privileges.

For example, if you select **All**, a role with feature access to logs can view or edit the rule and its alerts from the Observability or the {{stack-rules-feature}} **Rules** page.

## Add actions [observability-create-custom-threshold-alert-rule-add-actions]

You can extend your rules with actions that interact with third-party systems, write to logs or indices, or send user notifications. You can add an action to a rule at any time. You can create rules without adding actions, and you can also define multiple actions for a single rule.

To add actions to rules, you must first create a connector for that service (for example, an email or external incident management system), which you can then use for different rules, each with their own action frequency.

:::::{dropdown} Connector types
Connectors provide a central place to store connection information for services and integrations with third party systems. The following connectors are available when defining actions for alerting rules:

* [Cases](kibana://reference/connectors-kibana/cases-action-type.md)
* [D3 Security](kibana://reference/connectors-kibana/d3security-action-type.md)
* [Email](kibana://reference/connectors-kibana/email-action-type.md)
* [{{ibm-r}}](kibana://reference/connectors-kibana/resilient-action-type.md)
* [Index](kibana://reference/connectors-kibana/index-action-type.md)
* [Jira](kibana://reference/connectors-kibana/jira-action-type.md)
* [Microsoft Teams](kibana://reference/connectors-kibana/teams-action-type.md)
* [Observability AI Assistant](kibana://reference/connectors-kibana/obs-ai-assistant-action-type.md)
* [{{opsgenie}}](kibana://reference/connectors-kibana/opsgenie-action-type.md)
* [PagerDuty](kibana://reference/connectors-kibana/pagerduty-action-type.md)
* [Server log](kibana://reference/connectors-kibana/server-log-action-type.md)
* [{{sn-itom}}](kibana://reference/connectors-kibana/servicenow-itom-action-type.md)
* [{{sn-itsm}}](kibana://reference/connectors-kibana/servicenow-action-type.md)
* [{{sn-sir}}](kibana://reference/connectors-kibana/servicenow-sir-action-type.md)
* [Slack](kibana://reference/connectors-kibana/slack-action-type.md)
* [{{swimlane}}](kibana://reference/connectors-kibana/swimlane-action-type.md)
* [Torq](kibana://reference/connectors-kibana/torq-action-type.md)
* [{{webhook}}](kibana://reference/connectors-kibana/webhook-action-type.md)
* [xMatters](kibana://reference/connectors-kibana/xmatters-action-type.md)

::::{note}
Some connector types are paid commercial features, while others are free. For a comparison of the Elastic subscription levels, go to [the subscription page](https://www.elastic.co/subscriptions).

::::

For more information on creating connectors, refer to [Connectors](/deploy-manage/manage-connectors.md).

:::::

:::::{dropdown} Action frequency
After you select a connector, you must set the action frequency. You can choose to create a summary of alerts on each check interval or on a custom interval. Alternatively, you can set the action frequency such that you choose how often the action runs (for example, at each check interval, only when the alert status changes, or at a custom action interval). In this case, you must also select the specific threshold condition that affects when actions run: `Alert`, {applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` `Warning`, `No Data`, or `Recovered`.

:::{image} /solutions/images/serverless-custom-threshold-run-when.png
:alt: Configure when a rule is triggered
:screenshot:
:::

You can also further refine the conditions under which actions run by specifying that actions only run when they match a KQL query or when an alert occurs within a specific time frame:

* **If alert matches query**: Enter a KQL query that defines field-value pairs or query conditions that must be met for notifications to send. The query only searches alert documents in the indices specified for the rule.
* **If alert is generated during timeframe**: Set timeframe details. Notifications are only sent if alerts are generated within the timeframe you define.

:::{image} /solutions/images/serverless-logs-threshold-conditional-alert.png
:alt: Configure a conditional alert
:screenshot:
:::

:::::

:::::{dropdown} Action variables
Use the default notification message or customize it. You can add more context to the message by clicking the Add variable icon ![Add variable](/solutions/images/serverless-indexOpen.svg "") and selecting from a list of available variables.

:::{image} /solutions/images/serverless-action-variables-popup.png
:alt: Action variables list
:screenshot:
:::

The following variables are specific to this rule type. You can also specify [variables common to all rules](/explore-analyze/alerting/alerts/rule-action-variables.md).

`context.alertDetailsUrl`
:   Link to the alert troubleshooting view for further context and details. This will be an empty string if the `server.publicBaseUrl` is not configured.

`context.cloud`
:   The cloud object defined by ECS if available in the source.

`context.container`
:   The container object defined by ECS if available in the source.

`context.group`
:   The array of objects containing groups that are reporting data.

`context.grouping` {applies_to}`stack: ga 9.1`
:   The object containing groups that are reporting data.

`context.host`
:   The host object defined by ECS if available in the source.

`context.labels`
:   List of labels associated with the entity where this alert triggered.

`context.orchestrator`
:   The orchestrator object defined by ECS if available in the source.

`context.reason`
:   A concise description of the reason for the alert.

`context.tags`
:   List of tags associated with the entity where this alert triggered.

`context.timestamp`
:   A timestamp of when the alert was detected.

`context.value`
:   List of the condition values.

`context.viewInAppUrl`
:   Link to the alert source.

:::::
