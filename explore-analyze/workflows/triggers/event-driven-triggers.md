---
navigation_title: Event-driven triggers
applies_to:
  stack: ga 9.5+, preview =9.4
  serverless: ga
description: Run a workflow automatically when something changes in Kibana, such as a failed workflow run, a case status change, an alert assignment, a rule execution outcome, or an Agent Builder conversation change.
products:
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
---

# Event-driven triggers [workflows-event-driven-triggers]

Event-driven triggers run a workflow automatically each time a specific change happens in {{kib}}, such as a workflow run failing, a case status changing, or someone assigning an alert. Use them instead of scheduling a workflow to check for changes. You can add a condition so the workflow runs only for the events you care about.

Find the trigger for the activity you want to respond to:

- [Workflow failure trigger](#workflow-failure-trigger)
- [Cases triggers](#cases-triggers)
- [Entity store triggers](#entity-store-triggers-event-driven)
- [{{elastic-sec}} triggers](#security-triggers-event-driven)
- [Alert lifecycle triggers in {{alerting-v2-system-short}}](#alert-episode-lifecycle-triggers-event-driven)
- [Rule lifecycle triggers in {{alerting-v2-system-short}}](#alerting-rule-lifecycle-triggers-event-driven)
- [Rule execution triggers in {{alerting-v2-system-short}}](#alerting-rule-execution-triggers-event-driven)
- [{{agent-builder}} triggers](#agent-builder-triggers)

To only run a workflow for some events, refer to [Filter which events trigger a workflow](/explore-analyze/workflows/authoring-techniques/add-conditions-to-workflows.md#workflows-conditions-trigger-events).

## Authorization

The privileges used for each event-driven run depend on whether the workflow has an assigned service account:

* **No service account assigned (default):** The run uses the privileges of the user whose action produced the event. For `workflows.failed`, it uses the same privileges as the failed workflow.
* {applies_to}`stack: ga 9.6+` **Service account assigned:** The run uses the privileges of that account.

For details, refer to [](/explore-analyze/workflows/authorization.md).

## Workflow failure trigger [workflow-failure-trigger]

```{applies_to}
serverless: ga
stack: ga 9.5+, preview =9.4
```

The workflow failure trigger runs a workflow when any workflow run fails, so you can handle failures from all your workflows in one place.

### `workflows.failed`

Fires when a workflow execution ends in the `failed` state. Use it to build handler workflows that react to failures in your production workflows, for example by paging on-call, opening a case, or logging to a dedicated index.

#### Schema

:::{include} ../_snippets/schema-location-legend.md
:::

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `workflows.failed`, the workflow runs when a workflow execution fails. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.workflow.isErrorHandler : false`. The query can use any field in the event payload. |

```yaml
triggers:
  - type: workflows.failed
```

#### Filter the events that fire the trigger

To run the handler only for some failures, add a KQL query to `on.condition`. The query can use any field in the event payload.

Fire only on failures from a specific workflow:

```yaml
triggers:
  - type: workflows.failed
    on:
      condition: "event.workflow.name : 'ops--rollback-deployment'"
```

Ignore failures that came from another error handler:

```yaml
triggers:
  - type: workflows.failed
    on:
      condition: "event.workflow.isErrorHandler : false"
```

Combine conditions with KQL's `and` to filter on multiple fields:

```yaml
triggers:
  - type: workflows.failed
    on:
      condition: "event.workflow.isErrorHandler : false and event.workflow.spaceId : 'production'"
```

#### Event payload

When a failed workflow triggers your handler, the handler runs with an `event` context that describes the failure. The payload has three groups, `workflow`, `execution`, and `error`, plus the top-level `timestamp` and `spaceId`.

| Field | Contains |
|---|---|
| `event.spaceId` | The {{kib}} space where the failure occurred. |
| `event.timestamp` | ISO timestamp of when the event fired. |
| `event.workflow.id` | The failed workflow's ID. |
| `event.workflow.name` | The failed workflow's name. |
| `event.workflow.spaceId` | The {{kib}} space where the failed workflow ran. |
| `event.workflow.isErrorHandler` | `true` if the failed workflow was itself an error handler. Use this to prevent cascading handler loops. |
| `event.execution.id` | The failed execution's ID. |
| `event.execution.startedAt` | ISO timestamp of when the execution started. |
| `event.execution.failedAt` | ISO timestamp of when the execution failed. |
| `event.error.message` | The error message. |
| `event.error.stepId` | Identifier of the step where the failure occurred, when available. |
| `event.error.stepName` | Name of the step where the failure occurred, when available. |
| `event.error.stepExecutionId` | ID of the step execution where the failure occurred, when available. |

Reference these fields with Liquid templating inside the handler:

```yaml
- name: log_failure
  type: console
  with:
    message: |
      Workflow {{ event.workflow.name }} (id: {{ event.workflow.id }}) failed
      at step {{ event.error.stepName }}: {{ event.error.message }}
```

#### Example: Page on-call when a critical workflow fails

```yaml
name: handle-critical-workflow-failures
description: Page on-call and open a case whenever a critical workflow fails.
enabled: true

triggers:
  - type: workflows.failed

steps:
  - name: skip_if_handler
    type: if
    condition: "event.workflow.isErrorHandler : true"
    steps:
      - name: no_op
        type: console
        with:
          message: "Skipping: the failure came from another error handler."

  - name: page_oncall
    if: "not event.workflow.isErrorHandler"
    type: pagerduty
    connector-id: "platform-pagerduty"
    with:
      eventAction: "trigger"
      dedupKey: "{{ event.workflow.id }}-{{ event.execution.id }}"
      summary: "Workflow {{ event.workflow.name }} failed"
      severity: "critical"
      customDetails:
        failed_step: "{{ event.error.stepName }}"
        error: "{{ event.error.message }}"
        workflow_id: "{{ event.workflow.id }}"
        execution_id: "{{ event.execution.id }}"

  - name: open_case
    if: "not event.workflow.isErrorHandler"
    type: cases.createCase
    with:
      title: "[Auto] Workflow failure: {{ event.workflow.name }}"
      description: |
        Step `{{ event.error.stepName }}` failed.

        Error: `{{ event.error.message }}`
      severity: "high"
      tags: ["workflow-failure", "auto-triage"]
```

## Cases triggers

```{applies_to}
serverless: ga
stack: ga 9.6+, preview =9.5
```

Cases triggers run a workflow when someone creates or updates a case. For example, you can post a message to your team's channel when someone closes a case.

Every cases trigger event includes:

- `event.caseId`: The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers), not the numeric ID that appears after the case name. Use it to identify the case in case steps and the cases API.
- `event.owner`: The solution that owns the case. It can be `securitySolution` for {{elastic-sec}} cases, `observability` for {{observability}} cases, or `cases` for Stack cases.

To filter by solution, use `event.owner` in `on.condition`. The following `cases.caseCreated` trigger fires only for {{elastic-sec}} cases:

```yaml
triggers:
  - type: cases.caseCreated
    on:
      condition: 'event.owner: "securitySolution"'
```

Individual trigger sections below document any additional payload fields specific to that event.

### `cases.caseCreated` [cases-casecreated-trigger]

Fires when a case is created.

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `cases.caseCreated`, the workflow runs when someone creates a case. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.owner: "securitySolution"`. The query can use any field in the event payload. |

#### Event payload

| Field | Contains |
|---|---|
| `event.caseId` | The new case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `event.owner` | The case owner (`securitySolution`, `observability`, or `cases`). |

#### Example

Fire only for {{elastic-sec}} cases:

```yaml
triggers:
  - type: cases.caseCreated
    on:
      condition: 'event.owner: "securitySolution"'
```

### `cases.caseUpdated` [cases-caseupdated-trigger]

Fires when a case is updated. The `event.updatedFields` array lists which fields changed.

This trigger also fires when a case's status changes; the dedicated [`cases.caseStatusUpdated`](#cases-casestatusupdated-trigger) trigger fires alongside it and carries the previous status for easier filtering. For bulk updates, `cases.caseUpdated` fires once per case.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` To react to changes in a case's extended fields, use [`cases.extendedFieldsUpdated`](#cases-extendedfieldsupdated-trigger). Some extended field changes appear in `event.updatedFields` only as `customFields`.

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `cases.caseUpdated`, the workflow runs when someone updates a case. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.owner: "securitySolution"`. The query can use any field in the event payload. |

#### Event payload

| Field | Contains |
|---|---|
| `event.caseId` | The updated case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers).  |
| `event.owner` | The case owner (`securitySolution`, `observability`, or `cases`). |
| `event.updatedFields` | Array of field names that changed in this update. |

#### Example

Fire when a {{elastic-sec}} case's title changes:

```yaml
triggers:
  - type: cases.caseUpdated
    on:
      condition: 'event.owner: "securitySolution" and event.updatedFields: "title"'
```

### `cases.caseStatusUpdated` [cases-casestatusupdated-trigger]

Fires when a case's status changes.

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `cases.caseStatusUpdated`, the workflow runs when a case's status changes. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.owner: "securitySolution"`. The query can use any field in the event payload. |

#### Event payload

| Field | Contains |
|---|---|
| `event.caseId` |  The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `event.owner` | The case owner (`securitySolution`, `observability`, or `cases`). |
| `event.previousStatus` | The previous status (`open`, `in-progress`, or `closed`). |
| `event.status` | The current status (`open`, `in-progress`, or `closed`). |

#### Example

Fire when a {{elastic-sec}} case is closed:

```yaml
triggers:
  - type: cases.caseStatusUpdated
    on:
      condition: 'event.owner: "securitySolution" and event.status: "closed"'
```

### `cases.attachmentsAdded` [cases-attachmentsadded-trigger]

Fires when someone adds attachments to a case. If one operation adds more than one attachment type, for example three alerts and two comments, the trigger fires once for each type.

Adding a comment fires both this trigger (with `event.attachmentType: "comment"`) and the dedicated [`cases.commentsAdded`](#cases-commentsadded-trigger) trigger. Both exist because users don't always think of comments as attachments.

{applies_to}`serverless: { security: ga }` {applies_to}`stack: ga 9.6+` Adding alerts or events to a case that [extracts observables automatically](/explore-analyze/cases/attach-objects-to-cases.md#cases-auto-extract-observables) also fires [`cases.observablesAdded`](#cases-observablesadded-trigger).

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `cases.attachmentsAdded`, the workflow runs when someone adds attachments to a case. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.owner: "securitySolution"`. The query can use any field in the event payload. |

#### Event payload

| Field | Contains |
|---|---|
| `event.caseId` | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `event.owner` | The case owner (`securitySolution`, `observability`, or `cases`). |
| `event.ids` | {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` The `id` of each added attachment. Every attachment in the event has the type in `event.attachmentType`. To read one, pass its ID as `commentId` to the [get case comment or alert API]({{kib-apis}}operation/operation-getcasecommentdefaultspace). These IDs identify the attachments themselves, not the alerts or events they reference. |
| `event.attachmentIds` | {applies_to}`serverless: deprecated` {applies_to}`stack: deprecated 9.6+` Use `event.ids`, which has the same values. The event includes both fields. |
| `event.attachmentType` | The type of attachments added, for example `"comment"`, `"security.alert"`, `"observability.alert"`, `"stack.alert"`, or `"security.event"`. For alerts and events added through the [add case comment or alert API]({{kib-apis}}operation/operation-addcasecommentdefaultspace), the value is `"alert"` or `"event"`. |

#### Examples

Fire only for {{elastic-sec}} cases:

```yaml
triggers:
  - type: cases.attachmentsAdded
    on:
      condition: 'event.owner: "securitySolution"'
```

Fire only when a comment-type attachment is added:

```yaml
triggers:
  - type: cases.attachmentsAdded
    on:
      condition: 'event.attachmentType: "comment"'
```

### `cases.commentsAdded` [cases-commentsadded-trigger]

Fires when comments are added to a case.

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `cases.commentsAdded`, the workflow runs when someone adds comments to a case. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.owner: "securitySolution"`. The query can use any field in the event payload. |

#### Event payload

| Field | Contains |
|---|---|
| `event.caseId` |  The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `event.owner` | The case owner (`securitySolution`, `observability`, or `cases`). |
| `event.commentIds` | Array of comment IDs added in this operation. |

#### Example

Fire only for {{elastic-sec}} cases:

```yaml
triggers:
  - type: cases.commentsAdded
    on:
      condition: 'event.owner: "securitySolution"'
```

### `cases.attachmentsDeleted` [cases-attachmentsdeleted-trigger]

```{applies_to}
serverless: ga
stack: ga 9.6+
```

Fires after someone deletes attachments from a case, whether one at a time, all at once, or several files in one operation.

Deleting the case itself doesn't fire this trigger. If one operation deletes attachments of more than one type, the trigger fires once for each type.

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `cases.attachmentsDeleted`, the workflow runs when someone deletes attachments from a case. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.owner: "securitySolution"`. The query can use any field in the event payload. |

#### Event payload

The attachments are already deleted when the workflow runs, so a [`cases.getAllAttachments`](/explore-analyze/workflows/steps/cases.md#cases-getallattachments) step doesn't return them. To identify them, use the IDs in the event.

| Field | Contains |
|---|---|
| `event.caseId` |  The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). To read the case, pass it to a [`cases.getCase`](/explore-analyze/workflows/steps/cases.md#cases-getcase) step. |
| `event.owner` | The case owner (`securitySolution`, `observability`, or `cases`). |
| `event.ids` | The `id` of each deleted attachment, which the case comment APIs call `commentId`. Every attachment in the event has the type in `event.attachmentType`. These IDs identify the attachments themselves. For the alerts or events that the attachments referenced, use `event.alertIds` and `event.eventIds`. |
| {applies_to}`serverless: deprecated` {applies_to}`stack: deprecated 9.6+` `event.attachmentIds` | Use `event.ids`, which has the same values. The event includes both fields. |
| `event.attachmentType` | The type of the deleted attachments, for example `"comment"`, `"security.alert"`, `"observability.alert"`, `"stack.alert"`, or `"security.event"`. |
| `event.alertIds` | The `_id` of each alert that the deleted attachments referenced. Present only when the deleted attachments are alerts. |
| `event.alertIndices` | The `_index` of each alert in `event.alertIds`, in the same order. Together, the `_index` and `_id` identify the alert document. Present only when the deleted attachments are alerts. |
| `event.eventIds` | The `_id` of each event that the deleted attachments referenced. Present only when the deleted attachments are events. |
| `event.eventIndices` | The `_index` of each event in `event.eventIds`, in the same order. Together, the `_index` and `_id` identify the event document. Present only when the deleted attachments are events. |
% event.attachmentType: Older attachments might report "alert" or "event".

#### Example

Fire when someone removes alerts of any type from a case. The condition `event.alertIds: *` matches events that have an `event.alertIds` field, which only alert deletions include, so you don't need to list each `event.attachmentType` value:

```yaml
triggers:
  - type: cases.attachmentsDeleted
    on:
      condition: 'event.alertIds: *'
```

To match deleted events instead, use `event.eventIds: *`.

### `cases.extendedFieldsUpdated` [cases-extendedfieldsupdated-trigger]

```{applies_to}
serverless: ga
stack: ga 9.6+
```

Fires after the value of one or more extended fields on a case changes. Extended fields are the fields that [case templates](/explore-analyze/cases/manage-case-templates.md) and the [field library](/explore-analyze/cases/create-case-field-library.md) add to a case. The event names the fields that changed but not their values. To read the values, add a [`cases.getCase`](/explore-analyze/workflows/steps/cases.md#cases-getcase) step.

Changes made by workflows fire this trigger too, but by default they don't re-trigger the workflow that made them. To ignore changes from all workflows, set [`on.workflowEvents`](#event-driven-triggers-workflow-events) to `ignore`.

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `cases.extendedFieldsUpdated`, the workflow runs when the value of an extended field on a case changes. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.owner: "securitySolution"`. The query can use any field in the event payload. |

#### Event payload

| Field | Contains |
|---|---|
| `event.caseId` | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). To read the case, pass it to a [`cases.getCase`](/explore-analyze/workflows/steps/cases.md#cases-getcase) step. |
| `event.owner` | The case owner (`securitySolution`, `observability`, or `cases`). |
| `event.changedFields` | The keys in the case's `extended_fields` whose values changed, in alphabetical order. Keys use the format `<name>_as_<type>`, for example `priority_as_keyword` for a field named `priority`. To list the keys a case accepts, use the [get case fields API]({{kib-apis}}operation/operation-getcaseapplicablefieldsdefaultspace). |

#### Example

Fire when the value of a field named `priority` changes:

```yaml
triggers:
  - type: cases.extendedFieldsUpdated
    on:
      condition: 'event.changedFields: "priority_as_keyword"'
```

### `cases.observablesAdded` [cases-observablesadded-trigger]

```{applies_to}
serverless:
  security: ga
stack: ga 9.6+
```

Fires after an {{elastic-sec}} or {{stack-manage-app}} case gets new observables. This happens when:

- Someone adds observables in the UI.
- Someone adds alerts or events to a case that [extracts observables automatically](/explore-analyze/cases/attach-objects-to-cases.md#cases-auto-extract-observables). This also fires [`cases.attachmentsAdded`](#cases-attachmentsadded-trigger).
- A workflow runs a [`cases.addObservables`](/explore-analyze/workflows/steps/cases.md#cases-addobservables) step. By default, these additions don't re-trigger the workflow that made them. To ignore additions from all workflows, set [`on.workflowEvents`](#event-driven-triggers-workflow-events) to `ignore`.

The event covers only observables that are new to the case. If none are new, the trigger doesn't fire. If the case already has every observable that you add by hand or with a `cases.addObservables` step, the request fails. The event doesn't include observable values. To read them, add a [`cases.getCase`](/explore-analyze/workflows/steps/cases.md#cases-getcase) step.

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `cases.observablesAdded`, the workflow runs when an {{elastic-sec}} or {{stack-manage-app}} case gets new observables. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.owner: "securitySolution"`. The query can use any field in the event payload. |

#### Event payload

| Field | Contains |
|---|---|
| `event.caseId` |  The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). To read the case, pass it to a [`cases.getCase`](/explore-analyze/workflows/steps/cases.md#cases-getcase) step. |
| `event.owner` | The case owner (`securitySolution` or `cases`). |
| `event.observableIds` | The `id` of each new observable, in the order {{kib}} saved them. Each ID matches an entry's `id` in the case's `observables`. |
| `event.observableTypeKeys` | The `typeKey` of each new observable, in the same order as `event.observableIds`. Built-in types use readable keys such as `observable-type-ipv4`. Custom observable types use a generated ID as their key. If one request adds several observables of the same type, the key appears once for each. |

#### Example

Fire when someone adds an IPv4 observable, and ignore observables that workflows add:

```yaml
triggers:
  - type: cases.observablesAdded
    on:
      condition: 'event.observableTypeKeys: "observable-type-ipv4"'
      workflowEvents: ignore
```

## Entity store triggers [entity-store-triggers-event-driven]

```{applies_to}
serverless:
  security: preview
stack: preview 9.5+
```

Entity store triggers run a workflow when an entity's asset criticality or risk score changes in the [entity store](/solutions/security/advanced-entity-analytics/entity-store.md). For example, you can create a case when an entity's risk score crosses a threshold.


### `entityStore.entityAssetCriticalityUpdated` [entitystore-assetcriticalityupdated-trigger]

Fires when an entity's asset criticality level is assigned or cleared.

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `entityStore.entityAssetCriticalityUpdated`, the workflow runs when someone assigns or clears an entity's asset criticality level. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.criticalityLevel: "high_impact"`. The query can use any field in the event payload. |

#### Event payload

| Field | Contains |
|---|---|
| `event.entityId` | The unique identifier (EUID) of the entity whose asset criticality changed. |
| `event.entityType` | The entity type (`host`, `user`, or `service`). |
| `event.criticalityLevel` | The new asset criticality level (`low_impact`, `medium_impact`, `high_impact`, or `extreme_impact`), or `null` when criticality is cleared. |

#### Examples

Fire when an entity is assigned high or extreme impact:

```yaml
triggers:
  - type: entityStore.entityAssetCriticalityUpdated
    on:
      condition: 'event.criticalityLevel: "high_impact" OR event.criticalityLevel: "extreme_impact"'
```

Fire only when a host entity's criticality changes:

```yaml
triggers:
  - type: entityStore.entityAssetCriticalityUpdated
    on:
      condition: 'event.entityType: "host"'
```

Fire when criticality is removed from an entity:

```yaml
triggers:
  - type: entityStore.entityAssetCriticalityUpdated
    on:
      condition: 'NOT event.criticalityLevel: *'
```

### `entityStore.entityRiskScoreChanged` [entitystore-riskscorechanged-trigger]

Fires when an entity's risk score changes.

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `entityStore.entityRiskScoreChanged`, the workflow runs when an entity's risk score changes. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.score >= 70`. The query can use any field in the event payload. |

#### Event payload

| Field | Contains |
|---|---|
| `event.entityId` | The unique identifier (EUID) of the entity whose risk score changed. |
| `event.entityType` | The entity type (`host`, `user`, or `service`). |
| `event.score` | The risk score after the update (0–100). |
| `event.previousScore` | The risk score before the update, or `null` when this is the first score assignment. |
| `event.delta` | The absolute magnitude of the change in risk score. Use `event.direction` to distinguish an increase from a decrease. `null` when the previous score is unavailable. |
| `event.direction` | Whether the risk score increased or decreased (`increase` or `decrease`). `null` when the previous score is unavailable. |

#### Examples

Fire when a risk score increases by 25 or more:

```yaml
triggers:
  - type: entityStore.entityRiskScoreChanged
    on:
      condition: 'event.direction: "increase" AND event.delta >= 25'
```

Fire when a risk score decreases:

```yaml
triggers:
  - type: entityStore.entityRiskScoreChanged
    on:
      condition: 'event.direction: "decrease"'
```

Fire when a risk score crosses a high-risk threshold:

```yaml
triggers:
  - type: entityStore.entityRiskScoreChanged
    on:
      condition: 'event.score >= 70'
```

## {{elastic-sec}} triggers [security-triggers-event-driven]

```{applies_to}
serverless:
  security: preview
stack: preview 9.6+
```

{{elastic-sec}} triggers run a workflow when someone triages detection alerts and attacks, such as changing an alert's status or adding a note to it. For example, you can create a case when someone acknowledges an attack. These triggers are separate from the [alert lifecycle triggers](#alert-episode-lifecycle-triggers-event-driven), which fire when someone acts on an alert in {{alerting-v2-system}}.

### `security.alertStatusChanged` [security-alertstatuschanged-trigger]

Fires after the status of one or more detection alerts changes. Bulk-updating alerts runs the workflow once. The trigger doesn't fire if nothing changes, for example if the alerts already have that status.

If someone changes an attack's status and applies the change to its related alerts, this trigger fires for those alerts. A workflow that makes the change with the `update_related_alerts` option of an [attack triage step](/explore-analyze/workflows/steps/attack-triage.md) also fires it. If a case syncs alert statuses with the case status, changing the case's status also fires this trigger for the case's attached alerts.

The trigger takes these parameters:

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `security.alertStatusChanged`, the workflow runs when the status of detection alerts changes. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.status: "acknowledged"`. The query can use any field in the event payload. |

The event contains these fields:

| Field | Contains |
|---|---|
| `event.alertIds` | The `_id` of each alert that changed, up to 10,000. Use these IDs to look up the alerts in the `.alerts-security.alerts-<space-id>` index. The event doesn't include the space ID, so get it from [`workflow.spaceId`](/explore-analyze/workflows/reference/context-variables.md#workflows-ctx-workflow). To act on each alert, loop over the IDs with a [`foreach`](/explore-analyze/workflows/steps/foreach.md) step. |
| `event.status` | The status that every alert in the event now has: `open`, `acknowledged`, or `closed`. The event might also report `in-progress`, an older value that {{elastic-sec}} treats the same as `acknowledged`. |
| `event.previousStatuses` | Each alert's status before the change, as a list of `{ "id": "<alert ID>", "previousStatus": "<status>" }` entries. Compare `previousStatus` with `event.status`, for example to find alerts that someone reopened. |
| `event.truncated` | `true` if more than 10,000 alerts changed. In that case, `event.alertIds` doesn't list every alert. Search the alerts index instead, for example for alerts that have the new status in `kibana.alert.workflow_status` and a recent `kibana.alert.workflow_status_updated_at`. |

For example, run the workflow only when someone acknowledges alerts:

```yaml
triggers:
  - type: security.alertStatusChanged
    on:
      condition: 'event.status: "acknowledged"'
```

### `security.alertTagsChanged` [security-alerttagschanged-trigger]

Fires after the tags on one or more detection alerts change. Bulk-updating alerts runs the workflow once. The trigger doesn't fire if nothing changes, for example if the alerts already have the tags you add.

If someone changes an attack's tags and applies the change to its related alerts, this trigger fires for those alerts. A workflow that makes the change with the `update_related_alerts` option of an [attack triage step](/explore-analyze/workflows/steps/attack-triage.md) also fires it.

The trigger takes these parameters:

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `security.alertTagsChanged`, the workflow runs when the tags on detection alerts change. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.tagsAdded: "escalated"`. The query can use any field in the event payload. |

The event contains these fields:

| Field | Contains |
|---|---|
| `event.alertIds` | The `_id` of each alert that changed, up to 10,000. Use these IDs to look up the alerts in the `.alerts-security.alerts-<space-id>` index. The event doesn't include the space ID, so get it from [`workflow.spaceId`](/explore-analyze/workflows/reference/context-variables.md#workflows-ctx-workflow). To act on each alert, loop over the IDs with a [`foreach`](/explore-analyze/workflows/steps/foreach.md) step. |
| `event.tagsAdded` | Tags that this change added to at least one alert. Tags that every alert already had aren't listed. |
| `event.tagsRemoved` | Tags that this change removed from at least one alert. Tags that no alert had aren't listed. |
| `event.truncated` | `true` if the event is incomplete. This happens when more than 10,000 alerts changed, when one change adds or removes more than 100 tags, or when a tag is longer than 256 characters. In that case, search the alerts index on the `kibana.alert.workflow_tags` field instead of relying on the event. |

For example, run the workflow only when someone adds the `escalated` tag:

```yaml
triggers:
  - type: security.alertTagsChanged
    on:
      condition: 'event.tagsAdded: "escalated"'
```

### `security.alertAssigneesChanged` [security-alertassigneeschanged-trigger]

Fires after the assignees of one or more detection alerts change. Bulk-updating alerts runs the workflow once. The trigger doesn't fire if nothing changes, for example if the user is already assigned to the alerts.

If someone changes an attack's assignees and applies the change to its related alerts, this trigger fires for those alerts. A workflow that makes the change with the `update_related_alerts` option of an [attack triage step](/explore-analyze/workflows/steps/attack-triage.md) also fires it.

The trigger takes these parameters:

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `security.alertAssigneesChanged`, the workflow runs when the assignees of detection alerts change. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.assigneesAdded: "<user-profile-id>"`. The query can use any field in the event payload. |

The event contains these fields:

| Field | Contains |
|---|---|
| `event.alertIds` | The `_id` of each alert that changed, up to 10,000. Use these IDs to look up the alerts in the `.alerts-security.alerts-<space-id>` index. The event doesn't include the space ID, so get it from [`workflow.spaceId`](/explore-analyze/workflows/reference/context-variables.md#workflows-ctx-workflow). To act on each alert, loop over the IDs with a [`foreach`](/explore-analyze/workflows/steps/foreach.md) step. |
| `event.assigneesAdded` | User profile IDs of the users this change assigned to at least one alert. These are profile IDs, not usernames, so a condition that filters on a user must match the profile ID. |
| `event.assigneesRemoved` | User profile IDs of the users this change unassigned from at least one alert. These are profile IDs, not usernames. |
| `event.truncated` | `true` if the event is incomplete. This happens when more than 10,000 alerts changed, when one change assigns or unassigns more than 100 users, or when a user profile ID is longer than 256 characters. In that case, search the alerts index on the `kibana.alert.workflow_assignee_ids` field instead of relying on the event. |

For example, run the workflow only when someone assigns alerts to a specific user:

```yaml
triggers:
  - type: security.alertAssigneesChanged
    on:
      condition: 'event.assigneesAdded: "<user-profile-id>"'
```

### `security.attackStatusChanged` [security-attackstatuschanged-trigger]

Fires after the status of one or more attacks changes. Bulk-updating attacks runs the workflow once. The trigger doesn't fire if nothing changes, for example if the attacks already have that status.

If you also change the status of the attacks' related alerts, [`security.alertStatusChanged`](#security-alertstatuschanged-trigger) fires too, for those alerts. If a case syncs alert statuses with the case status, changing the case's status also fires this trigger for the case's attached attacks.

The trigger takes these parameters:

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `security.attackStatusChanged`, the workflow runs when the status of attacks changes. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.status: "closed"`. The query can use any field in the event payload. |

The event contains these fields:

| Field | Contains |
|---|---|
| `event.attackIds` | The `_id` of each attack that changed, up to 10,000. Use these IDs to look up the attacks, or loop over them with a [`foreach`](/explore-analyze/workflows/steps/foreach.md) step. |
| `event.status` | The status that every attack in the event now has: `open`, `acknowledged`, or `closed`. The event might also report `in-progress`, an older value that {{elastic-sec}} treats the same as `acknowledged`. |
| `event.previousStatuses` | Each attack's status before the change, as a list of `{ "id": "<attack ID>", "previousStatus": "<status>" }` entries. Compare `previousStatus` with `event.status`, for example to find attacks that someone reopened. |
| `event.truncated` | `true` if more than 10,000 attacks changed. In that case, `event.attackIds` doesn't list every attack. Search for the attacks instead, for example for attacks that have the new status in `kibana.alert.workflow_status` and a recent `kibana.alert.workflow_status_updated_at`. |

For example, run the workflow only when someone closes attacks:

```yaml
triggers:
  - type: security.attackStatusChanged
    on:
      condition: 'event.status: "closed"'
```

### `security.attackTagsChanged` [security-attacktagschanged-trigger]

Fires after the tags on one or more attacks change. Bulk-updating attacks runs the workflow once. The trigger doesn't fire if nothing changes, for example if the attacks already have the tags you add.

If you also change the tags on the attacks' related alerts, [`security.alertTagsChanged`](#security-alerttagschanged-trigger) fires too, for those alerts.

The trigger takes these parameters:

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `security.attackTagsChanged`, the workflow runs when the tags on attacks change. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.tagsAdded: "escalated"`. The query can use any field in the event payload. |

The event contains these fields:

| Field | Contains |
|---|---|
| `event.attackIds` | The `_id` of each attack that changed, up to 10,000. Use these IDs to look up the attacks, or loop over them with a [`foreach`](/explore-analyze/workflows/steps/foreach.md) step. |
| `event.tagsAdded` | Tags that this change added to at least one attack. Tags that every attack already had aren't listed. |
| `event.tagsRemoved` | Tags that this change removed from at least one attack. Tags that no attack had aren't listed. |
| `event.truncated` | `true` if the event is incomplete. This happens when more than 10,000 attacks changed, when one change adds or removes more than 100 tags, or when a tag is longer than 256 characters. In that case, search the attacks on the `kibana.alert.workflow_tags` field instead of relying on the event. |

For example, run the workflow only when someone adds the `escalated` tag:

```yaml
triggers:
  - type: security.attackTagsChanged
    on:
      condition: 'event.tagsAdded: "escalated"'
```

### `security.attackAssigneesChanged` [security-attackassigneeschanged-trigger]

Fires after the assignees of one or more attacks change. Bulk-updating attacks runs the workflow once. The trigger doesn't fire if nothing changes, for example if the user is already assigned to the attacks.

If you also change the assignees of the attacks' related alerts, [`security.alertAssigneesChanged`](#security-alertassigneeschanged-trigger) fires too, for those alerts.

The trigger takes these parameters:

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `security.attackAssigneesChanged`, the workflow runs when the assignees of attacks change. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.assigneesAdded: "<user-profile-id>"`. The query can use any field in the event payload. |

The event contains these fields:

| Field | Contains |
|---|---|
| `event.attackIds` | The `_id` of each attack that changed, up to 10,000. Use these IDs to look up the attacks, or loop over them with a [`foreach`](/explore-analyze/workflows/steps/foreach.md) step. |
| `event.assigneesAdded` | User profile IDs of the users this change assigned to at least one attack. These are profile IDs, not usernames, so a condition that filters on a user must match the profile ID. |
| `event.assigneesRemoved` | User profile IDs of the users this change unassigned from at least one attack. These are profile IDs, not usernames. |
| `event.truncated` | `true` if the event is incomplete. This happens when more than 10,000 attacks changed, when one change assigns or unassigns more than 100 users, or when a user profile ID is longer than 256 characters. In that case, search the attacks on the `kibana.alert.workflow_assignee_ids` field instead of relying on the event. |

For example, run the workflow only when someone assigns attacks to a specific user:

```yaml
triggers:
  - type: security.attackAssigneesChanged
    on:
      condition: 'event.assigneesAdded: "<user-profile-id>"'
```

### `security.noteCreated` [security-notecreated-trigger]

Fires after someone adds a note to a document, such as an alert or an event. The trigger fires once for each note. Notes added to a Timeline instead of a document, and notes in investigation guides, don't fire it.

The trigger takes these parameters:

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `security.noteCreated`, the workflow runs when someone adds a note to an alert or event. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.documentId: "<document-id>"`. The query can use any field in the event payload. |

The event contains these fields:

| Field | Contains |
|---|---|
| `event.noteId` | The note's saved object ID. Matches `noteId` in the Get notes API response. |
| `event.createdBy` | The display name of the user who wrote the note: their full name, or their username if they have no full name. Use it in messages. Don't use it to look up the user, because it isn't a user profile ID. |
| `event.documentId` | The `_id` of the alert or event that has the note. Use it to look up the alert or event. |

The event doesn't include the note's text. To read it, call the [Get notes API]({{kib-apis}}operation/operation-getnotes) with a [`kibana.request`](/explore-analyze/workflows/steps/kibana.md#kibana-request) step and set `documentIds` to `event.documentId`. The response lists every note on that document, so match on `event.noteId`. The `kibana.request` step doesn't add the space to the path, and the event has no space ID, so build the path from [`workflow.spaceId`](/explore-analyze/workflows/reference/context-variables.md#workflows-ctx-workflow):

```yaml
triggers:
  - type: security.noteCreated
steps:
  - name: get_notes
    type: kibana.request
    with:
      method: GET
      path: "/s/{{ workflow.spaceId }}/api/note"
      query:
        documentIds: "{{ event.documentId }}"
```

### `security.noteUpdated` [security-noteupdated-trigger]

Fires after someone edits a note on a document, such as an alert or an event. The trigger fires once for each note. Notes added to a Timeline instead of a document, and notes in investigation guides, don't fire it.

The trigger takes these parameters:

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `security.noteUpdated`, the workflow runs when someone edits a note on an alert or event. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.documentId: "<document-id>"`. The query can use any field in the event payload. |

The event contains these fields:

| Field | Contains |
|---|---|
| `event.noteId` | The note's saved object ID. Matches `noteId` in the Get notes API response. |
| `event.updatedBy` | The display name of the user who edited the note: their full name, or their username if they have no full name. Use it in messages. Don't use it to look up the user, because it isn't a user profile ID. |
| `event.documentId` | The `_id` of the alert or event that has the note. Use it to look up the alert or event. |

The event doesn't include the note's text. To read the updated text, use the same `kibana.request` step as in the [`security.noteCreated` example](#security-notecreated-trigger). Only the trigger differs:

```yaml
triggers:
  - type: security.noteUpdated
```

## Alert lifecycle triggers in {{alerting-v2-system-short}} [alert-episode-lifecycle-triggers-event-driven]

```{applies_to}
serverless:
  observability: preview
stack: preview 9.6+
```

:::{note}
These triggers are available only when [{{alerting-v2-system-short}} is enabled](/explore-analyze/alerting/esql/setup.md).
:::

Alert lifecycle triggers run a workflow when a user acts on an alert in {{alerting-v2-system-short}}, either in the UI or through the API. They don't fire when an alert becomes active or recovers based on rule evaluations. To run a workflow when an alert's status changes automatically, use an action policy instead. For a comparison, refer to [When to use action policies or lifecycle triggers](../../alerting/esql/workflows-alerting.md#when-to-use-action-policies-lifecycle-triggers). To run a workflow when someone triages an {{elastic-sec}} detection alert, use the [{{elastic-sec}} triggers](#security-triggers-event-driven) instead.

Each trigger fires exactly once per event. To subscribe a workflow, add the trigger ID to its `triggers` block, as with other event-driven triggers.

### Available triggers [alert-episode-lifecycle-triggers-available]

| Trigger ID | When it fires |
|---|---|
| `alerting.actions.alertActivated` | A user unresolves an alert. |
| `alerting.actions.alertDeactivated` | A user resolves an alert. |
| `alerting.actions.alertSnoozed` | An alert is snoozed. |
| `alerting.actions.alertUnsnoozed` | An alert is unsnoozed. |
| `alerting.actions.alertAcked` | An alert is acknowledged. |
| `alerting.actions.alertUnacked` | An alert acknowledgment is removed. |
| `alerting.actions.alertAssigned` | An alert is assigned to a user. |
| `alerting.actions.alertUnassigned` | An alert assignment is removed. |
| `alerting.actions.alertTagged` | A tag is applied to an alert. |

### Event payload [alert-episode-lifecycle-triggers-event]

All lifecycle triggers include these common fields in the event payload.

| `event.*` field | Contains |
|---|---|
| `event.alertId` | Unique identifier of the alert. |
| `event.ruleId` | ID of the rule that produced the alert. |
| `event.spaceId` | ID of the {{kib}} space where the event occurred. |

Reference these fields with Liquid templating in workflow steps:

```yaml
- name: log
  type: console
  with:
    message: |
      Alert {{ event.alertId }} from rule {{ event.ruleId }} changed state.
```

Use these fields to write workflow conditions that scope the automation to specific rules or alerts. For example, use `event.ruleId: "my-rule-id"` to scope the workflow to alerts from a specific rule.

## Rule lifecycle triggers in {{alerting-v2-system-short}} [alerting-rule-lifecycle-triggers-event-driven]

```{applies_to}
serverless:
  observability: preview
stack: preview 9.6+
```

:::{note}
These triggers are available only when [{{alerting-v2-system-short}} is enabled](/explore-analyze/alerting/esql/setup.md).
:::

Rule lifecycle triggers run a workflow when someone creates, updates, deletes, enables, or disables a rule. Use them to automate responses to rule management actions, for example, auditing rule changes, syncing rule inventory with an external CMDB, or notifying a team channel when a new rule is added to a space.

Rule lifecycle triggers fire independently of alerts.

### Available triggers [alerting-rule-lifecycle-triggers-available]

| Trigger ID | When it fires |
|---|---|
| `alerting.ruleCreated` | A rule is created. |
| `alerting.ruleUpdated` | A rule's configuration is changed using a `PATCH` or `PUT` update. Enabling or disabling a rule through the dedicated enable or disable action does not emit this trigger. It emits `alerting.ruleEnabled` or `alerting.ruleDisabled` instead. |
| `alerting.ruleDeleted` | A rule is deleted. |
| `alerting.ruleEnabled` | A rule is enabled. |
| `alerting.ruleDisabled` | A rule is disabled. |

For bulk operations (bulk enable, bulk disable, bulk delete), one trigger event is emitted for each affected rule.

### Schema [alerting-rule-lifecycle-triggers-schema]

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which rule event runs the workflow. With `alerting.ruleCreated`, for example, the workflow runs when someone creates a rule. For the other values and when each one runs the workflow, refer to [Available triggers](#alerting-rule-lifecycle-triggers-available). To react to more than one, add a trigger for each. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.rule.spaceId: "production"`. The query can use any field in the event payload. |

```yaml
triggers:
  - type: alerting.ruleCreated
  - type: alerting.ruleUpdated
  - type: alerting.ruleDeleted
  - type: alerting.ruleEnabled
  - type: alerting.ruleDisabled
```

### Event payload [alerting-rule-lifecycle-triggers-event]

All rule lifecycle triggers share the same minimal payload.

| `event.*` field | Contains |
|---|---|
| `event.rule.ruleId` | Unique identifier of the rule that was created, updated, deleted, enabled, or disabled. |
| `event.rule.spaceId` | ID of the {{kib}} space where the operation occurred. |
| `event.rule.tags` | Tags assigned to the rule. |

Reference these fields with Liquid templating in workflow steps:

```yaml
- name: log_rule_event
  type: console
  with:
    message: |
      Rule {{ event.rule.ruleId }} changed in space {{ event.rule.spaceId }}.
```

Use `on.condition` to scope the trigger to a specific rule or space:

```yaml
triggers:
  - type: alerting.ruleCreated
    on:
      condition: 'event.rule.spaceId: "production"'
```

### Example: Audit rule changes [alerting-rule-lifecycle-triggers-example]

```yaml
name: audit-rule-changes
description: Log rule lifecycle events across all spaces.
enabled: true

triggers:
  - type: alerting.ruleCreated
  - type: alerting.ruleUpdated
  - type: alerting.ruleDeleted
  - type: alerting.ruleEnabled
  - type: alerting.ruleDisabled

steps:
  - name: log_change
    type: console
    with:
      message: |
        Rule {{ event.rule.ruleId }} in space {{ event.rule.spaceId }} — trigger: {{ trigger.type }}
```

## Rule execution triggers in {{alerting-v2-system}} [alerting-rule-execution-triggers-event-driven]

```{applies_to}
serverless: preview
stack: preview 9.6+
```

:::{note}
Turning off the **Universal Alerting** advanced setting doesn't turn off these triggers. Rules keep running while the setting is off, so their executions can still start workflows. To stop the rules, refer to [Opt out of {{alerting-v2-system}}](../../alerting/esql/setup.md#alerting-setup-turn-off).
:::

Rule execution triggers fire on the outcome of a single rule execution, rather than on a change to an [alert](../../alerting/esql/alerts.md). Use them to process what an execution produced, or to react to an execution failing, for example by notifying on-call when a rule's query stops working.

`alerting.ruleEventsGenerated` fires for both rule kinds, but it matters most for rules whose `kind` is `signal` (**Collect evidence** mode in the rule form). Those rules never open an alert, so [action policies](../../alerting/esql/action-policies/about-action-policies.md) and [alert lifecycle triggers](#alert-episode-lifecycle-triggers-event-driven) never run for them. A rule execution trigger is the only way to start a workflow from their executions.

### Available triggers [alerting-rule-execution-triggers-available]

| Trigger ID | When it fires |
|---|---|
| `alerting.ruleEventsGenerated` | An execution completes successfully and writes at least one rule event. A successful execution that matched nothing doesn't fire it, because there's nothing to process. |
| `alerting.ruleExecutionFailed` | An execution throws an error and doesn't complete. |

Both fire once per execution. A rule on a one-minute schedule whose query is broken fires `alerting.ruleExecutionFailed` every minute until you fix or disable the rule, so make the workflow safe to run repeatedly.

### Schema [alerting-rule-execution-triggers-schema]

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | One of: `alerting.ruleEventsGenerated`, `alerting.ruleExecutionFailed`. |
| `condition` | `on` | KQL string | No | Optional KQL predicate evaluated against the `event` payload. The trigger fires only when the condition matches. |

```yaml
triggers:
  - type: alerting.ruleEventsGenerated
  - type: alerting.ruleExecutionFailed
```

A workflow can declare both triggers, but their payloads differ. In any step shared between them, reference only `event.rule.id` and `event.rule.spaceId`.

### Event payload [alerting-rule-execution-triggers-event]

:::{note}
These triggers name the rule identifier `event.rule.id`. The [rule lifecycle triggers](#alerting-rule-lifecycle-triggers-event-driven) name the same thing `event.rule.ruleId`. Use the name that matches the family you're writing a condition for.
:::

`alerting.ruleEventsGenerated` identifies the execution and reports how much it produced:

| `event.*` field | Contains |
|---|---|
| `event.rule.id` | Unique identifier of the rule that ran. |
| `event.rule.spaceId` | ID of the {{kib}} space where the rule lives. |
| `event.rule.kind` | Whether the rule creates alerts (`alert`) or only stores matching events (`signal`). Refer to [Rule mode](../../alerting/esql/rules/configure-rule-mode.md). |
| `event.rule.tags` | The rule's [tags](../../alerting/esql/rules/configure-rule-artifacts.md), not its routing tags. Use them to route by owner or domain. |
| `event.execution.executionId` | Unique identifier of this execution. |
| `event.execution.scheduledAt` | The timestamp the execution was scheduled for. This holds the same value as `scheduled_timestamp` on the rule events the execution wrote, so you can use it with the rule ID to fetch exactly those events. |
| `event.ruleEventsGenerated` | The number of rule events the execution wrote. Always one or more. |

`alerting.ruleExecutionFailed` identifies the rule and describes the failure:

| `event.*` field | Contains |
|---|---|
| `event.rule.id` | Unique identifier of the rule that failed. |
| `event.rule.spaceId` | ID of the {{kib}} space where the rule lives. |
| `event.error` | Message describing why the execution failed, truncated to 1,024 characters. |

Unlike `alerting.ruleEventsGenerated`, this payload doesn't carry the rule's tags or kind, so a workflow can't route a failure by tag. Neither payload carries the rule name. Condition on `event.rule.id` to handle one rule, or handle all failures in one workflow and look up the rule from its ID.

### Filter the events that fire the trigger [alerting-rule-execution-triggers-filter]

Use `on.condition` to narrow which executions start the workflow.

Fire only for signal rules that carry a specific tag:

```yaml
triggers:
  - type: alerting.ruleEventsGenerated
    on:
      condition: 'event.rule.kind: "signal" and event.rule.tags: "security"'
```

Fire only for a specific rule:

```yaml
triggers:
  - type: alerting.ruleExecutionFailed
    on:
      condition: 'event.rule.id: "my-rule-id"'
```

### Example: Process the rule events from one execution [alerting-rule-execution-triggers-example-events]

The trigger tells you that an execution produced rule events and how many, but not what they were. To read them, query [`.rule-events`](../../alerting/esql/rules/rule-event-field-reference.md) for the rule ID and the scheduled timestamp from the payload. That pair matches the events this execution wrote.

```yaml
name: process-signal-rule-events
description: Fetch the rule events produced by a single rule execution.
enabled: true

triggers:
  - type: alerting.ruleEventsGenerated
    on:
      condition: 'event.rule.kind: "signal"'

steps:
  - name: fetch_rule_events
    type: elasticsearch.esql.query
    with:
      query: |
        FROM .rule-events
        | WHERE rule.id == "{{ event.rule.id }}"
          AND scheduled_timestamp == "{{ event.execution.scheduledAt }}"::datetime
          AND space_id == "{{ event.rule.spaceId }}"
        | KEEP @timestamp, group_hash, status, type, severity
        | LIMIT 10000

  - name: report_fetched
    type: console
    with:
      message: |
        Fetched {{ steps.fetch_rule_events.output.values | size }} of the
        {{ event.ruleEventsGenerated }} rule events that rule {{ event.rule.id }} wrote.
```

The ES|QL step returns rows in `output.values`. New rule events become searchable only after the next index refresh, so a query that runs as soon as the execution finishes can return fewer rows than `event.ruleEventsGenerated`. Compare the two counts before acting on the results.

### Example: Notify on-call when a rule stops working [alerting-rule-execution-triggers-example-failure]

```yaml
name: alert-on-rule-execution-failure
description: Page on-call when an alerting rule's execution fails.
enabled: true

triggers:
  - type: alerting.ruleExecutionFailed

steps:
  - name: page_oncall
    type: pagerduty
    connector-id: "platform-pagerduty"
    with:
      eventAction: "trigger"
      dedupKey: "rule-failure-{{ event.rule.id }}"
      summary: "Alerting rule {{ event.rule.id }} failed to run"
      severity: "critical"
      customDetails:
        space_id: "{{ event.rule.spaceId }}"
        error: "{{ event.error }}"
```

The `dedupKey` keeps a rule that fails on every schedule interval from opening a new incident each time.

## {{agent-builder}} triggers [agent-builder-triggers]

```{applies_to}
stack: preview 9.6+
serverless: preview
```

{{agent-builder}} triggers run a workflow when a conversation changes. For example, you can share a dashboard with your team when an agent attaches it to a conversation.

The attachment and metadata triggers are available wherever {{agent-builder}} is available. They aren't available in [Observability Logs Essentials](/solutions/observability/observability-serverless-feature-tiers.md) projects or in [Security Analytics Essentials](/solutions/security/security-serverless-feature-tiers.md) projects, where {{agent-builder}} is turned off.

[`ai.conversation.updated`](#ai-conversation-updated-trigger) has an additional requirement: it fires only for conversation templates that a {{kib}} feature has turned it on for. Refer to the trigger's section for details.

| Trigger | Fires when | Fires for |
|---|---|---|
| [`ai.attachmentAdded`](#ai-attachment-added-trigger) | An attachment is added. | Any conversation. |
| [`ai.attachmentUpdated`](#ai-attachment-updated-trigger) | An attachment's content changes. | Any conversation. |
| [`ai.attachmentDeleted`](#ai-attachment-deleted-trigger) | An attachment is deleted. | Any conversation. |
| [`ai.conversation.metadataUpdated`](#ai-conversation-metadata-updated-trigger) | A metadata update changes at least one field. | Conversations that use a template. |
| [`ai.conversation.updated`](#ai-conversation-updated-trigger) | A conversation write changes the conversation. | Conversation templates that have it turned on. |

### Attachment triggers [agent-builder-attachment-triggers]

Attachment triggers fire after the change is saved to the conversation.

An attachment trigger doesn't fire in these cases:

- **Hidden attachments**: Hidden attachments are internal conversation data, so adding, updating, or deleting one doesn't fire a trigger.
- **Changes other than content**: Edits to the description, the hidden setting, or the read-only setting don't fire `ai.attachmentUpdated`. Renaming an attachment or changing its origin doesn't fire a trigger.
- **Identical content**: The new content is identical to the current version.
- **Restores**: Restoring a soft-deleted attachment doesn't fire a trigger.
- **Permanently deleting a soft-deleted attachment**: The soft delete already fired `ai.attachmentDeleted`.

Every attachment trigger event includes these fields:

| Field | Contains |
|---|---|
| `event.conversationId` | The conversation the attachment belongs to. |
| `event.attachmentId` | The attachment ID. |
| `event.attachmentType` | The attachment type, for example `text`, `esql`, or `platform.dashboard.dashboard_state`. |
| `event.source` | What made the change. |

`event.source` is one of these values:

| Value | Set when |
|---|---|
| `workflow` | An attachment workflow step made the change (`ai.attachment.add`, `ai.attachment.update`, or `ai.attachment.delete`). |
| `http_api` | The attachment HTTP API made the change. |
| `server_api` | Another {{kib}} feature made the change through the {{agent-builder}} server API. |
| `chat_input` | The attachment was sent with a user message. |
| `execution` | The agent created or changed the attachment during a run, for example when a tool generates a dashboard. |

To skip attachment changes caused by workflows, pick the control that matches your goal:

| Goal | Use |
|---|---|
| Stop a workflow from triggering itself | Nothing. By default, [`on.workflowEvents`](#event-driven-triggers-workflow-events) skips a run when the workflow is already part of the current event chain. |
| Ignore attachment changes made by the attachment steps of any workflow | `event.source` in `on.condition`, as in the following example. `event.source` is narrower than `on.workflowEvents`: it identifies only what made this attachment change. Attachments that you pass to an `ai.agent` step report `chat_input`, so this condition doesn't skip them. |
| Ignore every event that originated from a workflow run, including attachments that an agent adds during an `ai.agent` step | `on.workflowEvents: ignore`. |

```yaml
triggers:
  - type: ai.attachmentAdded
    on:
      condition: 'not event.source: "workflow"'
```

### `ai.attachmentAdded` [ai-attachment-added-trigger]

Fires when an attachment is added to a conversation. `event.currentVersion` is `1`.

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `ai.attachmentAdded`, the workflow runs when a conversation gets a new attachment. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.attachmentType: "esql"`. The query can use any field in the event payload. |

#### Event payload

In addition to the [shared attachment fields](#agent-builder-attachment-triggers):

| Field | Contains |
|---|---|
| `event.currentVersion` | The attachment version after this change. Always `1` for a new attachment. |

#### Example

Fire when an agent run attaches a dashboard:

```yaml
triggers:
  - type: ai.attachmentAdded
    on:
      condition: 'event.attachmentType: "platform.dashboard.dashboard_state" and event.source: "execution"'
```

### `ai.attachmentUpdated` [ai-attachment-updated-trigger]

Fires when a new content version of an attachment is stored. `event.currentVersion` is greater than `event.previousVersion`. Edits that don't change attachment content don't fire this trigger.

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `ai.attachmentUpdated`, the workflow runs when an attachment's content changes. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.source: "http_api"`. The query can use any field in the event payload. |

#### Event payload

In addition to the [shared attachment fields](#agent-builder-attachment-triggers):

| Field | Contains |
|---|---|
| `event.previousVersion` | The attachment version before this change. |
| `event.currentVersion` | The attachment version after this change. |

#### Example

Fire when a user edits attachment content through chat or the attachment HTTP API:

```yaml
triggers:
  - type: ai.attachmentUpdated
    on:
      condition: 'event.source: "http_api" or event.source: "chat_input"'
```

### `ai.attachmentDeleted` [ai-attachment-deleted-trigger]

Fires when an attachment is soft-deleted or permanently deleted while it's still active. A soft-deleted attachment can be restored.

| Deletion | Result |
|---|---|
| Soft delete | Fires with `event.hardDelete` set to `false`. Restoring the attachment later doesn't fire another trigger. |
| Permanent deletion of an active attachment | Fires once, with `event.hardDelete` set to `true`. |
| Permanent deletion of an attachment that's already soft-deleted | Doesn't fire. The soft delete already fired this trigger. |

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `ai.attachmentDeleted`, the workflow runs when someone deletes an attachment from a conversation. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.hardDelete: true`. The query can use any field in the event payload. |

#### Event payload

In addition to the [shared attachment fields](#agent-builder-attachment-triggers):

| Field | Contains |
|---|---|
| `event.hardDelete` | `true` when the attachment was permanently deleted. `false` when it was soft-deleted and can be restored. |

#### Example

Fire only when an attachment is permanently deleted:

```yaml
triggers:
  - type: ai.attachmentDeleted
    on:
      condition: 'event.hardDelete: true'
```

### `ai.conversation.metadataUpdated` [ai-conversation-metadata-updated-trigger]

Fires after a successful metadata update changes at least one stored field. Only conversations that use a template have metadata, so this trigger fires only for those conversations. The available templates are `investigation` and `escalation`.

This trigger doesn't fire when:

- The update changes nothing.
- Creating a conversation or applying a template sets metadata.

The payload has no `event.source` field. To skip changes made by workflows, use [`on.workflowEvents`](#event-driven-triggers-workflow-events).

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `ai.conversation.metadataUpdated`, the workflow runs when a conversation's metadata changes, if the conversation uses a template. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.changedFields: "decision"`. The query can use any field in the event payload. |

#### Event payload

| Field | Contains |
|---|---|
| `event.conversationId` | The conversation whose metadata changed. |
| `event.templateId` | The template that defines the metadata schema, when the conversation has one. |
| `event.parentId` | The parent conversation, when this conversation is a child, such as a sub-agent. |
| `event.changedFields` | Names of the metadata fields that changed. Values aren't included. |

#### Example

Fire when a decision is recorded:

```yaml
triggers:
  - type: ai.conversation.metadataUpdated
    on:
      condition: 'event.changedFields: "decision"'
```

### `ai.conversation.updated` [ai-conversation-updated-trigger]

Fires after a successful conversation write that changes the conversation: new events, attachments, metadata, the title, the template, or access.

:::{important}
This trigger appears with the other {{agent-builder}} triggers, but a write fires it only for conversation templates that a {{kib}} feature has turned it on for. You can't turn it on for other templates. Writes to other conversations don't fire this trigger.

[{{alertzero}}](/solutions/security/alertzero/set-up-alertzero.md) is the only feature that turns it on, for [investigations](/solutions/security/alertzero/glossary.md#alertzero-glossary-investigation) (`event.templateId: "investigation"`) and [escalations](/solutions/security/alertzero/glossary.md#alertzero-glossary-escalation) (`event.templateId: "escalation"`). This applies when {{alertzero}} is available on your deployment and turned on in the space with the `securitySolution:enableAlertZero` advanced setting. On {{stack}}, that space must also use the Security solution view.
:::

This trigger doesn't fire for:

- A write that changes nothing.
- Changes that only affect hidden attachments.
- Deleting a conversation, marking it as read, pinning it, or saving feedback on an agent response.

#### Schema

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `type` | top level | string | Yes | Sets which event runs the workflow. With `ai.conversation.updated`, the workflow runs when a conversation changes, if its template has this trigger turned on. |
| `condition` | `on` | KQL string | No | The workflow runs only for events that match this KQL query, for example `event.eventTypes: "user_message"`. The query can use any field in the event payload. |

#### Event payload

The payload describes the write and doesn't include field values. Read the conversation when you need the values.

| Field | Contains |
|---|---|
| `event.conversationId` | The conversation that was written. |
| `event.templateId` | The conversation template, when it has one. |
| `event.parentId` | The parent conversation, when this conversation is a child, such as a sub-agent. |
| `event.source` | What performed the write: `execution` (an agent run, including the user message stored when it arrives and a generated title), `http_api` ({{agent-builder}} HTTP APIs), `workflow` ({{agent-builder}} workflow steps that write directly, such as `ai.conversation.add_event`), or `server_api` (another {{kib}} feature using the {{agent-builder}} server API). |
| `event.changeKinds` | What this write changed. One or more of `created`, `events`, `attachments`, `metadata`, `title`, `template`, and `access`. Never empty. `created` means the write created the conversation. |
| `event.eventTypes` | Types of the events this write added, with duplicates removed. Examples include `user_message`, `execution_terminated`, `attachment_added`, activity events such as `title_updated`, and custom event types. Empty when no event was added. |
| `event.actorTypes` | Actor types of the events this write added, with duplicates removed: `user`, `agent`, `external`, or `system`. |
| `event.executionId` | The agent run this write saved, whether it finished, failed, or was stopped. Absent when the write saved no run. |
| `event.attachmentTypes` | Types of the attachments this write added, updated, deleted, restored, or edited, with duplicates removed. |
| `event.attachmentIds` | IDs of the attachments this write changed. |
| `event.changedFields` | Names of the metadata fields whose stored value changed. Values aren't included. |

#### Filter events [ai-conversation-updated-filter]

Keep these behaviors in mind when you write an `on.condition`:

- **Array fields**: An array field matches when any element matches. For example, `event.eventTypes: "user_message"` matches a write that added a user message among other events.
- **Missing fields**: A wildcard on a missing field doesn't match, so `event.executionId: *` matches only writes that saved an agent run.
- **New conversations**: A write that creates a conversation reports `created` plus everything set at creation, including template defaults. Add `not event.changeKinds: "created"` when a condition should match only later changes.
- **Activity events**: Creating a conversation, applying a template, and changing the title, metadata, or access also add activity events to the conversation: `conversation_created`, `title_updated`, `metadata_updated`, `visibility_updated`, `participants_added`, or `participants_removed`. These writes report `events` in `event.changeKinds` too. To react only to new messages, filter on `event.eventTypes` instead of `event.changeKinds: "events"`.
- **Hidden attachments**: Events for hidden attachments are left out of `event.eventTypes`. Attachments that are hidden both before and after the write are left out of `event.attachmentTypes` and `event.attachmentIds`. A write that hides a visible attachment or reveals a hidden one is still reported in those fields.

#### Handle bursts of writes [ai-conversation-updated-bursts]

A single conversation can produce a burst of writes, for example while an agent runs. To coalesce them into one run at a time per conversation, set a [concurrency key](/explore-analyze/workflows/authoring-techniques/settings.md#workflows-settings-concurrency) that includes the workflow ID and `event.conversationId`, and queue at most one waiting run:

```yaml
settings:
  concurrency:
    key: "{{ workflow.id }}-{{ event.conversationId }}"
    strategy: queue
    max: 1
    queue-size: 1
```

Writes that arrive while a run is waiting are skipped, and the skipped runs appear in the workflow's execution history.

#### Avoid repeated runs [ai-conversation-updated-loops]

A workflow's own writes to the conversation don't trigger it again. By default, [`on.workflowEvents`](#event-driven-triggers-workflow-events) skips a run when the workflow is already part of the current event chain. This also covers user messages and agent runs that the workflow started. If you set `on.workflowEvents: allow-all`, add a condition that stops repeated runs.

Not every write a workflow causes has `event.source` set to `workflow`:

| Write caused by | `event.source` |
|---|---|
| Steps such as [`ai.conversation.add_event`](/explore-analyze/workflows/steps/ai-steps.md#ai-conversation-add-event) and [`ai.conversation.create`](/explore-analyze/workflows/steps/ai-steps.md#ai-conversation-create) | `workflow` |
| [`ai.conversation.add_user_message`](/explore-analyze/workflows/steps/ai-steps.md#ai-conversation-add-user-message) and agent runs started by [`ai.agent`](/explore-analyze/workflows/steps/ai-steps.md#ai-agent) | `execution` |
| Steps from other {{kib}} features, such as {{alertzero}} steps | `server_api` |

To ignore every write that originated from a workflow run, set `on.workflowEvents: ignore`.

#### Example

Fire when an {{alertzero}} investigation receives a user message:

```yaml
triggers:
  - type: ai.conversation.updated
    on:
      condition: 'event.templateId: "investigation" and event.eventTypes: "user_message"'
```

## Control event chains and prevent loops

When a workflow's own steps cause an event that its trigger listens for, executions can chain together (workflow A emits an event, which runs workflow B, which emits an event that runs A again). Left unchecked, these chains can loop or generate load. Event-driven triggers give you controls to manage this, with safe defaults.

### Filter workflow-generated events [event-driven-triggers-workflow-events]

```{applies_to}
stack: ga 9.5+
serverless: ga
```

Use `on.workflowEvents` on any event-driven trigger to control whether events that originated from a workflow run can fire this trigger:

| Value | Behavior |
|---|---|
| `avoid-loop` | Default, applied when `workflowEvents` is omitted or set to an unrecognized value. The trigger fires on workflow-generated events, but a cycle guard skips scheduling when this workflow is already part of the current event chain. This blocks same-workflow loops while still allowing linear chains. |
| `ignore` | The trigger does not fire on workflow-generated events. Events that originate from a user action or a domain change (not attributed to a workflow) still fire the trigger. Use this to react only to external signals. |
| `allow-all` | The trigger fires even when this workflow is already in the event chain, bypassing the cycle guard. Use this only when repeated same-workflow runs are intentional. The maximum chain depth still applies as a backstop. |

```yaml
triggers:
  - type: cases.caseUpdated
    on:
      # React only to case updates made by people, not updates made by workflows
      workflowEvents: ignore
```

Regardless of the value, the execution engine enforces a maximum event-chain depth as a final safety net against runaway chains.

### Prevent `workflows.failed` handler loops [event-driven-triggers-handler-loops]

If a `workflows.failed` handler fails, it can trigger itself. In addition to the controls above, every failure event includes `event.workflow.isErrorHandler`, which is `true` when the failed workflow was itself a handler. Filter on this field to skip handling your own failures:

```yaml
triggers:
  - type: workflows.failed
    on:
      condition: "event.workflow.isErrorHandler : false"
```

In practice, keep handler workflows simpler than the workflows they monitor. A handler that only logs, opens a case, and notifies is less likely to fail than the automation it's handling.

## Test a workflow with a real event [event-driven-triggers-test]

```{applies_to}
stack: ga 9.5+
serverless: ga
```

You can test an event-driven workflow against a real event before enabling it. When you run a workflow from the editor, the **Test workflow** dialog shows a tab for each way to supply data, including an **Event** tab for event-driven triggers.

On the **Event** tab, browse events that have already occurred for your trigger type. Use the KQL search bar and time range to narrow the list, select an event from the results, and run the workflow against that event's payload. The execution then runs exactly as it would have when the event first occurred, so you can confirm your conditions and steps behave as expected.

:::{tip}
To reuse the data from an earlier run instead of a fresh event, select **Historical** in the **Test workflow** dialog. Refer to [Provide data for a test run](/explore-analyze/workflows/authoring-techniques/use-yaml-editor.md#workflows-supply-test-input) for more information.
:::

## Related

- [Triggers overview](/explore-analyze/workflows/triggers.md): All trigger types.
- [Workflow authorization](/explore-analyze/workflows/authorization.md): Whose privileges event-driven workflows run with.
- [Pass data and handle errors](/explore-analyze/workflows/authoring-techniques/pass-data-handle-errors.md): Per-step `on-failure` strategies complement event-driven handlers.
- [Monitor workflow execution](/explore-analyze/workflows/authoring-techniques/monitor-workflows.md): See what triggered each run and inspect the event payload.
- [Cases steps](/explore-analyze/workflows/steps/cases.md): Open cases from your handler.
- [Review rule execution history](../../alerting/esql/rules/review-rule-execution-history.md): Inspect the rule executions these triggers fire on.
- [Connect workflows to {{alerting-v2-system}}](../../alerting/esql/workflows-alerting.md): Learn how action policies invoke workflows for alerts, and when to use lifecycle triggers instead.
- [Connect {{agent-builder}} agents and Elastic Workflows](/explore-analyze/ai-features/agent-builder/agents-and-workflows.md): Other ways to use agents and workflows together.
