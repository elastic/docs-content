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

Event-driven triggers run workflows when a platform event occurs:

* {applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+, preview =9.4` **`workflows.failed`** fires when another workflow's execution fails.
* {applies_to}`serverless: preview` {applies_to}`stack: preview 9.5+` **Cases triggers** fire when cases change. The family includes `cases.caseCreated`, `cases.caseUpdated`, `cases.caseStatusUpdated`, `cases.attachmentsAdded`, and `cases.commentsAdded`.
* {applies_to}`serverless: preview` {applies_to}`stack: preview 9.5+` **Entity store triggers** fire when an entity's asset criticality or risk score changes in the entity store. The family includes `entityStore.entityAssetCriticalityUpdated` and `entityStore.entityRiskScoreChanged`.
* {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` **Security triggers** fire when {{elastic-sec}} detection alerts, attack discoveries, or document notes change. The family includes `security.alertStatusChanged`, `security.alertTagsChanged`, `security.alertAssigneesChanged`, `security.attackStatusChanged`, `security.attackTagsChanged`, `security.attackAssigneesChanged`, `security.noteCreated`, and `security.noteUpdated`.
* {applies_to}`observability: preview` {applies_to}`stack: preview 9.6+` **Alert lifecycle triggers in {{alerting-v2-system}}** fire when a user takes a triage action on an alert, such as resolving, assigning, acknowledging, or snoozing it.
* {applies_to}`observability: preview` {applies_to}`stack: preview 9.6+` **Rule lifecycle triggers in {{alerting-v2-system-short}}** fire when someone creates, updates, deletes, enables, or disables a rule. The family includes `alerting.ruleCreated`, `alerting.ruleUpdated`, `alerting.ruleDeleted`, `alerting.ruleEnabled`, and `alerting.ruleDisabled`.
* {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` **{{agent-builder}} triggers** fire when a conversation attachment is added, updated, or deleted, or when conversation metadata changes. `ai.conversation.updated` also fires for other conversation changes, but only for conversation templates that have it turned on. The family includes `ai.attachmentAdded`, `ai.attachmentUpdated`, `ai.attachmentDeleted`, `ai.conversation.metadataUpdated`, and `ai.conversation.updated`.
Event-driven trigger example:

```yaml
triggers:
  - type: workflows.failed
```

Refer to [](/explore-analyze/workflows/triggers/event-driven-triggers.md) for more information.

#### Common uses for event-driven triggers [event-driven-trigger-uses]

Each trigger family suits a different kind of automation:

* **Handle workflow failures centrally**: Use `workflows.failed` to build one error handler that pages on-call, opens a case, or logs the failure when a production workflow fails.
* {applies_to}`serverless: preview` {applies_to}`stack: preview 9.5+` **Keep up with case activity**: Use a cases trigger to act as soon as someone opens a case, changes its status, or adds an attachment or comment.
* {applies_to}`serverless: preview` {applies_to}`stack: preview 9.5+` **React to entity risk**: Use an entity store trigger to act when an entity's risk score crosses a threshold or its asset criticality changes.
* {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` **Respond to triage in {{elastic-sec}}**: Use a security trigger to act when someone changes the status, tags, or assignees of detection alerts or attack discoveries, or adds or updates a note on a document.
* {applies_to}`observability: preview` {applies_to}`stack: preview 9.6+` **Follow up on alert triage in {{alerting-v2-system}}**: Use an alert lifecycle trigger for a one-time action after someone triages an alert, such as opening a ticket when someone assigns it or posting a message when someone resolves it.
* {applies_to}`observability: preview` {applies_to}`stack: preview 9.6+` **Track rule changes in {{alerting-v2-system-short}}**: Use a rule lifecycle trigger to audit rule management actions, sync your rule inventory with an external system, or notify a channel when someone changes a rule.
* {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` **React to {{agent-builder}} conversation changes**: Use a trigger to respond to attachment changes, metadata updates, and, for supported conversation templates, new messages and other conversation changes.

## Trigger context

Each trigger type provides different data to the workflow context through the `event` field:

* **Manual**: User information and any parameters passed.
* **Scheduled**: Execution time and schedule information.
* **Alert**: Complete alert data including fields, severity, and rule information.
* **Event-driven**:
  * `workflows.failed` provides metadata about the failed workflow, its execution, and the step that failed.
  * Cases triggers provide `event.caseId`, `event.owner`, and event-specific fields (status changes carry `previousStatus` and `status`; attachment events carry IDs and type; comment events carry IDs).
  * {applies_to}`serverless: preview` {applies_to}`stack: preview 9.5+` Entity store triggers provide `event.entityId`, `event.entityType`, and event-specific fields (asset criticality changes carry `criticalityLevel`; risk score changes carry `score`, `previousScore`, `delta`, and `direction`).
  * {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` Security triggers provide `event.alertIds` or `event.attackIds` alongside `event.truncated`, and event-specific fields (status changes carry `status` and `previousStatuses`; tag and assignee changes carry the added and removed values). The note triggers provide `event.noteId`, `event.documentId`, and the acting user.
  * {applies_to}`observability: preview` {applies_to}`stack: preview 9.6+` Alert lifecycle triggers in {{alerting-v2-system-short}} provide `event.alertId`, `event.ruleId`, and `event.spaceId`.
  * {applies_to}`observability: preview` {applies_to}`stack: preview 9.6+` Rule lifecycle triggers in {{alerting-v2-system-short}} provide `event.rule.ruleId`, `event.rule.spaceId`, and `event.rule.tags`.
  * {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` {{agent-builder}} triggers provide `event.conversationId` and event-specific fields. Attachment triggers also provide `event.attachmentId`, `event.attachmentType`, and `event.source`.

  Refer to [Event-driven triggers](/explore-analyze/workflows/triggers/event-driven-triggers.md) for the full payload shapes.

Access trigger data in your workflow using template variables:

```yaml
steps:
  - name: logTriggerInfo
    type: console
    with:
      message: "Workflow started at {{ execution.startedAt }}"
      details: "Event data: {{ event | json:2 }}"
```
