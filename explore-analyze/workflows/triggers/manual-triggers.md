---
applies_to:
  stack: preview 9.3, ga 9.4+
  serverless: ga
description: Understand manual triggers and how to create and configure them.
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


:::{include} /explore-analyze/workflows/_snippets/inputs-location-by-version.md
:::

::::{applies-switch}

:::{applies-item} { stack: ga 9.5+, serverless: ga }
```yaml
name: Manual Processing Workflow

triggers:
  - type: manual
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
:::

:::{applies-item} stack: preview 9.3, ga =9.4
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
:::

::::

