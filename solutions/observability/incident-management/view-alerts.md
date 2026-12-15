---
navigation_title: View and manage alerts
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/view-observability-alerts.html
  - https://www.elastic.co/guide/en/serverless/current/observability-view-alerts.html
applies_to:
  stack: ga
  serverless:
    observability: ga
products:
  - id: "observability"
  - id: "serverless-observability"
description: Filter, investigate, and manage Elastic Observability alerts from the Alerts page. Acknowledge or snooze active alerts, organize with tags and cases, review related alerts, and clean up alert indices.
---

# View and manage alerts in Elastic {{observability}} [observability-view-alerts]


The **Alerts** page provides a central view of all alerts across your Elastic {{observability}} applications and SLOs. Use it to investigate why an alert fired, review related alerts, manage alert statuses, and take action, from snoozing or acknowledging individual alerts to organizing them with tags and cases.

:::{image} /solutions/images/serverless-observability-alerts-view.png
:alt: Alerts page
:screenshot:
:::

## Required permissions [_required_permissions]

To view {{observability}} alerts and perform per-alert actions such as snooze, unsnooze, and acknowledge, assign the **Observability Alerts** [feature privilege](/solutions/observability/get-started/observability-kibana-privileges.md) (`All` for full access, or `Read` for view and snooze state only). Assign this through {{kib}} roles on the {{stack}}, or through a [custom role](/deploy-manage/users-roles/serverless-custom-roles.md) on serverless. For more information, refer to [Give access to triage alerts without managing rules](/explore-analyze/alerting/alerts/alerting-setup.md#_give_access_to_triage_alerts_without_managing_rules).

## Filter and customize the alerts table [observability-view-alerts-work-with-table]

Use the KQL bar to search for specific alerts using [{{kib}} Query Language](/explore-analyze/query-filter/languages/kql.md), or use the time range picker and status filter buttons below it to narrow alerts by time period or status (active, recovered, or untracked).

Use the toolbar buttons in the upper-left to control which columns appear and how the table is sorted:

* **Columns**: Reorder the columns.
* **x fields sorted**: Sort the table by one or more columns.
* **Fields**: Select the fields to display in the table.

You can also use the toolbar buttons in the upper-right to customize the display options or view the table in full-screen mode.

::::{note}
:applies_to: {"stack": "ga 9.5"}
If a rule generated unexpected alerts or failed to generate alerts when you expected it to, use the rule query inspector to examine the underlying {{es}} query and the data the rule evaluated. For more details, refer to [Troubleshoot rule behavior with the rule query inspector](/explore-analyze/alerting/alerts/troubleshoot-rule-behavior.md).
::::

{applies_to}`observability: ga` If rules fail or time out, your project might be running out of search capacity. Refer to [Understand search capacity and alerting performance](/troubleshoot/observability/search-capacity.md).

## View alert details [observability-view-alerts-view-alert-details]

There are a few ways to inspect the details for a specific alert.

From the Alerts table, you can click on a specific alert to open the alert detail flyout to view a summary of the alert without leaving the page. There you’ll see the current status of the alert, its duration, and when it was last updated. To help you determine what caused the alert, you can view the expected and actual threshold values, and the rule that produced the alert.

:::{image} /solutions/images/serverless-alert-details-flyout.png
:alt: Alerts detail (APM anomaly)
:screenshot:
:::

To further inspect the rule:

* From the alert detail flyout, click **View rule details**.
* From the Alerts table, click the {icon}`boxes_horizontal` icon and select **View rule details**.

To view the alert in the app that triggered it:

* From the alert detail flyout, click **View in app**.
* From the Alerts table, click the {icon}`eye` icon.

### Start an AI investigation [observability-alert-ai-investigation]
```{applies_to}
stack: ga 9.6+
serverless:
  observability: ga
```

Use {{agent-builder}} to investigate an alert and ask follow-up questions about the affected services. Before you start, refer to [Investigate an alert or the service map](/solutions/observability/ai/agent-builder-observability.md#observability-agent-investigation-requirements) for requirements.

1. In the **Alerts** table, click **Alert details** {icon}`maximize` for the alert you want to investigate.
2. In the flyout, click **Alert details** to open the alert's detail page.
3. Click **Add to chat** in the page header.

{{agent-builder}} opens a new conversation with the alert attached and automatically sends `Investigate this alert`. The agent can retrieve the alert's rule, status, reason, and related entities. Refer to [Alert context](/solutions/observability/ai/agent-builder-observability.md#observability-agent-alert-context) for details.

### Alert detail actions [observability-alert-detail-actions]
```{applies_to}
stack: ga 9.6+
serverless:
  observability: ga
```

From the **Actions** menu {icon}`boxes_vertical` in the alert detail page header, you can:

- **Add to case**: Attach the alert to a case for tracking and collaboration.
- **View in Discover**: Explore the data associated with the alert.
- **Inspect**: Examine the rule's query and results. Refer to [Troubleshoot rule behavior with the rule query inspector](/explore-analyze/alerting/alerts/troubleshoot-rule-behavior.md) for details.

Available actions depend on the rule type and your permissions. Case actions require permission to read cases and add comments to them.

### {{product.apm}} alert detail pages [observability-view-alerts-apm-detail]

```{applies_to}
stack: ga 9.5+
serverless:
  observability: ga
```

Alert detail pages for {{product.apm}} rules include additional context to help you diagnose problems quickly:

* **RED metric charts**: Latency, throughput, and failed transaction rate charts are shown on the alert detail page, letting you check the service performance around the time the alert fired.
* **Service map**: When the affected service is included in a service map with {{anomaly-detect}} enabled, the service map is also embedded on the alert detail page so you can see connected services and identify whether the issue is isolated or affecting upstream or downstream dependencies.

For **{{product.apm}} anomaly** alerts specifically, the alert detail page also includes:

* A severity-colored callout with a title in the format **{Severity} {{product.apm}} anomaly detected - {Detector}** (for example, "Warning {{product.apm}} anomaly detected - Latency"). The callout color reflects the anomaly severity: critical anomalies appear in red, major and minor anomalies in yellow, and warning anomalies in blue. For a full description of severity colors, refer to [Anomaly score colors](/solutions/observability/apm/service-map.md#service-maps-legend-anomaly-colors).
* An anomaly badge on the specific RED metric chart where the anomaly was detected. For example, the badge appears on the **Latency** chart for a latency anomaly:

:::{image} /solutions/images/observability-apm-alert-detail-anomaly.png
:alt: APM anomaly alert detail page showing RED metric charts for latency, throughput, and failed transaction rate, with a Major anomaly badge on the Latency chart
:screenshot:
:::

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: { observability: ga }` For **low transaction count** anomaly alerts, **Throughput** is the primary chart and displays the anomaly badge. **Latency** and **Failed transaction rate** are secondary charts.

## Review related alerts [observability-view-alerts-find-related-alerts]
```{applies_to}
stack: ga 9.1+
```

Check related alerts to find other alerts that might be related to the same incident. You can add these alerts to a case and investigate them as a group instead of analyzing them individually.

To find related alerts, go to the **Related alerts** tab from an alert's details page. Within the table, alerts are ordered from most to least relevant. To only view alerts that were created around the same time as the current alert (+/- 30 minutes), apply the **Triggered around the same time** filter.

Alerts are ranked by how closely they match the current alert based on timing, tags, group values, and other shared attributes.

## Understand alert statuses [observability-view-alerts-understand-statuses]

There are four common alert statuses:

`active`
:   The conditions for the rule are met. If the rule has [actions](../../../explore-analyze/alerting/alerts/create-manage-rules.md#defining-rules-actions-details), {{kib}} generates notifications based on the actions' notification settings. 

`flapping`

:   The alert switched repeatedly between active and recovered states. If actions are configured to run when its status changes, they don't run. Refer to [Configure alert flapping](/explore-analyze/alerting/alerts/create-manage-rules.md#defining-rules-flapping-details) to learn more about configuring alert flapping for rules.

`recovered`
:   The conditions for the rule are no longer met. If the rule has [recovery actions](../../../explore-analyze/alerting/alerts/create-manage-rules.md#defining-rules-actions-details), {{kib}} generates notifications based on the actions' notification settings. Recovery actions only run if the rule's conditions aren't met during the current rule execution, but were in the previous one. 


    An active alert changes to recovered if the conditions for the rule that generated it are no longer met. 

    A flapping alert changes to recovered when the rule's conditions are unmet for a specific number of consecutive runs. This number is determined by the **Alert status change threshold** setting, which you can configure under the **Alert flapping detection** settings.
    
    For example, if the threshold requires an alert to change status at least 6 times in the last 10 runs to be considered flapping, then to recover, the rule's conditions must remain unmet for 6 consecutive runs. If the rule's conditions are met at any point during this recovery period, the count of consecutive unmet runs will reset, requiring the alert to remain unmet for an additional 6 consecutive runs to finally be reported as recovered.

    Once a flapping alert is recovered, it cannot be changed to flapping again. Only new alerts with repeated status changes are candidates for the flapping status. 

`untracked`
:   The rule is disabled, or you’ve marked the alert as untracked. To mark the alert as untracked, go to the Alerts table, click the action menu ({icon}`boxes_vertical`) to expand the **More actions** menu, and click **Mark as untracked**. When an alert is marked as untracked, actions are no longer generated and the alert's status can no longer be changed. You can choose to move active alerts to this state when you disable or delete rules.

## Acknowledge alerts [observability-view-alerts-acknowledge-alerts]

```{applies_to}
stack: ga 9.4+
```

Acknowledge an alert to explicitly indicate that someone is investigating it. Acknowledged alerts have their `kibana.alert.workflow_status` set to `acknowledged`, which displays a badge in the alert lifecycle status cell.

Acknowledging an alert does not stop future notifications or affect rule recovery. The alert continues to update its status normally.

To acknowledge an alert, go to the Alerts table, click the action menu {icon}`boxes_vertical` for the appropriate alert, then select **Acknowledge**. To revert the acknowledgment, from the action menu, select **Unacknowledge**.

::::{tip}
To filter for acknowledged alerts in the Alerts table, enter `kibana.alert.workflow_status : "acknowledged"` in the KQL bar.
::::

## Snooze alerts [observability-view-alerts-snooze-alerts]

```{applies_to}
stack: ga 9.5+
serverless:
  observability: ga
```

Snooze an active alert to stop that alert's actions, like email or Slack notifications, from running. Actions resume when you unsnooze it, the snooze expires, or an unsnooze condition is met. For snooze options, unsnooze conditions, and how to snooze or unsnooze an alert, refer to [Snooze alerts](/explore-analyze/alerting/alerts/view-alerts.md#snooze-alerts).

To affect the behavior of the rule rather than individual alerts, refer to [Snooze and disable rules](create-manage-rules.md#observability-create-manage-rules-snooze-and-disable-rules) instead.

::::{note}
:applies_to: {"stack": "ga 9.5+", "serverless": { "observability": "ga" }}

**Snooze** replaces the **Mute** action in {{stack}} 9.5+ and {{serverless-short}}. If you previously muted an alert, either in an earlier {{stack}} version or before {{serverless-short}} added per-alert snooze, it now appears as snoozed indefinitely in the UI. Select **Unsnooze** to resume alert actions.
::::

## Mute alerts [observability-view-alerts-mute-alerts]

```{applies_to}
stack: ga 9.0-9.4
serverless: unavailable
```

If an alert is active or flapping, you can mute it to temporarily stop future actions. For mute options and how to mute or unmute an alert, refer to [Mute alerts](/explore-analyze/alerting/alerts/view-alerts.md#mute-alerts).

## Apply and filter alert tags [observability-view-alerts-tag-alerts]

```{applies_to}
stack: ga 9.3+
```

Use alert tags to organize related alerts into categories that you can filter and group. For example, use the `Production` alert tag to label a group of alerts as notifications from your production environment. Then, to find alerts with the `Production` tag, enter the `kibana.alert.workflow_tags : "Production"` query into the Alert's table KQL bar.

::::{tip}
To display alert tags in the Alerts table, click **Fields**, then add the `kibana.alert.workflow_tags` field. 
::::

To apply or remove alert tags on individual alerts:

1. Go to the Alerts table, click the **More actions** menu ({icon}`boxes_vertical`) in an alert’s row, then click **Edit tags**. 
2. In the flyout, do one of the following:
   
    * Apply a new tag: Enter a new tag into the search bar, then select the **Add _tag name_ as a tag** or click enter on your keyboard to apply your changes.
    * Remove existing tags: Click the tag that you want to remove. To remove all tags from the alert, click **Select none**.

        ::::{important}
        Removing tags from an alert permanently deletes them. 
        ::::

3. Click **Save selection** to apply your changes to the alert. 

To apply or remove alert tags on multiple alerts, select the alerts you want to change, then click **Selected *x* alerts** at the upper-left above the table. Click **Edit alert tags**, select or unselect tags, then click **Save selection**.

To add one or more alerts to a case for tracking and collaboration, refer to [Attach objects to cases](/explore-analyze/cases/attach-objects-to-cases.md#add-case-alerts).

## Clean up alerts [clean-up-alerts-obs]

```{applies_to}
stack: ga 9.4+, preview 9.1-9.3
```

Manage the size of alert indices in your space by clearing out alerts that are older or infrequently accessed. You can do this by [running an alert cleanup task](../../../explore-analyze/alerting/alerts/view-alerts.md#clean-up-alerts), which deletes alerts according to the criteria that you define.