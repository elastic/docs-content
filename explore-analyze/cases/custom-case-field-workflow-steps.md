---
navigation_title: Workflow steps to use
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

Several workflow steps can set custom case field values, and each one supports a different task, such as creating a case from a template, clearing a value on an existing case, or switching a case's template. Find the step and parameter to use for each task, and learn how {{kib}} handles template defaults and existing values.

:::{note}
The cases steps take values keyed by each field's storage key, not by the label that appears on the case, because {{kib}} stores the values under these keys. For how to find a field's storage key and format its value, refer to [Find each field's storage key](set-custom-case-field-values.md#case-field-values-storage-keys) and [Format each value in the workflow step](set-custom-case-field-values.md#case-field-values-formats).
:::

## Set values on a new case [case-field-values-create]

To set values on a new case, use the [`cases.createCase`](/explore-analyze/workflows/steps/cases.md#cases-createcase) step and pass a map of [storage keys](set-custom-case-field-values.md#case-field-values-storage-keys) to values in `extended_fields`.

To also create the case from a template, add `template` with the template's `id`. If you don't set `template.version`, {{kib}} applies the latest version of the template and records that version on the case.

{{kib}} fills in the template's defaults for severity, category, tags, assignees, settings, connector, and fields, and the default values of global fields. Any value that the step passes replaces a default. The template doesn't set the case title or description, so pass both.

For example, the following workflow step creates a case from a template and sets its **Ticket number** and **Attack types** fields:

```yaml
- name: create_case
  type: cases.createCase
  with:
    title: "Suspicious login activity"
    description: "Created by the login monitoring workflow."
    owner: "securitySolution"
    template:
      id: "{{ consts.phishing_template_id }}"
    extended_fields:
      ticket_number_as_keyword: "INC-4287"
      attack_types_as_keyword: '["phishing","malware"]'
```

## Create a case with the template's title and description [case-field-values-create-from-template]

To create a case that uses a template's title and description, use the [`cases.createCaseFromTemplate`](/explore-analyze/workflows/steps/cases.md#cases-createcasefromtemplate) workflow step. In the step, set `owner` and `case_template_id`, and pass custom field values in `overwrites.extended_fields`.

The step creates the case as follows:

1. It looks for a case template with the ID in `case_template_id`. The template's owner must match `owner`.
2. It uses the template's `name` as the case title and its `description` as the case description. If the template doesn't set one of them, set `overwrites.title` or `overwrites.description`, or the step fails.
3. If no case template has this ID, it uses the template with this ID from the [case settings](configure-case-settings.md), so workflows that use templates from case settings continue to work.

## Update or clear values on an existing case [case-field-values-update]

To change values on an existing case, use the [`cases.setExtendedFields`](/explore-analyze/workflows/steps/cases.md#cases-setextendedfields) step and pass the storage keys in `fields`. You can also pass the keys in `updates.extended_fields` of the [`cases.updateCase`](/explore-analyze/workflows/steps/cases.md#cases-updatecase) or [`cases.updateCases`](/explore-analyze/workflows/steps/cases.md#cases-updatecases) step.

Pass only the keys that you want to change. Other fields keep their current values. Because the step writes these keys on every run, the next run replaces any edit that a user makes to these fields on the case.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` To run a workflow when a field value changes, such as after a user edits it, use the [`cases.extendedFieldsUpdated`](/explore-analyze/workflows/triggers/event-driven-triggers.md#cases-extendedfieldsupdated-trigger) trigger.

To clear a value, pass an empty string (`""`). For Checkboxes and User selection fields, an empty JSON array (`"[]"`) also clears the value. You can't clear a required field, including a field that's required only when another field has a certain value.

For example, in a workflow that a [cases trigger](/explore-analyze/workflows/triggers/event-driven-triggers.md#cases-triggers) starts, the following step changes the case's **Ticket number** field, turns on its **Escalated** toggle, and clears its **Affected team** field:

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

To switch a case to another template, set `updates.template` in the [`cases.updateCase`](/explore-analyze/workflows/steps/cases.md#cases-updatecase) step to the new template's `id` and `version`, and include both values. To remove the template from the case, set `updates.template` to `null`.

If the same step also sets `updates.extended_fields`, {{kib}} checks those values against the new template's fields.
