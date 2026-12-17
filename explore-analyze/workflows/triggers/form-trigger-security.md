---
navigation_title: Secure form links
applies_to:
  stack: preview 9.7+
  serverless: unavailable
description: Understand what a shared workflow form link allows, how to limit the impact of a leaked link, and how to trace and stop form submissions.
products:
  - id: kibana
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
---

# Secure form links [workflows-form-security]

A [form trigger](/explore-analyze/workflows/triggers/form-triggers.md) adds a public entry point to a workflow. Anyone who has the form link can submit the form without a {{kib}} login, and each submission runs the workflow as its service account. This page explains what that allows and what to check before you share a link.

## Treat the link as a password [workflows-form-security-link]

The secret in the link is the only credential. {{kib}} doesn't ask the visitor to log in and doesn't check who they are.

* Share the link only with the people who need it.
* The link can appear in browser history, proxy and load balancer logs, {{kib}} server logs, and tracing tools. Anyone who can read those records can submit the form. The link opens only its own form and grants no other access to {{kib}}.
* If you think the link leaked, open **Share form** and rotate it. The old link stops working at once. Then share the new link.
* To stop all submissions, turn off **Accept submissions** or unpublish the form.
* Links don't expire. A link stays valid until someone rotates it, unpublishes the form, or removes the form trigger.

## Know who runs the workflow [workflows-form-security-identity]

A form run uses the privileges of the workflow's service account, never the visitor's. The run records the service account, not the person who submitted the form.

* **Give the service account only the privileges the workflow needs.** Do the same for the connectors that the workflow uses. Anyone with the link can use all of these privileges through the workflow.
* **Don't use a form for decisions that need a verified person**, such as access grants or production change approvals. A form can't prove who submitted it. Use an authenticated step instead, such as a [`waitForApproval`](/explore-analyze/workflows/steps/wait-for-approval.md) step that a {{kib}} user resolves.
* **A link always runs the latest saved workflow.** Later changes to the workflow, its child workflows, the service account's roles, or its connectors apply to links you already shared. Review the whole chain when you change any part of it.

## Treat submitted values as untrusted [workflows-form-security-inputs]

A form lets anyone supply values to every step that reads `form.inputs`. This includes child workflows, connectors, queries, and AI steps. You are responsible for what those values can reach.

* Constrain sensitive values in the step that uses them. For example, use fixed recipients instead of a recipient from the form, and pass form values to {{esql}} queries as parameters instead of in the query text.
* For AI steps, the agent's tools and pre-approved actions decide what a submitted prompt can do. Give the agent only the tools the workflow needs.
* {{kib}} checks each submission against the form fields and never evaluates templates in submitted values. These checks don't make a value safe for every step.

## Keep sensitive data out [workflows-form-security-data]

* **Everything in the form is public.** Anyone with the link can read the title, description, field labels, help text, placeholders, and most defaults. {{kib}} doesn't send the defaults of password fields, but don't rely on that. Keep private information out of the form.
* **Submitted values are stored.** {{kib}} saves them in the run's execution record. Users who can read workflow executions can see them. Don't collect data that the workflow doesn't need.
* **Don't ask for passwords or other credentials.** Every form shows a fixed [phishing notice](/explore-analyze/workflows/triggers/form-triggers.md#workflows-form-triggers-visitor) that tells visitors not to send them.

## Limit the load [workflows-form-security-limits]

{{kib}} limits form requests before it starts a run. A visitor who goes over a limit gets an error and can try again later. The following `kibana.yml` settings control the limits:

| Setting | Default | Description |
|---|---|---|
| `workflowsManagement.forms.rateLimit.submissions.limit` | `60` | The number of submission attempts each form accepts per window. Only attempts with a valid link count, including attempts with field values that aren't valid. |
| `workflowsManagement.forms.rateLimit.submissions.window` | `1m` | The length of the window, from `1s` to `1h`. |
| `workflowsManagement.forms.admission.maxInFlight` | `50` | The number of form requests that {{kib}} handles at the same time, for all forms. |
| `workflowsManagement.forms.admission.maxInFlightPerForm` | `10` | The number of requests that {{kib}} handles at the same time for one form. Must not be more than `maxInFlight`. |

Keep the following in mind:

* Each {{kib}} instance counts on its own, and a restart resets the counts. With several instances, the total allowance is the limit multiplied by the number of instances.
* There is no limit per visitor. `maxInFlight` is shared by all forms, and the other limits apply per form. A visitor who sends many requests can use up the allowance for everyone.
* The limits don't cap the work that the runs do. Set [`settings.concurrency`](/explore-analyze/workflows/authoring-techniques/settings.md#workflows-settings-concurrency) on form workflows to limit the runs, connector calls, and cost. Concurrency limits the runs that work at the same time, not the number of submissions. A run that the concurrency setting skips still creates an execution record.

## Trace submissions in the audit log [workflows-form-security-audit]

The run doesn't store details about the visitor. To trace submissions, turn on [{{kib}} audit logging](/deploy-manage/monitor/stack-audit-logging/configuring-audit-logs.md). {{kib}} then writes these events:

| Event action | When |
|---|---|
| `workflow_form_view` | A visitor loads the form, or opens a link that doesn't work. |
| `workflow_form_submit` | A visitor submits the form. A successful event includes the ID of the run. |
| `workflow_form_link_read` | A {{kib}} user gets the form link, for example when they open the workflow or **Share form**. |
| `workflow_form_secret_rotate` | A user rotates the link. |
| `workflow_form_access_change` | A user or {{kib}} publishes or unpublishes the form. |
| `workflow_form_enabled_change` | A user turns **Accept submissions** on or off. |
| `workflow_form_create` | {{kib}} creates a form for a new form trigger. |
| `workflow_form_retire` | {{kib}} deletes a form, for example after someone removes the form trigger. |

Visitor events include the client IP address and the user agent. The IP address is the address that connected to {{kib}}, often a proxy. It doesn't identify a person.

{{kib}} writes an event for each form load, each submission, and each request with a wrong link. To drop noisy events, use [`xpack.security.audit.ignore_filters`](kibana://reference/configuration-reference/security-settings.md#audit-logging-ignore-filters). For example, to skip successful form loads:

```yaml
xpack.security.audit.ignore_filters:
  - actions: [workflow_form_view]
    outcomes: [success]
```

## Stop submissions [workflows-form-security-stop]

You can stop one form or all forms:

* **One form:** In **Share form**, turn off **Accept submissions** or unpublish the form. To stop a leaked link but keep the form, rotate the link.
* **All forms:** Refer to [Turn off all forms](#workflows-form-security-kill-switch).

Stopping a form blocks new submissions only. Runs that already started continue. To stop them, cancel them from the execution view.

### Turn off all forms [workflows-form-security-kill-switch]

An administrator can take every form in the deployment offline at once. Go to **Stack Management** → **Advanced settings**, open the **Global settings** tab, and turn off **Workflow forms** (`workflows:forms:enabled`, on by default). The change applies to the next request, without a restart. Forms keep their links and come back online when you turn the setting on again.

This setting is available only when `workflowsManagement.forms.enabled` is `true`.
