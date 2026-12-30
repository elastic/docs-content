---
applies_to:
  stack: preview 9.3, ga 9.4+
  serverless: ga
description: Start Elastic workflows on demand with manual triggers from the Workflows UI, the API, or Run workflow actions on alerts, events, and cases. Define input parameters and read the data each run gets.
products:
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
---

# Manual triggers

Manual triggers run workflows on-demand through the UI or API. They require explicit user action to start a workflow. Use manual triggers for testing, one-off tasks, administrative actions, or workflows that require a human decision to start.

To define a manual trigger, use the following syntax:

```yaml
triggers:
  - type: manual
```

This allows you to run a workflow manually by:

* Clicking **Run** in the Workflows UI
* Calling the workflow execution API, either directly or from an external system
* Selecting **Run workflow** on {{elastic-sec}} alerts or events, or on cases. For the data these runs get, refer to [Data from Run workflow actions](#manual-triggers-run-workflow-data).

## Authorization

The privileges used for each manual run depend on whether the workflow has an assigned service account:

* **No service account assigned (default):** The run uses the privileges of the user who starts it.
* {applies_to}`stack: ga 9.6+` **Service account assigned:** The run uses the privileges of that account.

For details, refer to [](/explore-analyze/workflows/authorization.md).

## Input parameters

Manual triggers can accept input parameters, which you can reference in any step. When you define inputs at the workflow level, users are prompted to provide values when they run the workflow. 

:::{tip}
Refer to [](/explore-analyze/workflows/authoring-techniques/pass-data-handle-errors.md#workflows-constants-or-inputs) to learn when to use inputs or constants in workflows.
:::


```yaml
name: Manual Processing Workflow
inputs:
  - name: environment
    type: string
    required: true
    default: "staging"
    description: "Target environment for processing"
  
  - name: batchSize
    type: number
    required: false
    default: 100
    description: "Number of records to process"
  
  - name: dryRun
    type: boolean
    required: false
    default: true
    description: "Run in test mode without making changes"

triggers:
  - type: manual

steps:
  - name: validateInputs
    type: console
    with:
      message: |
        Starting workflow with:
        - Environment: {{ inputs.environment }}
        - Batch Size: {{ inputs.batchSize }}
        - Dry Run: {{ inputs.dryRun }}
```

## Data from Run workflow actions [manual-triggers-run-workflow-data]

```{applies_to}
stack: ga 9.4+
serverless: ga
```

When you use **Run workflow** on {{elastic-sec}} alerts or events, or on cases, the workflow receives the items you selected in `event`. Your steps can act on them directly, without asking for inputs.

| Run on | `event` contains |
|---|---|
| {{elastic-sec}} alerts | `alerts`: The selected alerts, each with `_id`, `_index`, and the alert's fields as nested objects.<br>`rule`: The `id`, `name`, `tags`, `consumer`, `producer`, and `ruleTypeId` of the rule that created the alerts. If the alerts come from more than one rule, `rule` describes only one of them.<br>`spaceId`: The space the alerts are in. |
| {{elastic-sec}} events {applies_to}`stack: ga 9.6+` | `triggerType`: Always `document`.<br>`documents`: The selected events, each with `_id`, `_index`, and every mapped field as a dotted name with an array value, such as `"host.name": ["web-01"]`. |
| Cases {applies_to}`stack: ga 9.6+` | `caseIds`: The selected cases' IDs. |
| Observables in a case {applies_to}`stack: ga 9.6+` | `caseIds`: The case's ID.<br>`observableIds`: The selected observables' IDs.<br>`observableTypeKeys`: Each observable's type key, in the same order as `observableIds`. |
| Alerts or events in a case {applies_to}`stack: ga 9.6+` | The fields for {{elastic-sec}} alerts or events, plus `caseIds` with the case's ID. |

{applies_to}`stack: ga 9.6+` `event` doesn't include observable values. To read them, add a [`cases.getCase`](/explore-analyze/workflows/steps/cases.md#cases-getcase) step and look up each ID from `observableIds`.

{applies_to}`stack: ga 9.6+` To read a dotted event field, use bracket notation, such as `{{ event.documents[0]['host.name'][0] }}`. Events include runtime fields defined in the index mappings, but not runtime fields defined only in a data view.

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` {{kib}} reads the selected alerts and events with the privileges of the user who runs the workflow. It leaves out deleted items and items that the user can't read, and the run fails only if it can't read any of them. A run can include up to 500 alerts or events.

:::{note}
:applies_to: stack: ga 9.4-9.5
The data for events depends on where you start the run. From the alert details flyout, the workflow gets each event's raw `_source`, with nested objects such as `host: { name: "web-01" }`. After an upgrade, every entry point sends dotted field names with array values, so update workflows that read event fields through nested objects to read dotted names, such as `['host.name']`.
:::
