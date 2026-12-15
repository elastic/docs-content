---
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/create-alerts-rules.html
  - https://www.elastic.co/guide/en/serverless/current/observability-create-manage-rules.html
applies_to:
  stack: ga
  serverless:
    observability: ga
products:
  - id: "observability"
  - id: "serverless-observability"
navigation_title: Create and manage rules
description: Create and manage alerting rules for Elastic Observability applications and SLOs. Define rules that detect conditions across APM, logs, metrics, and infrastructure, and configure actions to trigger when conditions are met.
---

# Create and manage rules for Elastic {{observability}} [observability-create-manage-rules]

Alerting enables you to define *rules*, which detect complex conditions within different apps and trigger actions when those conditions are met. Alerting provides a set of built-in connectors and rules for you to use.

::::{note}
:applies_to: {"stack": "ga 9.4+", "serverless": { "observability": "ga" }}

All of your alerting rules appear in one list on the **Rules** page. Open the page from **{{stack-manage-app}}** → **Alerts and insights** → **{{rules-ui}}**, or from **Manage rules** (or the equivalent link) in {{observability}}, Discover, or Stack Monitoring. Each of these opens the same **Rules** page, where you can view and manage rules.
::::

:::{include} /solutions/_snippets/api-key-rules.md
:::

## Required permissions [_required_permissions]

