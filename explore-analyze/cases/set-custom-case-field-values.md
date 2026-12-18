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

Use a [workflow](/explore-analyze/workflows.md) to fill in a case's custom fields automatically, such as a ticket number from an external system or the affected host from an alert. A workflow can set the fields when it creates a case, and update or clear them on existing cases.

## Before you begin [set-case-field-values-prereqs]

* Your subscription must include workflows. Refer to [Set up Workflows](/explore-analyze/workflows/get-started/setup.md).
* To create and run the workflow, your role needs the [Workflows privileges](/explore-analyze/workflows/get-started/setup.md#workflows-role-access).
* To create custom fields, your role needs the **Manage templates** sub-feature privilege for **Cases**. Refer to [Control access to cases](control-case-access.md#give-manage-templates-access).
* The workflow must run with the `All` privilege for **Cases** in the case's solution. To learn whose privileges a workflow uses, refer to [Workflow authorization](/explore-analyze/workflows/authorization.md).

## Set custom field values from a workflow [set-case-field-values-steps]

:::::{stepper}

::::{step} Create the custom fields
:anchor: case-field-values-define

A workflow can only set fields that already exist on the case:

* To set a field on any case in a solution, create a [global field](manage-case-templates.md#case-templates-field-library) in the [field library](create-case-field-library.md).
* To set a field only on cases that use a certain template, add the field to that [case template](create-case-templates.md). You can define it in the template or add a reusable field from the field library.

:::{important}
If a required field has no default value, every step that creates a case with that field must set it, or the step fails. A required global field is on every case in its solution, so adding one can break existing workflows. To prevent this, give required fields a default value.
:::
::::

::::{step} Find each field's storage key
:anchor: case-field-values-storage-keys

Steps identify each field by its storage key, which joins the field's `name` and `type` with `_as_`. For example, the following field appears on the case as **Ticket number**, and its storage key is `ticket_number_as_keyword`:

```yaml
name: ticket_number
label: Ticket number
control: INPUT_TEXT
type: keyword
```

Steps use the storage key instead of the label because labels can change. The name and type of a field in the field library are permanent. If the name or type of a field that's defined only in a template changes, update the workflows that set it.

To find a field's storage key, use one of these methods:

* **In {{kib}}:** Open the field's YAML to find its `name` and `type`.
  * For a field in the field library, go to **Cases**, select **Templates** → **Field library**, open the field's actions menu, and select **Edit field definition**.
  * For a template field, edit the template on the **Templates** page, and find the field on the **Fields** tab. A field that uses `$ref` is defined in the field library.
* **With the {{kib}} API:** In the response, each field's `key` is its storage key.
  * For an existing case, use the [Get the fields applicable to an existing case]({{kib-apis}}operation/operation-getcaseapplicablefieldsdefaultspace) API.
  * For a new case, use the [Get the fields applicable to a case]({{kib-apis}}operation/operation-getapplicablefieldsdefaultspace) API. Set `owner` to the case's solution. If the case uses a template, also set `templateId`.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` If you're replacing the deprecated `cases.setCustomField` step or `customFields` parameters, refer to [Replace deprecated custom field steps and parameters](custom-case-field-workflow-steps.md#case-field-values-replace-custom-fields).
::::

::::{step} Add a cases step that sets the field values
:anchor: case-field-values-add-step

Add a cases step to the workflow, and pass each value under its storage key. Use the step that matches your task:

* To [create a case](custom-case-field-workflow-steps.md#case-field-values-create), use `cases.createCase`.
* To [create a case that uses a template's title and description](custom-case-field-workflow-steps.md#case-field-values-create-from-template), use `cases.createCaseFromTemplate`.
* To [update or clear field values on an existing case](custom-case-field-workflow-steps.md#case-field-values-update), use `cases.setExtendedFields`, `cases.updateCase`, or `cases.updateCases`.
* {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` To [switch or remove a case's template](custom-case-field-workflow-steps.md#case-field-values-switch-template), use `cases.updateCase` or `cases.updateCases`.

For example, the following workflow creates a case when a rule creates alerts. It sets two global fields in {{elastic-sec}}, the affected host (`affected_host_as_keyword`) and the number of alerts (`alert_count_as_integer`).

```yaml
name: Create a case for new alerts
enabled: true
triggers:
  - type: alert
steps:
  - name: create_case
    type: cases.createCase
    with:
      title: "{{ event.rule.name }} on {{ event.alerts[0].host.name }}"
      description: "Created by the alert response workflow."
      owner: "securitySolution"
      extended_fields:
        affected_host_as_keyword: "{{ event.alerts[0].host.name }}"
        alert_count_as_integer: "{{ event.alerts | size }}"
```

To run the workflow when the rule creates alerts, add the workflow as an action on the rule. Refer to [Alert triggers](/explore-analyze/workflows/triggers/alert-triggers.md#workflows-alert-trigger-setup).
::::

::::{step} Format each field value
:anchor: case-field-values-formats

{{kib}} stores field values as strings, so write each value as a string in the format for its field type. For each format, refer to [Field value formats](yaml-template-schema-reference.md#case-templates-field-value-formats).

How you write a value depends on where it comes from:

* **A fixed value:** Put quotes around numbers, `true`, `false`, and JSON arrays so that YAML reads them as strings, such as `"4287"` or `'["phishing","malware"]'`.
* **A value from the trigger or an earlier step:** Use a `{{ }}` expression in quotes, such as `"{{ event.alerts[0].host.name }}"`. The expression doesn't change the text, so the text must already match the field's format. For example, `High` doesn't match a **Select** option of `high`. Don't use the [`${{ }}` syntax](/explore-analyze/workflows/templating.md#workflows-type-preserving), which keeps numbers, `true`, `false`, and arrays in their original type instead of converting them to strings.
* **A list for a Checkbox Group or User Picker field:** Add the `json` filter to turn the list into a JSON array, such as `"{{ steps.classify.output.tactics | json }}"`.
::::

::::{step} Run the workflow and check the field values
:anchor: case-field-values-check

[Run the workflow](/explore-analyze/workflows/authoring-techniques/manage-workflows.md#workflow-run), or let its trigger start it. Then open the case and check the **Custom fields** section in the case details sidebar. The case's activity also lists each change by field label.

If the step fails, or a value is missing or wrong, refer to [Troubleshoot custom case fields set by workflows](troubleshoot-custom-case-fields.md).
::::

:::::

## Next steps [set-case-field-values-next-steps]

* To learn how each step handles template defaults, existing values, and validation, refer to [Workflow steps that set custom case fields](custom-case-field-workflow-steps.md).
* {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` To run a workflow when a field value changes, such as after a user edits it, use the [`cases.extendedFieldsUpdated`](/explore-analyze/workflows/triggers/event-driven-triggers.md#cases-extendedfieldsupdated-trigger) trigger.
* To query and chart field values across cases, refer to [Analyze case fields](analyze-case-fields.md).
