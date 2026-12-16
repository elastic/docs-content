---
navigation_title: Manage detection rules at scale
applies_to:
  stack: preview 9.3, ga 9.4+
  serverless: ga
description: Use workflows to audit rule health, surface rule errors, and automate rule operations across large detection rule sets in Elastic Security.
products:
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
---

# Manage detection rules at scale [workflows-manage-detection-rules]

Teams that run large sets of detection rules (prebuilt, custom, or both) have recurring operational work. Rules need to be audited for health, errors need to be surfaced quickly, coverage needs to be tracked against a framework, and status often needs to flow back to an external tracker.

Use workflows to automate these rule-operations tasks. Workflows can query detection engine APIs on a schedule, post summaries to a chat channel, index results for dashboarding, or open a ticket when something is wrong, all using existing workflow building blocks.

{applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` To enable or disable rules from a workflow, prefer the named [`security.enableRule`](/explore-analyze/workflows/steps/detection-rules.md#security-enablerule) and [`security.disableRule`](/explore-analyze/workflows/steps/detection-rules.md#security-disablerule) steps over a generic `kibana.request` call to the detection engine `_bulk_action` API.

## What you can automate [workflows-rule-ops-patterns]

The following patterns combine [scheduled triggers](/explore-analyze/workflows/triggers/scheduled-triggers.md) with named [Detection rules action steps](/explore-analyze/workflows/steps/detection-rules.md) and [{{kib}} request actions](/explore-analyze/workflows/steps/kibana.md#kibana-request) to drive rule-operations work:

- **Audit rule health on a schedule.** A scheduled workflow queries the detection engine API for rule status, filters for rules in an error or disabled state, and publishes a daily summary.
- {applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` **Enable or disable rules by ID or query.** Use `security.enableRule` / `security.disableRule` to change rule state with schema-validated inputs and partial-failure reporting, instead of hand-writing a bulk-action request.
- {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` **Add exceptions to rules.** Use [`security.createRuleException`](/explore-analyze/workflows/steps/exceptions.md#security-createruleexception) to add an exception to one rule, or [`security.createExceptionListItem`](/explore-analyze/workflows/steps/exceptions.md#security-createexceptionlistitem) to add an item to a shared exception list, instead of calling the exceptions APIs with `kibana.request`.
- **Surface rule errors.** Use [`if` steps](/explore-analyze/workflows/steps/if.md) to branch on rule status and send a targeted notification when the failing rule is business-critical.
- **Report on coverage.** Use [`foreach` steps](/explore-analyze/workflows/steps/foreach.md) to iterate over rules, group by tag or framework mapping, and index the result to an {{es}} index for dashboard visualization.
- **Sync rule status to external systems.** Use [HTTP actions](/explore-analyze/workflows/steps/external-systems-apps.md) to mirror rule status into an external tracker, or post to Slack or PagerDuty when a rule crosses a threshold.

## How-to guides [workflows-rule-ops-how-tos]

Step-by-step guides for rule-operations workflows:

- [Run detection rules on demand](/explore-analyze/workflows/use-cases/security/manage-detection-rules/run-rules-on-demand.md): Manually re-run one or more detection rules over a configurable time range. Useful for gap-filling, post-incident review, and scheduled rule-health checks.

## Learn more

- [Detection rules action steps](/explore-analyze/workflows/steps/detection-rules.md): Enable or disable detection rules with `security.enableRule` and `security.disableRule`.
- [Scheduled triggers](/explore-analyze/workflows/triggers/scheduled-triggers.md): Run workflows on a cron-like schedule.
- [{{kib}} action steps](/explore-analyze/workflows/steps/kibana.md): Reference for generic {{kib}} API requests.
- [Foreach step](/explore-analyze/workflows/steps/foreach.md): Iterate over arrays returned by API calls.
- [Detection rule concepts](/solutions/security/detect-and-alert/detection-rule-concepts.md): Background on how detection rules work.
