---
navigation_title: Create an action policy
applies_to:
  stack: ga 9.6+
  serverless:
    observability: ga
products:
  - id: kibana
description: "Create action policies to route alerts to workflows. Scope policies with routing tags or a KQL expression, set batching and frequency, and link rules to policies with matching routing tags."
---

# Create an action policy [create-action-policy]

In {{alerting-v2-system}}, an action policy connects alerts to the [workflows](../../../workflows.md) that respond to them. To create one, you set which alerts the policy applies to, how those alerts batch into notifications, how often a workflow can run, and which workflows to invoke.

To start, go to **Alerting** → **Action Policies** in the {{observability}} navigation menu, or find **Action Policies** using the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).

:::{note}
To use workflows, your role must have the appropriate privileges and your subscription must include workflows. Refer to the subscription page for [{{ecloud}}]({{subscriptions}}/cloud) and [{{stack}}/self-managed]({{subscriptions}}) for a breakdown of available features by tier.
:::

## Specify the action policy scope [matcher]

The policy's scope decides which alerts it applies to, and [frequency](#reduce-noise-grouping) decides how often the policy invokes a workflow for an alert in scope. Leave the scope empty and the policy applies to every alert in the space that [passes the eligibility check](about-action-policies.md#action-policy-gates). Rule events that aren't part of an alert (`type: signal`) stay in `.rule-events`, so the action policy scope doesn't include them.

