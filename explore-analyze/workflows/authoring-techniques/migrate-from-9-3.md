---
navigation_title: Migrate workflows from 9.3 to 9.4
applies_to:
  stack: ga 9.4+
  serverless: ga
description: Port workflows from the 9.3 technical preview to 9.4 GA. Covers the Cases namespace migration, HTTP step configuration changes, and schedule minimum interval.
products:
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
---

# Migrate workflows from 9.3 to 9.4 [workflows-migrate-from-9-3]

9.4 brings a handful of breaking changes to the workflow schema and HTTP step runtime behavior. Existing 9.3 workflows continue to run in most cases: the deprecated step aliases still resolve, `timeout` auto-migrates on save, and sub-minute schedules auto-migrate when edited. However, deployments with restrictive outbound action connector hosts might need a Kibana configuration update for HTTP steps.

This guide is the side-by-side for the migrations every 9.3 workflow author needs.

## Summary

| Change | Old (9.3) | New (9.4) | What happens to existing workflows |
|---|---|---|---|
| Case management | `kibana.createCase`, `kibana.getCase`, `kibana.updateCase`, `kibana.addCaseComment`, and their `*DefaultSpace` aliases | `cases.createCase`, `cases.getCase`, `cases.updateCase`, `cases.addComment` (plus many new `cases.*` steps) | Deprecated aliases still work. New workflows must use `cases.*`. |
| Direct AI connector steps | `inference.*`, `bedrock.*`, `gen-ai.*`, `gemini.*` | [`ai.prompt`](/explore-analyze/workflows/steps/ai-steps.md#ai-prompt) (or `ai.classify`, `ai.summarize`, or `ai.agent`) | Deprecated steps still run. They don't appear in autocomplete or the **Actions menu**, and the YAML editor shows a deprecation warning on hover. |
| HTTP step `timeout` | Inside `with` | At the step top level (common field) | Existing workflows auto-migrate on save. |
| HTTP step allowed hosts | `workflowsExecutionEngine.http.allowedHosts` controlled workflow HTTP steps. The default was `["*"]`. | `xpack.actions.allowedHosts` controls HTTP steps because they now run through the Actions framework HTTP connector. | If `xpack.actions.allowedHosts` is unset, the default is still `["*"]`. If it is set restrictively, existing HTTP steps can fail until their target hosts are added. |
| Scheduled trigger interval minimum | Any duration | Minimum `1m` / `60s` | Sub-minute intervals auto-migrate to `1m` on first edit. |

## 1. Cases: `kibana.*` aliases to `cases.*` [workflows-migrate-cases]

Case management moved out of the `kibana.*` namespace into its own `cases.*` namespace, and its ID parameters use `snake_case`, such as `case_id` instead of `caseId`.

9.4 also adds many new case steps that have no 9.3 equivalent. Check [Cases action steps](/explore-analyze/workflows/steps/cases.md) for the complete catalog.

### Create a case

In 9.3, the step needed every field that the create case API requires, including `connector`, `settings`, and `tags`. `cases.createCase` requires only `title`, `description`, and `owner`. To attach an external connector, set the top-level `connector-id`.

```yaml
# Old (9.3 — deprecated alias still works)
- name: open_case
  type: kibana.createCaseDefaultSpace
  with:
    title: "Alert on host-1"
    description: "..."
    severity: "high"
    owner: "securitySolution"
    tags: []
    connector:
      id: "none"
      name: "none"
      type: ".none"
      fields: null
    settings:
      syncAlerts: true
```

```yaml
# New (9.4)
- name: open_case
  type: cases.createCase
  with:
    title: "Alert on host-1"
    description: "..."
    severity: "high"
    owner: "securitySolution"
```

### Fetch a case

```yaml
# Old
- type: kibana.getCaseDefaultSpace
  with:
    caseId: "abc-123"
```

```yaml
# New
- type: cases.getCase
  with:
    case_id: "abc-123"
```

The `caseId` parameter becomes `case_id`. Most `cases.*` parameters use `snake_case`, but some keep the `camelCase` of the Cases API, such as `perPage` and `sortField` in `cases.findCases`. Check each step's parameters in [Cases action steps](/explore-analyze/workflows/steps/cases.md).

### Update a case

In 9.3, `kibana.updateCaseDefaultSpace` took a `cases` array, and each entry needed the case's `id` and current `version`. The new `cases.updateCase` updates a single case. Pass the case's UUID in `case_id` and the field changes in a required `updates` object. `version` is optional. To update several cases, use [`cases.updateCases`](/explore-analyze/workflows/steps/cases.md#cases-updatecases).

```yaml
# Old
- type: kibana.updateCaseDefaultSpace
  with:
    cases:
      - id: "abc-123"
        version: "WzQ3LDFd"
        status: "closed"
        severity: "low"
```

```yaml
# New — fields go inside `updates`
- type: cases.updateCase
  with:
    case_id: "abc-123"
    updates:
      status: "closed"
      severity: "low"
```

For single-field changes, use the dedicated setters:

```yaml
- type: cases.setStatus
  with:
    case_id: "abc-123"
    status: "closed"
```

### Add a comment

In 9.3, a comment also needed `type: user` and the case `owner`. `cases.addComment` needs only the case UUID and the comment text.

```yaml
# Old
- type: kibana.addCaseCommentDefaultSpace
  with:
    caseId: "abc-123"
    type: "user"
    owner: "securitySolution"
    comment: "Analyst note"
```

```yaml
# New
- type: cases.addComment
  with:
    case_id: "abc-123"
    comment: "Analyst note"
```

## 2. HTTP step `timeout` relocation [workflows-migrate-http-timeout]

In 9.3, the `http` step accepted `timeout` inside `with`. In 9.4, `timeout` is a standard common step field at the step top level, alongside `if`, `foreach`, `on-failure`, and others.

```yaml
# Old
- type: http
  with:
    url: "https://example.com/webhook"
    timeout: "30s"
```

```yaml
# New
- type: http
  timeout: "30s"
  with:
    url: "https://example.com/webhook"
```

Existing workflows auto-migrate on save. New workflows must use the new shape.

## 3. HTTP step allowed hosts [workflows-migrate-http-allowed-hosts]

In 9.3, `type: http` steps without a `connector-id` used the workflow execution engine HTTP client and were controlled by `workflowsExecutionEngine.http.allowedHosts`.

In 9.4, those HTTP steps run through the Actions framework HTTP connector. As a result, outbound URLs are validated against [`xpack.actions.allowedHosts`](https://www.elastic.co/docs/reference/kibana/configuration-reference/alerting-settings#action-settings).

If `xpack.actions.allowedHosts` is not set, it defaults to `["*"]`, so all hosts are allowed. If your deployment sets a restrictive allowlist, add the hosts used by workflow HTTP steps:

```yaml
xpack.actions.allowedHosts: ["api.example.com", "hooks.example.net"]
```

To allow all outbound hosts:

```yaml
xpack.actions.allowedHosts: ["*"]
```

This setting applies to all action connectors, including connectors used by workflows. It does not apply to integrations, and it cannot currently be scoped per connector or per workflow.

For self-managed deployments, configure this in `kibana.yml` and restart Kibana. On Elastic Cloud Hosted, configure it in the deployment's Kibana user settings.

:::{note}
If an upgraded workflow HTTP step fails with an `unexpected error`, check whether the target host is blocked by `xpack.actions.allowedHosts`.
:::

## 4. Scheduled trigger minimum interval [workflows-migrate-scheduled]

9.3 accepted any `with.every` value on a scheduled trigger, including sub-minute intervals such as `30s`. 9.4 enforces a minimum of `1m` / `60s`.

```yaml
# Old (9.3 — accepted)
triggers:
  - type: scheduled
    with:
      every: "30s"
```

```yaml
# New (9.4 — rejected at save time)
triggers:
  - type: scheduled
    with:
      every: "1m"   # minimum
```

Existing 9.3 workflows with sub-minute intervals auto-migrate to `1m` when first edited.

:::{tip}
If `every: "30s"` was a proxy for reacting quickly to something, consider switching to an [alert trigger](/explore-analyze/workflows/triggers/alert-triggers.md) or an [event-driven trigger](/explore-analyze/workflows/triggers/event-driven-triggers.md). Scheduled polling is the slowest of the three trigger types.
:::

## What else is new in 9.4 [workflows-whats-new-9.4]

Beyond the breaking changes, 9.4 adds many capabilities that don't require you to change existing workflows but are available for new ones:

- **Workflows is enabled by default.** The `workflows:ui:enabled` advanced setting now defaults to `true` on deployments with the appropriate [subscription](https://www.elastic.co/pricing) in {{stack}} or [project feature tier](/deploy-manage/deploy/elastic-cloud/project-settings.md) in {{serverless-short}}.
- **`cases.*` steps.** Create, search, update, and delete cases, and manage their attachments and observables. To learn more, refer to [Cases action steps](/explore-analyze/workflows/steps/cases.md).
- **Composition (technical preview).** Call child workflows with typed inputs and outputs. To learn more, refer to [Composition steps](/explore-analyze/workflows/steps/composition.md).
- **Human-in-the-loop.** Pause a workflow and resume after a human provides input. To learn more, refer to [Human-in-the-loop](/explore-analyze/workflows/authoring-techniques/human-in-the-loop.md).
- **Event-driven triggers.** React to other workflow failures. To learn more, refer to [Event-driven triggers](/explore-analyze/workflows/triggers/event-driven-triggers.md).
- **`while` and `switch` flow control.** Even more control over workflow logic. To learn more, refer to [Flow control steps](/explore-analyze/workflows/steps/flow-control-steps.md).
- **Expanded AI steps.** `ai.classify` and `ai.summarize` join `ai.prompt` and `ai.agent`. To learn more, refer to [AI steps](/explore-analyze/workflows/steps/ai-steps.md).
- **Data transformation steps.** 11 `data.*` steps for inline data work: filter, map, aggregate, parse JSON, regex extract, and more. To learn more, refer to [Data action steps](/explore-analyze/workflows/steps/data.md).

## `inputs` schema change in 9.5 [workflows-migrate-inputs-9-5]

```{applies_to}
stack: ga 9.5+
serverless: ga
```

On stack 9.5+, `inputs` is defined under the `manual` trigger instead of at the workflow root. On serverless, this is already the required form. The reference form `{{ inputs.<name> }}` is the same in either placement, and only the declaration moves.

Existing workflows continue to run with `inputs` at the root, but new workflows can't be enabled with the root-level form. The {{kib}} editor flags root-level `inputs` as an error even though the engine still accepts it.

```yaml
# Old (9.4 — also works on 9.5+ and serverless for existing workflows)
inputs:
  - name: alert_id
    type: string
    required: true

triggers:
  - type: manual
```

```yaml
# New (9.5+ and serverless)
triggers:
  - type: manual
    inputs:
      - name: alert_id
        type: string
        required: true
```

Refer to [Workflow anatomy: `inputs`](/explore-analyze/workflows/authoring-techniques/anatomy.md#workflows-anatomy-inputs) for the full reference with both forms.

## Related

- [Cases action steps](/explore-analyze/workflows/steps/cases.md): Complete `cases.*` reference.
- [Flow control steps](/explore-analyze/workflows/steps/flow-control-steps.md): `while`, `switch`, and the other flow-control types added in 9.4.
- [Scheduled triggers](/explore-analyze/workflows/triggers/scheduled-triggers.md): Trigger configuration reference.
