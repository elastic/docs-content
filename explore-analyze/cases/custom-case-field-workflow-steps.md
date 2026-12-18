---
navigation_title: Steps that set field values
applies_to:
  serverless: ga
  stack: ga 9.5+
products:
  - id: kibana
  - id: security
  - id: observability
  - id: cloud-serverless
type: reference
description: Find the cases workflow step that sets custom field values on a new or existing case, and learn how each step applies templates and default values.
---

# Workflow steps that set custom case fields [case-field-workflow-steps]

Several cases workflow steps set custom field values. Find the step to use for each task, such as creating a case from a template or clearing a value. Also learn how {{kib}} applies template defaults, keeps existing values, and checks the values that a step sends.

Each step takes values under the field's storage key, not its label. To find storage keys and format values, refer to [Find each field's storage key](set-custom-case-field-values.md#case-field-values-storage-keys) and [Format each field value](set-custom-case-field-values.md#case-field-values-formats).

## Set custom field values on a new case [case-field-values-create]

Use the [`cases.createCase`](/explore-analyze/workflows/steps/cases.md#cases-createcase) step, and pass the values in `extended_fields`.

To create the case from a template, set `template.id` to the template's `templateId` from the [Get all case templates]({{kib-apis}}operation/operation-getcasetemplatesdefaultspace) API. If you don't set `template.version`, {{kib}} uses the latest version.

{{kib}} fills in the template's defaults for severity, category, tags, assignees, settings, connector, and fields. It doesn't fill in the template's title and description, so set `title` and `description` in the step. To use the template's title and description, use [`cases.createCaseFromTemplate`](#case-field-values-create-from-template) instead.

With or without a template, {{kib}} also fills in the default values of global fields. Values that the step sets replace these defaults. If a global field and a template field have the same storage key, the global field's settings apply. If a required field has no default value, set it in the step, or the step fails.

For example, the following step creates a case from a template and sets its **Ticket number** and **Attack types** fields:

```yaml
- name: create_case
  type: cases.createCase
  with:
    title: "Suspicious login activity"
    description: "Created by the login monitoring workflow."
    owner: "securitySolution"
    template:
      id: "9da1ea2a-09f8-4d0e-bf9d-09bf8c9d0f42"
    extended_fields:
      ticket_number_as_keyword: "INC-4287"
      attack_types_as_keyword: '["phishing","malware"]'
```

## Create a case that uses a template's title and description [case-field-values-create-from-template]

Use the [`cases.createCaseFromTemplate`](/explore-analyze/workflows/steps/cases.md#cases-createcasefromtemplate) step. Set `owner`, set `case_template_id` to the template's `templateId` from the [Get all case templates]({{kib-apis}}operation/operation-getcasetemplatesdefaultspace) API, and pass field values in `overwrites.extended_fields`.

The step creates the case as follows:

* It uses the template's `name` and `description` as the case title and description. If the template doesn't set one of them, set `overwrites.title` or `overwrites.description`, or the step fails.
* It fills in the template's other defaults and the default values of global fields, like [`cases.createCase`](#case-field-values-create).
* Values in `overwrites` replace the template's values.

If no case template has the ID, the step looks for a template with that ID in the [case settings](configure-case-settings.md), so older workflows keep working. These templates got new IDs when they moved to the **Templates** page. A workflow that uses an old ID gets the original template, without later edits. To use the current template, update `case_template_id` to its new ID.

## Update or clear custom field values on an existing case [case-field-values-update]

Use the [`cases.setExtendedFields`](/explore-analyze/workflows/steps/cases.md#cases-setextendedfields) step, and pass the values in `fields`. You can also use `updates.extended_fields` in the [`cases.updateCase`](/explore-analyze/workflows/steps/cases.md#cases-updatecase) or [`cases.updateCases`](/explore-analyze/workflows/steps/cases.md#cases-updatecases) step.

Pass only the fields that you want to change. Other fields keep their values. Each run sets the fields again, so it replaces any edits that users made to them.

To clear a value, pass an empty string (`""`). For **Checkbox Group** and **User Picker** fields, an empty JSON array (`"[]"`) also clears the value. You can't clear a required field, including a field that's required only when another field has a certain value.

For example, the following step changes the **Ticket number** field, turns on the **Escalated** toggle, and clears the **Affected team** field. A [cases trigger](/explore-analyze/workflows/triggers/event-driven-triggers.md#cases-triggers) starts the workflow and provides the case ID in `event.caseId`.

```yaml
- name: update_case_fields
  type: cases.setExtendedFields
  with:
    case_id: "{{ event.caseId }}"
    fields:
      ticket_number_as_keyword: "INC-4300"
      escalated_as_boolean: "true"
      affected_team_as_keyword: ""
```

## Switch or remove a case's template [case-field-values-switch-template]

```{applies_to}
serverless: ga
stack: ga 9.6+
```

To switch a case's template, set `updates.template` in the [`cases.updateCase`](/explore-analyze/workflows/steps/cases.md#cases-updatecase) or [`cases.updateCases`](/explore-analyze/workflows/steps/cases.md#cases-updatecases) step. Set both `id` and `version`, using the new template's `templateId` and `templateVersion` from the [Get all case templates]({{kib-apis}}operation/operation-getcasetemplatesdefaultspace) API. To remove the template, set `updates.template` to `null`.

If the step also sets `updates.extended_fields`, {{kib}} checks those values against the new template's fields. The case keeps the values of the previous template's fields.

## Validation rules for custom field values [case-field-values-validation]

{{kib}} checks each value that a step sends. The step fails if a value breaks one of these rules:

* **Storage key:** The key must belong to a global field in the case's solution, or to a field of the case's template.
* **Value:** The value must meet the field's validation rules, such as required fields, length and number limits, patterns, and allowed options.

{{kib}} doesn't check that **Date Picker** and **User Picker** values use the [Field value formats](yaml-template-schema-reference.md#case-templates-field-value-formats), so make sure that the step sends those formats.

If a field's [display rules](create-case-field-library.md#case-templates-validation) hide it, {{kib}} only checks its storage key. It doesn't check the value, or whether the field is required, including on close.

For common errors and fixes, refer to [Troubleshoot custom case fields set by workflows](troubleshoot-custom-case-fields.md).

## Replace deprecated custom field steps and parameters [case-field-values-replace-custom-fields]

```{applies_to}
serverless: ga
stack: ga 9.6+
```

Workflows that use the following deprecated step and parameters keep working. In new workflows, use the replacements, which set fields by storage key.

| Deprecated step or parameter | Use instead |
|---|---|
| The [`cases.setCustomField`](/explore-analyze/workflows/steps/cases.md#cases-setcustomfield) step | The [`cases.setExtendedFields`](/explore-analyze/workflows/steps/cases.md#cases-setextendedfields) step |
| `customFields` in `cases.createCase` | `extended_fields` |
| `customFields` in the `updates` of `cases.updateCase` or `cases.updateCases` | `updates.extended_fields` |

Custom fields from [case settings](configure-case-settings.md#case-custom-fields) are now global fields in the field library. Their storage keys differ from the IDs that the deprecated step and parameters use. To find the new keys, refer to [Find each field's storage key](set-custom-case-field-values.md#case-field-values-storage-keys).