To narrow the scope of an action policy, use a [KQL expression](#filter-with-kql-expression).

You can also use [routing tags](#routing-tags), on their own or with an expression. If you use both, the alert's rule has to have at least one of the routing tags and the alert has to match the expression.

### Apply the policy to alerts from specific rules [routing-tags]

To apply an action policy to a rule's alerts, give the policy and the rule the same routing tag. The policy applies to alerts from every rule that has at least one of its routing tags. If you add the tag to another rule later, the policy also applies to that rule's alerts, and you don't need to edit the policy.

In **Routing tags**, select or enter the tags for the policy. The list recommends the routing tags that your rules already use, most-used first. You can also add a tag that no rule has yet. A policy can have up to 50 routing tags, each up to 128 characters. Matching is exact and case-sensitive, so `checkout` doesn't match `Checkout`.

Routing tags are separate from the rule's **Tags** field. Rule tags label and filter rules, and they don't affect which action policies apply. To add routing tags to a rule, refer to [Add routing tags to a rule](#add-routing-tags).

| To apply the policy to | How to configure it |
|---|---|
| All alerts that pass the eligibility check, regardless of rule or severity | Leave **Routing tags** and **Match conditions** empty |
| Alerts at a specific severity level | Enter `severity: "critical"` in **Match conditions** |
| Alerts from a group of rules | Add the same routing tag, for example `checkout`, to the policy and to each rule |
| Alerts from one specific rule | Add a routing tag that no other rule uses, for example `notify-checkout-latency`, to the policy and to the rule |

To narrow the scope further, add a [match conditions expression](#filter-with-kql-expression).

### Filter with a KQL expression [filter-with-kql-expression]

Add a **Match conditions** [KQL](../../../query-filter/languages/kql.md) expression to narrow the policy to the alerts whose fields match it. For example, `severity: "critical"` applies the policy to critical alerts only. For the fields you can use, refer to [Match conditions fields](action-policy-reference.md#action-policy-matcher-fields).

On a new action policy, expand **Advanced matching** to show **Match conditions**. The expression can use only the [match conditions fields](action-policy-reference.md#action-policy-matcher-fields), so it can't select alerts by the rule's ID, name, or tags. To apply the policy to specific rules, use [routing tags](#routing-tags).

## Set batching and frequency [reduce-noise-grouping]

**Notify per** controls how alerts batch before a workflow is invoked. **Frequency** controls how often the action policy can invoke a workflow for each batch.

:::{table}
:widths: 4-4-4

| Notify per | What it does | Available Frequency options |
|---|---|---|
| Alert | One workflow invocation for each alert. | - On status change <br> - On status change + repeat at interval <br> - Every evaluation |
| Group | Bundle alerts that share field values. Specify up to 16 **Group by** fields, such as `data.service.name` or `data.host.name`. Each combination of values forms its own group. | - At most once every… <br> - Every evaluation |
| Digest | One workflow invocation for all matching alerts combined. | - At most once every… (default) <br> - Every evaluation |

:::

**Frequency** limits how often the action policy can invoke a workflow for a given alert or notification group, depending on the **Notify per** setting. The interval resets from the last time a workflow was invoked, so successive notifications stay at least `interval` apart. Set a duration such as `1h` or `30m`.

### Re-notify when severity escalates [re-notify-on-severity]

`On status change` re-notifies only when the alert's status changes, not when its severity changes. Once the action policy has invoked a workflow and the status stays the same, the throttle blocks re-notification, even if severity later escalates from `low` to `critical`.

To get a notification for the escalation, do either of the following:

* Create separate action policies scoped to specific severity levels. For examples, refer to [Manage severity escalation notifications](severity-escalation.md).
* Set a frequency that repeats: **On status change + repeat at interval** when **Notify per** is **Alert**, or **At most once every…** when it's **Group** or **Digest**. The action policy then invokes a workflow again after each interval while the alerts stay active, even if only their severity changed. For examples, refer to [Re-notify for persistently active alerts](re-notification.md).

## Select workflows to invoke [policy-destinations]

An action policy needs at least one destination and can have up to 10, with each workflow attached only once. In **Destination**, attach the [workflows](../../../workflows.md) that run when the action policy notifies. You can attach workflows you built earlier, create an email or Slack workflow without leaving the action policy, or do both. You can add or remove destinations later by editing the action policy.

### Attach an existing workflow [attach-existing-workflow]

In **Workflows**, search for a workflow by name and select it. Select as many as you need. Use an existing workflow for anything beyond a single message, such as opening a ticket, calling a webhook, or running several steps in order.

If the workflow doesn't exist yet, select **Create a workflow** to build it in the **Workflows** app in a new tab, then return to the action policy and select it.

### Create an email or Slack workflow [inline-email-slack-workflow]

If all the action policy needs to do is send an email or post a Slack message, build that workflow in the action policy itself:

1. Select **Create Email workflow** or **Create Slack workflow**.
2. Select a **Connector**, or select **+ Create new connector** to add one. For Slack, also select the **Channel**.
3. In **Parameters**, write the message in YAML. An email takes `to`, `subject`, and `message`. A Slack message takes `text`.

To put alert details in the message, reference the dispatcher payload with `{{inputs.payload.<field>}}`, for example `{{inputs.payload.policyId}}`, `{{inputs.payload.groupKey}}`, or `{{inputs.payload.alerts}}`.

{{kib}} creates a single-step workflow for each one when you save the action policy and attaches it as a destination. These are ordinary workflows, so you can open them in **Workflows** afterwards to edit them or attach them to another action policy. If the action policy fails to save, {{kib}} deletes the workflows it created for it.

### Use alert details in a workflow [workflow-payload]

When an action policy invokes a workflow, the workflow gets the alerts and the policy details in `inputs.payload`. For example, `{{ inputs.payload.alerts }}` lists the alerts in the notification, and `{{ inputs.payload.policyId }}` identifies the policy. For every field, refer to [Workflow payload fields](action-policy-reference.md#action-policy-payload-fields).

The payload arrives even if the workflow doesn't declare it. To have {{kib}} check your `inputs.payload.*` references when you save the workflow, instead of failing when it runs, declare the `payload` input with the `alertingV2NotificationGroup` definition:

```yaml
name: Log alerts from an action policy
enabled: true
triggers:
  - type: manual
    inputs:
      properties:
        payload:
          $ref: '#/kibana/definitions/alertingV2NotificationGroup'
steps:
  - name: log_alerts
    type: console
    with:
      message: "{{ inputs.payload.alerts | size }} alerts from policy {{ inputs.payload.policyId }}"
```

The action policy passes only `payload`. Any other input that the workflow declares arrives empty, even if it's required.

The same notification can reach a workflow more than once. If a step opens a ticket or a case, make sure that a repeated notification doesn't open a second one.

### Test a workflow with sample alerts [send-test-notification]

```{applies_to}
serverless:
  observability: ga
stack: ga 9.7+
```

To check what a workflow does with an action policy's payload before real alerts arrive, send a test notification. In the action policy list, open the policy's actions menu and select **Send test notification**. You can also find it in the **Take action** menu of the policy's details. On {{stack}}, the option is available only with an Enterprise license.

The test opens with the payload that the policy would send, built from sample alerts. To test other values, edit the payload before you send it. In the sample alerts, `data` holds values only for the fields that the policy groups by. If a step reads another `data` field, add that value to the payload before you send the test.

In **Send to**, every workflow of the policy that you can run is selected. Clear the ones you don't want to run.

The test runs the workflows for real, so their steps reach real channels, such as an email inbox or a Slack channel. The sample alerts have IDs that start with `test-`, and their `alert_url` points to an alert that doesn't exist. To skip a step during a test, check [`execution.isTestRun`](/explore-analyze/workflows/reference/context-variables.md#workflows-ctx-execution) in the workflow.

## Link a rule to action policies [policies-that-match-a-rule]

To send a rule's alerts through an action policy that uses routing tags, add one of the policy's tags to the rule. To confirm which policies apply to a rule, check the rule's applied policies.

### Add routing tags to a rule [add-routing-tags]

To link a rule to an action policy, add one of the policy's routing tags to the rule. Only rules that open alerts can have routing tags. A rule that only writes rule events (`type: signal`) can't, because action policies don't evaluate those events.

1. Create or edit the rule, then go to the **Actions** step.
2. Under **Action policies**, add tags in **Routing tags**. As you enter a tag, each suggestion shows how many action policies use it. A rule can have up to 20 routing tags, each up to 128 characters.
3. Check **Applied policies**. The policy appears with a tag icon ({icon}`tag`), and its tooltip lists the shared tag under **Matching routing tags**.
4. Save the rule. The link takes effect when you save.

To set routing tags in a YAML rule definition, use [`metadata.routing_tags`](../rules/yaml-rule-schema-reference.md#metadata-fields).

### Check which policies apply to a rule [check-applied-policies]

When you create or edit a rule that opens alerts, the **Actions** step lists the policies that apply to those alerts under **Action policies**. Select a policy's name to open it for editing in a new tab.

The list also indicates why each policy applies.

To add a policy without leaving the rule, select **Create action policy** in **Applied policies**, then give the new policy one of the rule's routing tags. Each entry in **Applied policies** shows the connector types its workflows use, along with a badge or icon:

* A **Catch-all** badge means the policy has no routing tags and no expression, so it applies to alerts from every rule.
* A tag icon ({icon}`tag`) means the rule and the policy share routing tags. The tooltip lists them under **Matching routing tags**.
* An **Expression** badge means the policy also has a KQL expression. {{kib}} evaluates that expression against alert data when the policy runs, so the list can't confirm it in advance. A policy scoped by an expression alone doesn't appear in the list at all, but it can still apply once the rule opens an alert.

## Related pages

- [Manage action policies](manage-action-policies.md): Enable, disable, snooze, and rotate API keys after setup.
- [Action policy reference](action-policy-reference.md): Look up match condition fields, grouping modes, and frequency options.
- [About action policies](about-action-policies.md): Understand the eligibility, scope, and frequency gates that determine when workflows are invoked.
- [View and manage rules](../rules/view-manage-rules.md#find-filter-rules): See each rule's routing tags on the **Rules** page.
