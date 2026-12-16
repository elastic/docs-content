---
navigation_title: Troubleshoot common issues
applies_to:
  serverless: ga
  stack: ga 9.5+
products:
  - id: kibana
  - id: security
  - id: observability
  - id: cloud-serverless
type: troubleshooting
description: Fix a cases workflow step that fails because of a custom field value, or that leaves a custom case field empty.
---

# Troubleshoot custom case fields set by workflows [troubleshoot-custom-case-fields]

When a workflow sets a case's custom fields, {{kib}} rejects any value that doesn't fit its field. The cases step, such as `cases.createCase` or `cases.setExtendedFields`, fails with an error message that names the field or the key, and a step that closes the case can fail the same way. Other mistakes don't fail the step, but they leave a field empty on the case.

To read the full error message, open the run from the workflow's **Executions** tab and expand the failed step, as described in [Troubleshoot errors](/explore-analyze/workflows/authoring-techniques/monitor-workflows.md#workflows-troubleshoot-errors).

The following sections describe common problems, what you see when each one happens, and how to fix it.

## The storage key doesn't match a field on the case [case-field-values-unknown-key]

The step fails with an error such as `Unknown extended field key: "ticket_number"`. This happens if you passed a field's `name` or label, or a storage key with the wrong type.

Pass the field's [storage key](set-custom-case-field-values.md#case-field-values-storage-keys) instead. The error message suggests the correct storage key, or lists the keys that the case accepts.

## The value isn't valid for the field [case-field-values-value-not-valid]

The step fails with an error that names the field and the rule that the value doesn't meet, such as `Field "Priority" must be one of: low, medium, high`.

Change the value to match the format for the field's type. For each type's format, refer to [Field value formats](yaml-template-schema-reference.md#case-templates-field-value-formats).

## A field gets an empty value [case-field-values-empty-value]

A `{{ }}` expression that refers to a variable that doesn't exist, such as a misspelled step name, produces an empty string. What happens next depends on the field:

* **A required field:** The step fails with an error such as `Field "Ticket number" is required`. The same error appears if a create step passes `extended_fields` but leaves out a required field that has no default value.
* **An optional field:** The step succeeds, but the field is empty on the case.

Check the variable path in each expression, and pass a value for every required field.

## A required-on-close field is empty when the case closes [case-field-values-required-on-close]

A step that closes the case, such as `cases.closeCase`, fails with an error such as `Field "Ticket number" is required`.

Set the field in an earlier step. For how to make a field required on close, refer to [Set validation and display rules](create-case-field-library.md#case-templates-validation).

## Fields that display rules hide aren't checked [case-field-values-hidden-fields]

If a field's [display rules](create-case-field-library.md#case-templates-validation) hide it, such as a field that appears only when another field has a certain value, {{kib}} doesn't check whether its value is valid or whether it's required or required on close. {{kib}} saves a value that the step sends to a hidden field without these checks. The storage key must still match a field on the case.

## Resources [troubleshoot-custom-case-fields-resources]

* [Use workflows to set and update custom case field values](set-custom-case-field-values.md)
* [Format each value in the workflow step](set-custom-case-field-values.md#case-field-values-formats)
* [Workflow steps that set custom case fields](custom-case-field-workflow-steps.md)
