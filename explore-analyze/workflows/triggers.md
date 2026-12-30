---
applies_to:
  stack: preview 9.3, ga 9.4+
  serverless: ga
description: Learn about workflow triggers and how to create and configure them.
products:
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
---

# Triggers

Triggers determine when your workflows start executing. Every workflow must have at least one trigger defined.

A trigger is an event or condition that initiates a workflow. Without a trigger, a workflow remains dormant. Triggers connect workflows to real-world signals, schedules, or user actions.

Triggers also provide initial context to the workflow. For example, a workflow triggered by an alert carries the alert's metadata, entities, and source events. This context shapes how the workflow executes.

To understand whose privileges authorize a triggered run, refer to [Workflow authorization](/explore-analyze/workflows/authorization.md).

## Trigger types

The following types of triggers are available:
* [Manual triggers](#manual-triggers)
* [Scheduled triggers](#scheduled-triggers)
* [Alert triggers](#alert-triggers)
* [Event-driven triggers](#event-driven-triggers)
* {applies_to}`stack: preview 9.7+` [Form triggers](#form-triggers)

### Manual triggers

Manual triggers run workflows on-demand through the UI or API. They require explicit user action to start the workflow.

Use manual triggers for:

* Testing and development
* One-off data processing tasks
* Administrative actions
* Workflows that require a human decision to start

Manual trigger example:

```yaml
triggers:
  - type: manual
```

Refer to [](/explore-analyze/workflows/triggers/manual-triggers.md) for more information.

### Scheduled triggers

Scheduled triggers run workflows automatically at specific times or intervals. You can configure schedules using:

* Intervals: Run every _x_ minutes, hours, or days
* RRule expressions: Run at specific times (for example, daily at 2 AM)

Use scheduled triggers for:

* Daily reports
* Regular data cleanup
* Periodic health checks
* Scheduled data synchronization

Scheduled trigger example:

```yaml
triggers:
  - type: scheduled
    with:
      every: 5m
```

Refer to [](/explore-analyze/workflows/triggers/scheduled-triggers.md) for more information.

### Alert triggers

Alert triggers run workflows automatically when a detection or alerting rule generates an alert. The workflow receives the full alert context, including all fields and values.

Use alert triggers for:

* Alert enrichment and triage
* Automated incident response
* Case creation and assignment
* Notification routing based on alert severity

Alert trigger example:

```yaml
triggers:
  - type: alert
```

Refer to [](/explore-analyze/workflows/triggers/alert-triggers.md) for more information.

### Event-driven triggers

```{applies_to}
stack: ga 9.5+, preview =9.4
serverless: ga
```

Event-driven triggers run workflows automatically when something changes in {{kib}}, such as a workflow run failing or a case status changing. For example:

```yaml
triggers:
  - type: workflows.failed
```

Refer to [](/explore-analyze/workflows/triggers/event-driven-triggers.md) for more information.

To only run a workflow for some events, refer to [Filter which events trigger a workflow](/explore-analyze/workflows/authoring-techniques/add-conditions-to-workflows.md#workflows-conditions-trigger-events).

#### Common uses for event-driven triggers [event-driven-trigger-uses]

Use the trigger that matches the activity you want to automate:

* **Handle workflow failures centrally**: Use the [workflow failure trigger](/explore-analyze/workflows/triggers/event-driven-triggers.md#workflow-failure-trigger) to build one error handler that pages on-call, opens a case, or logs the failure when a production workflow fails.
* {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+, preview =9.5` **Keep up with case activity**: Use a [cases trigger](/explore-analyze/workflows/triggers/event-driven-triggers.md#cases-triggers) to act when someone creates or updates a case, such as notifying the assignee when someone adds a comment.
* {applies_to}`security: preview` {applies_to}`stack: preview 9.5+` **React to entity risk**: Use an [entity store trigger](/explore-analyze/workflows/triggers/event-driven-triggers.md#entity-store-triggers-event-driven) to act when an entity's risk score crosses a threshold or its asset criticality changes.
* {applies_to}`security: preview` {applies_to}`stack: preview 9.6+` **Respond to triage in {{elastic-sec}}**: Use an [{{elastic-sec}} trigger](/explore-analyze/workflows/triggers/event-driven-triggers.md#security-triggers-event-driven) to act on triage changes, such as creating a case when someone acknowledges an attack.
* {applies_to}`observability: preview` {applies_to}`stack: preview 9.6+` **Follow up on alert triage in {{alerting-v2-system}}**: Use an [alert lifecycle trigger](/explore-analyze/workflows/triggers/event-driven-triggers.md#alert-episode-lifecycle-triggers-event-driven) for a one-time action after someone triages an alert, such as opening a ticket when someone assigns it or posting a message when someone resolves it.
* {applies_to}`observability: preview` {applies_to}`stack: preview 9.6+` **Track rule changes in {{alerting-v2-system-short}}**: Use a [rule lifecycle trigger](/explore-analyze/workflows/triggers/event-driven-triggers.md#alerting-rule-lifecycle-triggers-event-driven) to audit rule management actions, sync your rule inventory with an external system, or notify a channel when someone changes a rule.
* {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` **React to {{agent-builder}} conversation changes**: Use an [{{agent-builder}} trigger](/explore-analyze/workflows/triggers/event-driven-triggers.md#agent-builder-triggers) to act when a conversation changes, such as sharing a dashboard with your team when an agent attaches it to a conversation.

### Form triggers

```{applies_to}
stack: preview 9.7+
serverless: unavailable
```

Form triggers run workflows when someone submits a hosted web form. {{kib}} builds the form from the trigger's fields and serves it at a secret link. Visitors don't need a {{kib}} login, and each submission runs the workflow as its service account. For example:

```yaml
triggers:
  - type: form
    title: Report a suspicious email
    inputs:
      properties:
        subject:
          type: string
      required:
        - subject
```

Refer to [](/explore-analyze/workflows/triggers/form-triggers.md) for more information.

## Trigger context

Each trigger type provides different data to the workflow context. Most triggers use the `event` field:

* **Manual**: User information and any parameters passed.
* **Scheduled**: Execution time and schedule information.
* **Alert**: Complete alert data including fields, severity, and rule information.
* **Event-driven**:
  * `workflows.failed` provides metadata about the failed workflow, its execution, and the step that failed.
  * Cases triggers provide `event.caseId`, `event.owner`, and fields for the specific change, such as `status` and `previousStatus` for status changes or `changedFields` for extended field changes.
  * {applies_to}`security: preview` {applies_to}`stack: preview 9.5+` Entity store triggers provide `event.entityId`, `event.entityType`, and event-specific fields (asset criticality changes carry `criticalityLevel`; risk score changes carry `score`, `previousScore`, `delta`, and `direction`).
  * {applies_to}`security: preview` {applies_to}`stack: preview 9.6+` {{elastic-sec}} alert and attack triggers provide `event.alertIds` or `event.attackIds`, `event.truncated`, and event-specific fields (status changes carry `status` and `previousStatuses`; tag changes carry `tagsAdded` and `tagsRemoved`; assignee changes carry `assigneesAdded` and `assigneesRemoved`). {{elastic-sec}} note triggers provide `event.noteId`, `event.documentId`, and `event.createdBy` or `event.updatedBy`.
  * {applies_to}`observability: preview` {applies_to}`stack: preview 9.6+` Alert lifecycle triggers in {{alerting-v2-system-short}} provide `event.alertId`, `event.ruleId`, and `event.spaceId`.
  * {applies_to}`observability: preview` {applies_to}`stack: preview 9.6+` Rule lifecycle triggers in {{alerting-v2-system-short}} provide `event.rule.ruleId`, `event.rule.spaceId`, and `event.rule.tags`.
  * {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` {{agent-builder}} triggers provide `event.conversationId` and event-specific fields. Attachment triggers also provide `event.attachmentId`, `event.attachmentType`, and `event.source`.

  Refer to [Event-driven triggers](/explore-analyze/workflows/triggers/event-driven-triggers.md) for the full payload shapes.
* {applies_to}`stack: preview 9.7+` **Form**: The submitted values, in `form.inputs`. Refer to [Read the submitted values](/explore-analyze/workflows/triggers/form-triggers.md#workflows-form-triggers-read-values).

Access trigger data in your workflow using template variables:

```yaml
steps:
  - name: logTriggerInfo
    type: console
    with:
      message: "Workflow started at {{ execution.startedAt }}"
      details: "Event data: {{ event | json:2 }}"
```
