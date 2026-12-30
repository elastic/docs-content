---
navigation_title: Monitor workflow execution
applies_to:
  stack: preview 9.3, ga 9.4+
  serverless: ga
description: Track workflow runs in real time, review execution history, and troubleshoot workflow failures in Kibana.
products:
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
---

# Monitor workflow execution [workflows-monitor-troubleshoot]

After you run a workflow, you can track its progress in real time, review past executions, and diagnose any failures. This page explains how to use the execution panel and logs on the **Executions tab** to understand what happened during a workflow run.

::::{admonition} Requirements
To use workflows, you must turn on the feature and ensure your role has the appropriate privileges. Refer to [](/explore-analyze/workflows/get-started/setup.md) for more information.

You must also have the appropriate subscription. Refer to the subscription page for [Elastic Cloud](https://www.elastic.co/subscriptions/cloud) and [Elastic Stack/self-managed](https://www.elastic.co/subscriptions) for the breakdown of available features and their associated subscription tiers.
::::

## Execution-based billing [workflows-execution-billing]

```{applies_to}
stack: ga 9.5+
deployment:
  ech: ga
```

On {{ech}}, [workflows](/explore-analyze/workflows.md) is billed based on workflow executions. Each workflow run counts as one execution, including runs that fail, are canceled, or time out. Runs skipped by concurrency controls are not metered.

The first 10,000 workflow executions across the {{ech}} deployments in an {{ecloud}} organization each month are included. Additional executions are billed according to the published amounts.

When a workflow invokes an agent, the {{agent-builder}} execution is metered separately. Refer to the [Hosted add-ons pricing table](https://cloud.elastic.co/cloud-pricing-table?productType=stack_hosted&group=addons&dimension=executions) for current billing amounts.

This billing model doesn't apply to {{ech}} [FedRAMP authorized Cloud offerings](/deploy-manage/deploy/elastic-cloud/fedramp.md), which remain under promotional pricing.

## Monitor execution [workflows-monitor-execution]

When a workflow runs, the execution panel displays:

- **Real-time logs**: Each step appears as it executes.
- **Status indicators**: Green indicates success and red represents failure.
- **Timestamps**: The duration of each step.
- **Expandable details**: Click any step to examine details such as input parameters, output data, and execution timelines.

## See what triggered a run [workflows-execution-trigger-source]

```{applies_to}
stack: ga 9.5+
serverless: ga
```

Every execution begins with a trigger entry that shows how the run started, such as a manual run, a schedule, an alert, or an event. Expand this entry to see the input the workflow received, including the full event payload for [event-driven](/explore-analyze/workflows/triggers/event-driven-triggers.md) runs. This lets you trace an execution back to the event or action that started it, which is especially useful when workflows react to one another through event-driven triggers.

{applies_to}`stack: ga 9.6+` For workflows assigned to a service account, **Started by** or **Triggered by** (depending on your {{stack}} version) shows the identity associated with the start of the run, which can be a user or a service account. **Run as** shows the assigned service account used for authorization. For details, refer to [](/explore-analyze/workflows/authorization.md#workflows-authorization-audit).

## View execution history [workflows-execution-history]

To review past runs, select the **Executions** tab, then select each run to see detailed logs. Workflow runs can have the following statuses:

- **Pending**: The run hasn't started yet.
- **Queued**: The run is in the concurrency backlog waiting for a slot. For more information, refer to [Concurrency control](/explore-analyze/workflows/authoring-techniques/settings.md#workflows-settings-concurrency). {applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` 
- **Running**: The run is executing at least one step.
- **Waiting**: The run paused on a [`wait`](/explore-analyze/workflows/steps/wait.md) step, a [`waitForInput`](/explore-analyze/workflows/steps/wait-for-input.md) or [`waitForApproval`](/explore-analyze/workflows/steps/wait-for-approval.md) step, or while waiting for a child workflow to finish.
- **Success**: The run finished successfully.
- **Error**: The run stopped because a step failed and the workflow didn't recover.
- **Canceled**: The run was stopped before it finished.
- **Timed out**: The run exceeded its workflow timeout.
- **Skipped**: The run was discarded because another execution was already in flight.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.7+` When runs use a service account, the **Ran as** column shows which one. To list only those runs, select {icon}`filter` **Filter executions**, then set **Run as mode** to **Service account**. To narrow the list to one account, select it in the **Ran as** filter.

To start a new test run with data from a past execution, open the workflow in the editor and follow [Reuse data from a previous run](/explore-analyze/workflows/authoring-techniques/use-yaml-editor.md#workflows-supply-test-input-historical). After a run from the editor finishes, you can also click the **Run again** icon {icon}`refresh` in the execution panel to open the **Test workflow** dialog with that run already selected.

## Troubleshoot errors [workflows-troubleshoot-errors]

When a workflow fails, open the failed execution from the **Executions** tab, then find the step with the error indicator. Expand the step to view the error message and to learn more about the root cause, such the input that caused the failure. After fixing an error, save the workflow before running it again.  

Common issues that can cause failures:

| Issue | Cause | Solution |
|-------|-------|----------|
| Syntax error | Invalid YAML | Check indentation and formatting. |
| Step failed | Action error | Review step configuration and inputs. |
| Missing variable | Undefined reference | Verify variable names and data flow. |
