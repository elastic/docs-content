---
navigation_title: SLO burn rate
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/slo-burn-rate-alert.html
  - https://www.elastic.co/guide/en/serverless/current/observability-create-slo-burn-rate-alert-rule.html
applies_to:
  stack: ga
  observability: ga
products:
  - id: observability
  - id: cloud-serverless
---

# Create an SLO burn rate rule [observability-create-slo-burn-rate-alert-rule]

Create an SLO burn rate rule to get alerts when the burn rate is too high over a defined threshold for two different lookback periods: a long period and a short period. The short period lets the alert recover faster once the burn rate drops. You set both periods for each burn rate window. For example, a window with a long lookback period of one hour might use a short lookback period of five minutes.

Choose which SLO to monitor and then define multiple burn rate windows with appropriate severity. For each period, the burn rate is computed as the error rate divided by the error budget. When the burn rates for both periods surpass the threshold, an alert is triggered. Add actions to raise alerts through services or third-party integrations for example, mail, Slack, Jira.

:::{image} /solutions/images/serverless-slo-alerts-create-rule.png
:alt: Create rule for failed transaction rate threshold
:screenshot:
:::

:::{include} /solutions/_snippets/api-key-rules.md
:::

## Requirements

To create SLO burn rate rules, you need the following:

- {applies_to}`stack: ga` An [appropriate license](https://www.elastic.co/subscriptions), an {{es}} cluster with both `transform` and `ingest` [node roles](elasticsearch://reference/elasticsearch/configuration-reference/node-settings.md#node-roles) present, and [SLO access](/solutions/observability/incident-management/configure-service-level-objective-slo-access.md) must be configured.
- {applies_to}`observability: ga` An {{obs-serverless}} project with the [Complete feature tier](/solutions/observability/observability-serverless-feature-tiers.md#obs-subscription-features).
- {applies_to}`observability: ga` The **Editor** role or higher is required to create SLOs for {{observability}} serverless projects. To learn more, refer to [Assign user roles and privileges](/deploy-manage/users-roles/cloud-organization/user-roles.md#general-assign-user-roles).

## Indices used by this rule

This rule queries the SLO Observability SLI and summary indices. The defaults are `.slo-observability.sli*` and `.slo-observability.summary*`. You cannot override these indices on a per-rule basis.

## Create SLO burn rate rules

These steps show how to use the **Alerts** UI. You can also create an SLO burn rate rule directly from **Observability** → **SLOs**. Click the more options icon ({icon}`boxes_vertical`) to the right of the SLO you want to add a burn rate rule for, and select {icon}`bell` **Create new alert rule** from the menu.

When you create an SLO in the UI, {{kib}} also creates a default SLO burn rate rule. The rule uses the [default windows](#slo-burn-rate-default-windows) and has no connector. You must configure a connector if you want to receive alerts for SLO breaches.

To create an SLO burn rate rule:

1. In Observability UI, go to **Alerts**.
2. Select **Manage Rules** from the **Alerts** page, and select **Create rule**.
3. Enter a **Name** for your rule, and any optional **Tags** for more granular reporting (leave blank if unsure).
4. Select **SLO burn rate** from the **Select rule type** list.
5. Select the **SLO** you want to monitor.
6. Define multiple burn rate windows for each **Action Group**. The rule starts with four windows, with defaults based on the SLO's time window. You can edit or delete them, or select **Add window** to add more, up to four windows. For each window, set the following:

    * **Long lookback (hours)**: Enter the long lookback period for this window, from 1 to 72 hours.
    * **Short lookback (min)**: Enter the short lookback period for this window, in minutes. It can't be longer than the long lookback period. A good starting point is 1/12th of the long lookback period. For example, use 5 minutes for a 1-hour long lookback period.
    * **% Budget consumed**: Enter how much of the error budget is consumed before the first alert fires. To enter a burn rate instead, turn on **Burn rate mode** below the windows, then set the **Burn rate threshold**.
    * **Action Group**: Select a severity for this window.

    $$$slo-burn-rate-default-windows$$$
    By default, the rule has one window per action group. Each action group has the same lookback for every SLO, shown in parentheses in the following table. The burn rate threshold depends on the SLO's time window:

    | SLO time window | Critical (1 hour) | High (6 hours) | Medium (24 hours) | Low (72 hours) |
    | --- | --- | --- | --- | --- |
    | 7 days rolling, or weekly calendar aligned | 3.36 | 1.4 | 0.7 | 0.234 |
    | 30 days rolling, or monthly calendar aligned | 14.4 | 6 | 3 | 1 |
    | 90 days rolling | 43.2 | 18 | 9 | 3 |

7. Define the interval to check the rule for example check every 1 minute.
8. (Optional) Set up **Actions**.
9. **Save** your rule.


## Add actions [observability-create-slo-burn-rate-alert-rule-add-actions]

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
After you select a connector, you must set the action frequency. You can choose to create a **Summary of alerts** on each check interval or on a custom interval. For example, you can send email notifications that summarize the new, ongoing, and recovered alerts every twelve hours.

Alternatively, you can set the action frequency to **For each alert** and specify the conditions each alert must meet for the action to run. For example, you can send an email only when the alert status changes to critical.

:::{image} /solutions/images/serverless-alert-action-frequency.png
:alt: Configure when a rule is triggered
:screenshot:
:::

With the **Run when** menu you can choose if an action runs for a specific severity (critical, high, medium, low), or when the alert is recovered. For example, you can add a corresponding action for each severity you want an alert for, and also for when the alert recovers.

:::{image} /solutions/images/serverless-slo-action-frequency.png
:alt: Choose between severity or recovered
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

`context.burnRateThreshold`
:   The burn rate threshold value.

`context.grouping` {applies_to}`stack: ga 9.1`
:   The object containing groups that are reporting data.

`context.longWindow`
:   The window duration with the associated burn rate value.

`context.reason`
:   A concise description of the reason for the alert.

`context.shortWindow`
:   The window duration with the associated burn rate value.

`context.sloId`
:   The SLO unique identifier.

`context.sloInstanceId`
:   The SLO instance ID.

`context.sloName`
:   The SLO name.

`context.timestamp`
:   A timestamp of when the alert was detected.

`context.viewInAppUrl`
:   The url to the SLO details page to help with further investigation.

:::::



## Next steps [observability-create-slo-burn-rate-alert-rule-next-steps]

Learn how to view alerts and triage SLO burn rate breaches:

* [View alerts](/solutions/observability/incident-management/view-alerts.md)
* [SLO burn rate breaches](/solutions/observability/incident-management/triage-slo-burn-rate-breaches.md)