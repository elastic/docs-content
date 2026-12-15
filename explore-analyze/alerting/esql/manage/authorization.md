---
navigation_title: Authorization
applies_to:
  stack: ga 9.6+
  serverless:
    observability: ga
products:
  - id: kibana
  - id: cloud-serverless
description: "Learn which credentials authorize rule, action policy, and workflow runs, and how to diagnose and resolve authorization errors."
---

# Rule, action policy, and workflow authorization [experimental-alerting-authorization]

{{alerting-v2-system}} authorizes rules, action policies, and workflows with different credentials. Knowing which credential applies to each operation helps you diagnose authorization errors and keep credentials current.

## Which key authorizes each operation [key-per-operation]

The type of operation determines which credential authorizes it.

| Operation | How it's authorized |
|---|---|
| Rule runs | The rule runs with an API key based on the credentials of the user who created the rule, last enabled it, or last rotated its key. The key determines what data the rule can query, and editing the rule doesn't replace it. The key is an {{es}} API key, except in {{serverless-short}} where it is an {{ecloud}} API key. To learn how each key type handles role changes, refer to [Which type of API key a rule uses](#rule-api-key-type). To replace the key with one based on your credentials, refer to [Rotate a rule's API key](../rules/view-manage-rules.md#rotate-rule-api-key). |
| Action policy evaluates and dispatches | Uses different credentials at different phases. Refer to [How action policies authorize a workflow run](#action-policy-workflow-keys). |
| Workflow steps run | The workflow runs with the action policy's API key, so its steps can do only what that key's privileges allow. If the workflow runs as a [service account](/explore-analyze/workflows/authoring-techniques/run-workflow-as-service-account.md), its steps use that account's privileges instead. |

## Which type of API key a rule uses [rule-api-key-type]

Rules run with an [{{es}} API key](/deploy-manage/api-keys/elasticsearch-api-keys.md), except in {{serverless-short}}, where they run with an [{{ecloud}} API key](/deploy-manage/api-keys/elastic-cloud-api-keys.md). A rule's key owner is the user who created the rule, last enabled it, or last rotated its key. Each key type records the key owner's access differently, so the same role change affects a rule differently depending on its key type.

If you create or enable a rule through the {{kib}} API while authenticated with your own API key, {{kib}} creates a separate key for the rule instead of reusing yours.

::::{applies-switch}
:::{applies-item} serverless: ga
A rule's {{ecloud}} API key records the key owner's roles at the time {{kib}} creates the key, but not the privileges those roles grant. Each time the rule runs, it uses the current privileges of those roles.

The following table shows how common role changes affect the rule and what to do:

| Change | Effect on the rule | What to do |
|---|---|---|
| An administrator edits one of the recorded roles | The rule uses the updated privileges on its next run. | You don't need to do anything. |
| An administrator assigns the key owner a new role | The rule doesn't get the new role's privileges. | [Rotate the rule's API key](../rules/view-manage-rules.md#rotate-rule-api-key) as a user who has the new role. |
| An administrator deletes a custom role that the key recorded | The rule loses that role's privileges and might fail. | Rotate the rule's API key as a user who has the privileges the rule needs. |
| The key owner leaves your organization | The rule keeps running with the recorded roles. | To stop the rule from using those roles, rotate the rule's API key as a different user. |

For example, you create a rule while you have the `logs-reader` custom role, which can read `logs-*`. Later, you edit the rule's query to include `metrics-*`. If an administrator adds `metrics-*` to `logs-reader`, the rule can query `metrics-*` on its next run. If the administrator gives you a separate `metrics-reader` role instead, the rule can't query `metrics-*` until you rotate its API key.
:::

:::{applies-item} stack: ga 9.6+
A rule's {{es}} API key records a snapshot of the key owner's privileges when {{kib}} creates the key. The snapshot doesn't change after that, so later role changes don't affect the rule.

The following table shows how common role changes affect the rule and what to do:

| Change | Effect on the rule | What to do |
|---|---|---|
| An administrator gives the key owner more privileges by editing a role or assigning a new one | The rule doesn't get the new privileges. | [Rotate the rule's API key](../rules/view-manage-rules.md#rotate-rule-api-key) as a user who has them. |
| An administrator takes privileges away from the key owner by editing a role, deleting a role, or removing a role assignment | The rule keeps running with the privileges in the snapshot. | To remove that access from the rule, rotate the rule's API key as a user who has only the access the rule needs. |

For example, you create a rule while your role can read `logs-*`. Later, an administrator adds `metrics-*` to that role, and you edit the rule's query to include `metrics-*`. The rule still can't query `metrics-*`, because its key keeps the privileges you had when {{kib}} created the key. After you rotate the rule's API key, the rule can query both.
:::
::::

## How action policies authorize a workflow run [action-policy-workflow-keys]

Authorizing a workflow run happens in three steps, and each step uses a different credential:

1. The action policy checks alerts against its match conditions. This step runs as an internal system process and doesn't use a stored credential.
2. Once a match is found, the policy schedules the workflow using its own stored API key, captured from the user who last saved the policy.
3. The workflow runs its steps with that same policy key, so the steps can do only what the key's privileges allow. If the workflow runs as a [service account](/explore-analyze/workflows/authoring-techniques/run-workflow-as-service-account.md), its steps use that account's privileges instead, and the policy's key only schedules the run. Refer to [How steps use the execution identity](/explore-analyze/workflows/authorization.md#workflows-authorization-scope) for how this identity applies across a workflow's steps.

Anyone who can edit a destination workflow that doesn't run as a service account can make its steps do anything the policy's key allows. To limit what a changed workflow can reach, save action policies as a user who has only the privileges their workflows need, not as an administrator.

### When an action policy gets a new API key [action-policy-api-key-changes]

When you create or update an action policy, in the UI or through the API, the policy gets a new API key based on your credentials. This happens even if you change only the policy's description. Enabling, disabling, snoozing, or unsnoozing the policy keeps its current key.

If you call the API with an {{es}} API key, the policy's new key is that same key. The policy stores it instead of creating its own, unlike a [rule](#rule-api-key-type). {{kib}} doesn't invalidate your key when the policy gets a new one later. If you invalidate the key yourself while the policy still uses it, the policy fails with `schedule_error` until someone saves it again.

{applies_to}`serverless: { observability: ga }` An {{ecloud}} API key can't create or update an action policy, or rotate its key. The request returns a `400` error. To make these changes through the API, authenticate with an {{es}} API key for the project or with your user credentials.

## Check and fix authorization errors [check-and-fix-errors]

The following authorization errors can cause a rule to fail or prevent an action policy from invoking a workflow. If a workflow produces authorization errors, refer to [Workflow authorization](/explore-analyze/workflows/authorization.md#workflows-authorization-troubleshoot).

| Error type | Cause | Where it appears | How to resolve it |
|---|---|---|---|
| Insufficient privileges | The API key doesn't have the privileges required to query the rule's target data. | Rule execution history shows the run as failed. | [Rotate the rule's API key](../rules/view-manage-rules.md#rotate-rule-api-key) as a user who has the required index privileges, or have that user disable the rule and enable it again. Saving the rule doesn't replace its key. |
| Stale or not valid API key | The stored key is no longer valid, for example because an administrator deleted it. | An API key error in rule execution history. | [Rotate the rule's API key](../rules/view-manage-rules.md#rotate-rule-api-key), or disable the rule and enable it again. Saving the rule doesn't replace its key. |
| Action policy's API key is missing or not valid | The action policy has no stored API key (`missing_api_key`), or its stored key was deleted or changed (`schedule_error`). The policy can't schedule the workflow, so the workflow doesn't run. | The **Action policies** tab of the [execution history](../action-policies/review-action-policy-execution-history.md) shows the run as **Failed**, with the failure reason. | Save the action policy again to refresh its stored API key. |
| Action policy's API key lacks the privileges the workflow needs | The action policy schedules the workflow, but its API key doesn't have the privileges the workflow's steps need, so the steps fail. | The workflow run fails at the affected steps. To confirm which credentials a run used, refer to [Workflow authorization](/explore-analyze/workflows/authorization.md#workflows-authorization-audit). | Save the action policy as a user who has the privileges the workflow needs, or update that user's role and save again. |
| {applies_to}`serverless: { observability: preview }` {applies_to}`stack: preview 9.6+` Action policy's API key can't run a private workflow | The workflow is private, and the user who last saved the action policy either has no access to it (`workflow_not_found`) or has only **Viewer** access (`schedule_error`, with the message `You do not have permission to execute this workflow.`). | The **Action policies** tab of the [execution history](../action-policies/review-action-policy-execution-history.md) shows the run as **Failed**, with the failure reason. | Give that user **Executor** or **Editor** access to the workflow, or save the action policy as a user who already has that access. |
