---
navigation_title: Set field values with workflows
applies_to:
  serverless: ga
  stack: ga 9.5+
products:
  - id: kibana
  - id: security
  - id: observability
  - id: cloud-serverless
type: how-to
description: Use workflow steps to fill in, update, and clear the custom fields that case templates and the field library add to cases.
---

# Use workflows to set and update custom case field values [set-case-field-values]

Use a [workflow](/explore-analyze/workflows.md) to set a case's custom fields, such as a ticket number from an external system or the affected host from an alert. You can set the fields when the workflow creates a case, and update or clear them on existing cases, so you don't have to enter the values by hand.

:::{note}
To create or update cases, the workflow must run with the `All` privilege for **Cases** in the solution that owns the case, and [Workflow authorization](/explore-analyze/workflows/authorization.md) explains whose privileges it runs with.
:::

:::::{stepper}

::::{step} Define the fields
:anchor: case-field-values-define

A workflow can only fill in fields that already exist. Create them in the [field library](create-case-field-library.md) or in a [case template](create-case-templates.md).

A [global field](manage-case-templates.md#case-templates-field-library) is on every case in its solution, so a workflow can set it on any of those cases. A template field, including a reusable field that the template adds, is only on cases that use that template.
::::

::::{step} Find each field's storage key
:anchor: case-field-values-storage-keys

Workflow steps identify each field by its storage key, not by the label that appears on the case. The storage key is the `name` and `type` from the field's [field definition](yaml-template-schema-reference.md#case-templates-field-keys), joined by `_as_`. For example, the following field appears on the case as **Ticket number** and has the storage key `ticket_number_as_keyword`:

```yaml
name: ticket_number
label: Ticket number
control: INPUT_TEXT
type: keyword
```

Most field types store their values as `keyword`. Number fields use a numeric type, such as `integer` or `long`. Date picker fields use `date`, and Toggle fields use `boolean`, as in `escalated_as_boolean`.

If a global field and a template field have the same storage key, the global field's definition applies.
::::

::::{step} Add a step that sends the values
:anchor: case-field-values-add-step

Add the workflow step that matches your task, and pass each value under its storage key:

* To [create a case](custom-case-field-workflow-steps.md#case-field-values-create), use `cases.createCase`.
* To [create a case with the template's title and description](custom-case-field-workflow-steps.md#case-field-values-create-from-template), use `cases.createCaseFromTemplate`.
* To [update or clear values on an existing case](custom-case-field-workflow-steps.md#case-field-values-update), use `cases.setExtendedFields`, `cases.updateCase`, or `cases.updateCases`.
* {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` To [switch or remove a case's template](custom-case-field-workflow-steps.md#case-field-values-switch-template), use `cases.updateCase`.

### Format each value in the workflow step [case-field-values-formats]

In the workflow step, write each value as a string in the format that its field type expects. For each type's format, refer to [Field value formats](yaml-template-schema-reference.md#case-templates-field-value-formats).

How you write a value depends on where it comes from:

* **A fixed value:** Put quotes around numbers, `true`, `false`, and JSON arrays so YAML keeps them as strings. For example, write `"4287"` for a Number field and `'["phishing","malware"]'` for a Checkboxes field.
* **A value from the trigger or an earlier step:** Use a `{{ }}` expression in quotes, such as `"{{ steps.lookup_ticket.output.ticket_id }}"`. The expression passes the source text through unchanged, so the text must already match the field's format. For example, `High` fails for a Dropdown option of `high`.
* **A list from the trigger or an earlier step, for a Checkboxes or User selection field:** Add the `json` filter, such as `"{{ steps.classify.output.tactics | json }}"`. Without the filter, a list of options runs together, such as `phishingmalware`, and the Checkboxes value fails. A list of users becomes `[object Object]`, which {{kib}} saves in a User selection field without an error.

:::{important}
Don't use the type-preserving `${{ }}` syntax for field values. It can pass a number, `true` or `false`, or an array instead of a string, and the step fails. For both syntaxes, refer to [Templating engine](/explore-analyze/workflows/templating.md#workflows-template-syntax).
:::

::::

::::{step} Run the workflow and check the values
:anchor: case-field-values-check

[Run the workflow](/explore-analyze/workflows/authoring-techniques/manage-workflows.md#workflow-run), or let its trigger start it. Next, open the case and check the **Custom fields** section of the case details sidebar. The case's activity also lists each change with the field's label.

If the run fails at the cases step, or a value is missing from the case, refer to [Troubleshoot custom case fields set by workflows](troubleshoot-custom-case-fields.md).
::::

:::::