* **Rules**: To create and manage {{observability}} rules, assign `All` privileges for the relevant [Observability features](/solutions/observability/get-started/observability-kibana-privileges.md), which vary by rule type, for example, APM, Logs, Infrastructure, or Synthetics. Anomaly detection rules also require **Analytics** → **{{ml-app}}** privileges. For more information, refer to [Alerting security requirements](/explore-analyze/alerting/alerts/alerting-setup.md#alerting-security). {applies_to}`serverless: { observability: ga }` On serverless, assign the **Editor** role or higher instead. For more information, refer to [Assign user roles and privileges](/deploy-manage/users-roles/cloud-organization/user-roles.md#general-assign-user-roles).

* **Alerts**: To read {{observability}} alerts and perform per-alert actions (such as snooze, unsnooze, and acknowledge) without allowing users to manage rules—assign the **Observability Alerts** [feature privilege](/solutions/observability/get-started/observability-kibana-privileges.md) (`All` for full access, or `Read` for view and snooze state only). Assign this through {{kib}} roles on the {{stack}}, or through a [custom role](/deploy-manage/users-roles/serverless-custom-roles.md) on serverless. For more information, refer to [Give access to triage alerts without managing rules](/explore-analyze/alerting/alerts/alerting-setup.md#_give_access_to_triage_alerts_without_managing_rules).

## Observability rules [observability-create-manage-rules-observability-rules]

Learn more about Observability rules and how to create them:

% Serverless rules below, need to make sure we aren't missing some from stateful. Stateful page seems out of date.

| Rule type | Name | Detects when… |
| --- | --- | --- |
| AIOps | [Anomaly detection](/solutions/observability/incident-management/create-an-apm-anomaly-rule.md) | Anomalies match specific conditions. |
| APM | [APM anomaly](/solutions/observability/incident-management/create-an-apm-anomaly-rule.md) | The latency, throughput, or failed transaction rate of a service is abnormal. |
| Observability | [Custom threshold](/solutions/observability/incident-management/create-custom-threshold-rule.md) | An Observability data type reaches or exceeds a given value. |
| Data set quality | [Degraded docs](/solutions/observability/incident-management/create-a-degraded-docs-rule.md) | The percentage of degraded documents for a data view exceeds a threshold |
| Stack | [{{es}} query](/solutions/observability/incident-management/create-an-elasticsearch-query-rule.md) | Matches are found during the latest query run. |
| APM | [Error count threshold](/solutions/observability/incident-management/create-an-error-count-threshold-rule.md) | The number of errors in a service exceeds a defined threshold. |
| APM | [Failed transaction rate threshold](/solutions/observability/incident-management/create-failed-transaction-rate-threshold-rule.md) | The rate of transaction errors in a service exceeds a defined threshold. |
| Metrics | [Inventory](/solutions/observability/incident-management/create-an-inventory-rule.md) | The infrastructure inventory exceeds a defined threshold. |
| Logs | [Log threshold](/solutions/observability/incident-management/create-log-threshold-rule.md) | An Observability data type reaches or exceeds a given value. |
| Metrics | [Metric threshold](/solutions/observability/incident-management/create-metric-threshold-rule.md)| An Observability data type reaches or exceeds a given value. |
| APM | [Latency threshold](/solutions/observability/incident-management/create-latency-threshold-rule.md) | The latency of a specific transaction type in a service exceeds a defined threshold. |
| SLO | [SLO burn rate rule](/solutions/observability/incident-management/create-an-slo-burn-rate-rule.md) | The burn rate is above a defined threshold. |


## Creating rules and alerts [observability-create-manage-rules-creating-rules-and-alerts]

You start by defining the rule and how often it should be evaluated. You can extend these rules by adding an appropriate action (for example, send an email or create an issue) to be triggered when the rule conditions are met. These actions are defined within each rule and implemented by the appropriate connector for that action e.g. Slack, Jira. You can create any rules from scratch using the **Manage Rules** page, or you can create specific rule types from their respective UIs and benefit from some of the details being pre-filled (for example, Name and Tags).

* For APM alert types, you can select **Alerts and rules** and create rules directly from the **Services**, **Traces**, and **Dependencies** UIs.
* For SLO alert types, from the **SLOs** page open the **More actions** menu ![action menu](/solutions/images/serverless-boxesHorizontal.svg "") for an SLO and select **Create new alert rule**. Alternatively, when you create a new SLO, the **Create new SLO burn rate alert rule** checkbox is enabled by default and will prompt you to [Create SLO burn rate rule](/solutions/observability/incident-management/create-an-slo-burn-rate-rule.md) upon saving the SLO.

After a rule is created, you can open the **More actions** menu ![More actions](/solutions/images/serverless-boxesHorizontal.svg "") and select **Edit rule** to check or change the definition, and/or add or modify actions.

:::{image} /solutions/images/serverless-alerts-edit-rule.png
:alt: Edit rule (failed transaction rate)
:screenshot:
:::

From the action menu you can also:

* Disable or delete rule
* Clone rule
* Snooze rule notifications
* Run rule (without waiting for next scheduled check)
* Update API keys

## View rule details [observability-create-manage-rules-view-rule-details]

Click on an individual rule on the **{{rules-ui}}** page to view details including the rule name, status, definition, execution history, related alerts, and more.

:::{image} /solutions/images/serverless-alerts-detail-apm-anomaly.png
:alt: Rule details (APM anomaly)
:screenshot:
:::

A rule can have one of the following responses:

`failed`
:   The rule ran with errors.

`succeeded`
:   The rule ran without errors.

`warning`
:   The rule ran with some non-critical errors.


## Snooze and disable rules [observability-create-manage-rules-snooze-and-disable-rules]

The rule listing enables you to quickly snooze, disable, enable, or delete individual rules.

When you snooze a rule, the rule checks continue to run on a schedule but the alert will not trigger any actions. You can snooze for a specified period of time, indefinitely, or schedule single or recurring downtimes.

When a rule is in a snoozed state, you can cancel or change the duration of this state.

To temporarily suppress notifications for *all* rules, create a [maintenance window](/explore-analyze/alerting/alerts/maintenance-windows.md).


## Import and export rules [observability-create-manage-rules-import-and-export-rules]

To import and export rules, use [{{saved-objects-app}}](/explore-analyze/find-and-organize.md).

Rules are disabled on export. You are prompted to re-enable the rule on successful import.

## Add resources for investigating alerts [observability-create-manage-rules-add-investigation-resources]
```{applies_to}
stack: ga 9.1+
```

When creating or editing a rule, add the following resources to help you get started with investigating alerts:

* **Investigation guide**: Investigation guides can help you respond to alerts more efficiently and consistently. When creating them, you can include instructions for responding to alerts, links to external supporting materials, and more. When the rule generates an alert, the investigation guide can be accessed from the **Investigation guide** tab on the alert's details page.

    ::::{tip}
    Use Markdown to format and structure text in your investigation guide.
    ::::

* **Related and suggested dashboards**: Link to dashboards that provide useful insights about your environment, active events, and any other information that might be relevant during your investigations. When the rule generates an alert, linked dashboards can be accessed from the **Related dashboards** tab on the alert's details page. From the tab, you can also review and add suggested dashboards (available for custom threshold rules only).

## Configure alert flapping [observability-create-manage-rules-defining-flapping-details]

You can modify the criteria for changing an alert's status to [flapping state](view-alerts.md#observability-view-alerts-understand-statuses) by configuring the **Alert flapping detection** settings, which are turned on by default. When configuring flapping settings, you must set a look back window and threshold for alert status changes. For example, you can specify that alerts with at least 6 status changes in the last 10 runs are `flapping`.   

{applies_to}`stack: ga 9.3+` You can modify the flapping settings for a specific rule while creating or editing it. You can also modify the flapping settings for all rules in your {{kib}} space or {{serverless-short}} project. To do this, go to the **Rules** page (find the **Rules** management page using the navigation menu or the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md)), click **Settings**, then go to the **Alert flapping detection** settings.

{applies_to}`stack: ga 9.0-9.2` You can only modify global flapping settings for your entire {{kib}} space or {{serverless-short}} project.

## {{cps-cap}} scope for rules [observability-cps-scope-for-rules]

```{applies_to}
serverless:
  observability: ga
stack: unavailable
```

:::{include} /solutions/_snippets/cps-sec-obs-rules.md
:::