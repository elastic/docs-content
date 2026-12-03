---
navigation_title: Add conditions
applies_to:
  stack: ga 9.4+
  serverless: ga
description: Run workflows only for matching events, skip or branch steps, repeat steps, and filter data with KQL conditions in Elastic Workflows. Find where each condition goes and what limits apply.
products:
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
---

# Add conditions to workflows [workflows-conditions]

Conditions decide what a workflow does with the data it receives. With conditions, a workflow runs only for matching events, skips or branches between steps, repeats steps while a check is true, and keeps only the array items that match. Learn where to add each kind of condition, how to write it in KQL, and which length limits apply.

## Decide where to add a condition [workflows-conditions-where]

| To | Add the condition to | It can check |
|---|---|---|
| {applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+, preview =9.4` Run the workflow only for some events | The trigger's `on.condition` | The fields of the trigger's event, such as `event.workflow.name` |
| Run or skip one step | The step's [`if`](/explore-analyze/workflows/steps/if.md#workflows-step-level-if) parameter | The workflow's data, such as `inputs`, `consts`, `event`, and the output of earlier steps |
| Run one set of steps or another | An [`if`](/explore-analyze/workflows/steps/if.md) step's `condition` | The workflow's data |
| Repeat steps while something is true | A [`while`](/explore-analyze/workflows/steps/while.md) step's `condition` | The workflow's data, after each iteration |
| Keep or find the items in an array that match | A [`data.filter`](/explore-analyze/workflows/steps/data.md#data-filter) or [`data.find`](/explore-analyze/workflows/steps/data.md#data-find) step's `condition` | Each item, as `item`, and its position, as `index` |

## Filter which events trigger a workflow [workflows-conditions-trigger-events]

```{applies_to}
serverless: ga
stack: ga 9.5+, preview =9.4
```

To run a workflow only for some events, add a KQL query to the trigger's `on.condition`. The query can use any field in the trigger's event, with the `event.` prefix. Without a condition, the workflow runs for every event.

For example, to run the workflow only when a specific workflow fails:

```yaml
triggers:
  - type: workflows.failed
    on:
      condition: "event.workflow.name : 'ops--rollback-deployment'"
```

{{kib}} checks the condition as written, so it can't include `{{ }}` templating. If {{kib}} can't evaluate the query, the workflow doesn't run for that event, and {{kib}} logs a warning in its server log.

To find the fields that each trigger's event includes, refer to [Event-driven triggers](/explore-analyze/workflows/triggers/event-driven-triggers.md).

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+` To check a condition against a real event before you turn the workflow on, refer to [Test a workflow with a real event](/explore-analyze/workflows/triggers/event-driven-triggers.md#event-driven-triggers-test).

## Add conditions to steps [workflows-conditions-steps]

Unlike trigger conditions, step conditions can include `{{ }}` values in their KQL. `if` and `while` conditions can also be a `${{ }}` expression that evaluates to a boolean. For how each step uses its condition, refer to these pages:

- [`if` step](/explore-analyze/workflows/steps/flow-control-steps.md#if) and [step-level `if`](/explore-analyze/workflows/steps/if.md#workflows-step-level-if): Branch between two sets of steps, or skip a single step.
- [`while` step](/explore-analyze/workflows/steps/flow-control-steps.md#while): Repeat steps while the condition is true. {{kib}} checks the condition after each iteration, so the steps always run at least once.
- [`data.filter` and `data.find` steps](/explore-analyze/workflows/steps/data.md#data-filter): Keep or find the items in an array that match the condition.

## Write a KQL condition [workflows-conditions-kql]

Every kind of condition accepts a KQL query. The `if` and `while` conditions also accept a `${{ }}` expression that evaluates to true or false. In KQL, use `:` for equality, as in `event.status: "closed"`. For the operators that workflows support, such as ranges, wildcards, and `and`, `or`, and `not`, refer to [Supported KQL features](/explore-analyze/workflows/steps/if.md#supported-kql-features).

:::{note}
Put quotes around the whole condition, because YAML otherwise reads the `:` in KQL as the beginning of a new key. If the condition contains double quotes, use single quotes around it, as in `condition: 'event.workflow.name: "ops--rollback-deployment"'`.
:::

## Condition length limits [workflows-conditions-limits]

The maximum length of a condition depends on where you add it:

| Condition | Maximum length |
|---|---|
| Trigger `on.condition` | Varies by deployment and version: <br> {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` 2,000 characters <br> {applies_to}`stack: ga =9.5, preview =9.4` No limit |
| Step-level `if` and the `if` step's `condition` | 2,000 characters. To work around the limit, refer to [Use a condition longer than 2,000 characters](/explore-analyze/workflows/steps/if.md#workflows-step-level-if-condition-length). |
| `while`, `data.filter`, and `data.find` conditions | No limit |