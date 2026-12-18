---
navigation_title: Troubleshoot field values
applies_to:
  serverless: ga
  stack: ga 9.5+
products:
  - id: kibana
  - id: security
  - id: observability
  - id: cloud-serverless
type: troubleshooting
description: Fix a cases workflow step that fails because of a custom field value, or that leaves a custom case field empty or without the expected value.
---

# Troubleshoot custom case fields set by workflows [troubleshoot-custom-case-fields]

A cases workflow step fails when a custom field value doesn't fit its field, and the error message names the field or the storage key. Other mistakes let the step succeed but leave a field empty or with the wrong value.

To read the full error message, open the run from the workflow's **Executions** tab and expand the failed step. Refer to [Troubleshoot errors](/explore-analyze/workflows/authoring-techniques/monitor-workflows.md#workflows-troubleshoot-errors).

## A storage key doesn't match any field on the case [case-field-values-unknown-key]

The step fails with an error such as `Unknown extended field key: "ticket_number"`. This happens if you pass:

* A field's `name` or label, or a storage key with the wrong type.
* A template field's storage key, on a case that doesn't use that template.
* The ID of a custom field from case settings. These fields have new storage keys in the field library.

Pass the [storage key](set-custom-case-field-values.md#case-field-values-storage-keys) of a field that's on the case. The error message suggests the correct key or lists the keys that the case accepts.

## A field value isn't a string [case-field-values-not-string]

The step fails with an error such as `Invalid input: expected string, received number`. The error can also say `boolean` or `array`. {{kib}} only accepts field values as strings, so this happens if:

* A fixed value isn't in quotes, such as `4287` or `true`.
* A value uses the `${{ }}` syntax.

Put fixed values in quotes, such as `"4287"`. Replace `${{ }}` with a `{{ }}` expression in quotes. For more examples, refer to [Format each field value](set-custom-case-field-values.md#case-field-values-formats).

## A field value fails the field's validation rules [case-field-values-value-not-valid]

The step fails with an error that names the field and the rule, such as `Field "Priority" must be one of: low, medium, high`.

Change the value to meet the rule in the error message. For the format of each field type, refer to [Field value formats](yaml-template-schema-reference.md#case-templates-field-value-formats).

If the error says that the value must be a JSON array of strings, and the value comes from a list, add the `json` filter to the expression, such as `"{{ steps.classify.output.tactics | json }}"`.

## A step that creates a case fails because a required field has no value [case-field-values-required-missing]

A step such as `cases.createCase` or `cases.createCaseFromTemplate` fails with an error such as `Field "Ticket number" is required`. This happens if the new case has a required field with no default value, and the step doesn't set it. A required global field is on every case in its solution, so existing workflows might start to fail after someone adds one.

To fix it, use one of these options:

* Set the field in the step's `extended_fields`, or in `overwrites.extended_fields` for `cases.createCaseFromTemplate`.
* Give the field a default value. This fixes every step that doesn't set the field.

## A field value from an expression is empty [case-field-values-empty-value]

The step fails with an error such as `Field "Ticket number" is required`, or it succeeds but leaves a field empty. This happens if a `{{ }}` expression refers to a variable that doesn't exist, such as a misspelled step name. The expression returns an empty string.

Check the variable path in each expression. If the step doesn't set the field at all, refer to [A step that creates a case fails because a required field has no value](#case-field-values-required-missing).

## A User Picker field shows no users [case-field-values-user-picker-empty]

The step succeeds, but a **User Picker** field on the case shows no users. This happens if the value isn't a JSON array of users, each with a `uid` and `name`. For example, without the `json` filter, a list of users becomes `[object Object]`. {{kib}} doesn't check the format of **User Picker** values, so the step doesn't fail.

Pass a JSON array of users, each with a `uid` and `name`. For a list from the trigger or an earlier step, add the `json` filter to the expression, such as `"{{ steps.find_owners.output.users | json }}"`.

## A step that closes a case fails because a required-on-close field is empty [case-field-values-required-on-close]

A step that closes the case, such as `cases.closeCase`, fails with an error such as `Field "Ticket number" is required`.

Set the field in an earlier step, such as `cases.setExtendedFields`.

## Resources [troubleshoot-custom-case-fields-resources]

* [Use workflows to set and update custom case field values](set-custom-case-field-values.md)
* [Format each field value](set-custom-case-field-values.md#case-field-values-formats)
* [Workflow steps that set custom case fields](custom-case-field-workflow-steps.md)
