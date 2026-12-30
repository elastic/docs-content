---
navigation_title: Cases
applies_to:
  stack: ga 9.4+
  serverless:
    observability: ga
    security: ga
description: Reference for the Cases action steps that let workflows create, query, update, attach content, push to external connectors, and manage the lifecycle of cases in any Cases-enabled app.
products:
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
---

# Cases action steps [workflows-cases-steps]

Cases action steps let workflows create, query, update, and manage cases in {{elastic-sec}}, {{observability}}, or {{stack-manage-app}}.

Use Cases steps for patterns like:

- Create a case when a detection rule fires, then attach the alert and relevant observables.
- Open a case, assign it to an on-call user, and post a notification to a team channel.
- Find similar cases for deduplication before creating a new one.
- Close a case automatically when a condition is met, and append an analyst note first.

## Shared conventions [workflows-cases-conventions]

Every `cases.*` step shares the same conventions, so once you learn one step the others are predictable.

**Parameter casing.** Use the exact casing shown in each step's parameter table. Steps don't convert parameter names, so `caseId` doesn't work in place of `case_id`. Most `cases.*` parameters use `snake_case`, such as `case_id`, `case_ids`, and `observable_id`. Some parameters keep the `camelCase` of the Cases API, such as `perPage`, `sortField`, and `customFields` in `cases.findCases`. Fields inside payload objects also keep the casing of the Cases API, such as `alertId` in `cases.addAlerts` and `typeKey` in `cases.addObservables`.

**Optional `push-case` config.** Many `cases.*` steps accept an optional top-level `push-case` boolean (defaults to `false`). When `true`, the step pushes the updated case to a connected external system (for example, {{jira}} or ServiceNow) after the workflow operation succeeds. Refer to each step's parameters for whether `push-case` is supported.

```yaml
- name: create_and_push
  type: cases.createCase
  push-case: true
  with:
    title: "Triage required"
    severity: high
```

:::{include} ../_snippets/schema-location-legend.md
:::

% Ben Ironside Goldstein, 2026-04-27: Engineering review (Janmonschke) noted that not all steps
% support push-case. A complete list of which steps support it would strengthen this section once
% available. For now the page documents the optional flag generally and leaves per-step support
% for SME confirmation.

For `case_id` and `case_ids`, use the case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers), not the numeric ID that appears after the case name. If a [cases trigger](/explore-analyze/workflows/triggers/event-driven-triggers.md#cases-triggers) starts the workflow, use `event.caseId`. The response from `cases.createCase` includes the new case's UUID at `steps.<step_name>.output.case.id`. Reference it in later steps:

```yaml
- name: new_case
  type: cases.createCase
  with:
    title: "..."

- name: tag_case
  type: cases.addTags
  with:
    case_id: "{{ steps.new_case.output.case.id }}"
    tags: ["triaged"]
```

## Step catalog [workflows-cases-catalog]

The Cases steps group into seven operational categories. Jump to any step:

**Create, fetch, and search**
[`cases.createCase`](#cases-createcase) ·
[`cases.createCaseFromTemplate`](#cases-createcasefromtemplate) ·
[`cases.getCase`](#cases-getcase) ·
[`cases.getCases`](#cases-getcases) ·
[`cases.findCases`](#cases-findcases) ·
[`cases.findSimilarCases`](#cases-findsimilarcases) ·
[`cases.getCasesByAlertId`](#cases-getcasesbyalertid)

**Update fields**
[`cases.updateCase`](#cases-updatecase) ·
[`cases.updateCases`](#cases-updatecases) ·
[`cases.setStatus`](#cases-setstatus) ·
[`cases.setSeverity`](#cases-setseverity) ·
[`cases.setTitle`](#cases-settitle) ·
[`cases.setDescription`](#cases-setdescription) ·
[`cases.setCategory`](#cases-setcategory) ·
[`cases.setCustomField`](#cases-setcustomfield) ·
[`cases.setExtendedFields`](#cases-setextendedfields) ·
[`cases.closeCase`](#cases-closecase)

**Attach content**
[`cases.addComment`](#cases-addcomment) ·
[`cases.addAlerts`](#cases-addalerts) ·
[`cases.addEvents`](#cases-addevents) ·
[`cases.addObservables`](#cases-addobservables) ·
[`cases.addAttachments`](#cases-addattachments) ·
[`cases.getAllAttachments`](#cases-getallattachments) ·
[`cases.deleteAttachments`](#cases-deleteattachments)

**Tags and assignees**
[`cases.addTags`](#cases-addtags) ·
[`cases.removeTags`](#cases-removetags) ·
[`cases.assignCase`](#cases-assigncase) ·
[`cases.unassignCase`](#cases-unassigncase)

**Update and delete observables**
[`cases.updateObservable`](#cases-updateobservable) ·
[`cases.deleteObservable`](#cases-deleteobservable) ·
[`cases.bulkDeleteObservables`](#cases-bulkdeleteobservables)

**Push to external connector**
[`cases.pushCases`](#cases-pushcases)

**Delete**
[`cases.deleteCases`](#cases-deletecases)

---

## Create, fetch, and search

### `cases.createCase` [cases-createcase]

Create a case with a title, description, severity, tags, and optional assignees. Accepts an optional top-level `connector-id` to associate the case with a configured external connector (for example, {{jira}} or ServiceNow).

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `connector-id` | top level | string | No | ID of a configured external connector to attach to the case. |
| `title` | `with` | string | Yes | Case title. |
| `description` | `with` | string | Yes | Case description. Markdown supported. |
| `owner` | `with` | string | Yes | Sets which solution owns the case. With `securitySolution`, `observability`, or `cases`, the case appears in {{elastic-sec}}, {{observability}}, or {{stack-manage-app}}. |
| `severity` | `with` | string | No | `low`, `medium`, `high`, or `critical`. |
| `tags` | `with` | `string[]` | No | Tags to apply to the case. |
| `assignees` | `with` | array | No | Array of `{ uid }` objects. |
| `category` | `with` | string | No | Case category. |
| `customFields` {applies_to}`serverless: deprecated` {applies_to}`stack: deprecated 9.6+, ga 9.4-9.5` | `with` | array | No | Custom field values for the case. Use `extended_fields` instead. |
| `extended_fields` {applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+` | `with` | object | No | Custom field values, keyed by storage key. Refer to [Use workflows to set and update custom case field values](/explore-analyze/cases/set-custom-case-field-values.md). |
| `template` {applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+` | `with` | object | No | Template to create the case from, as `{ id, version? }`. Use the template's `templateId` from the [Get all case templates]({{kib-apis}}operation/operation-getcasetemplatesdefaultspace) API. |
| `settings` | `with` | object | No | Case settings, for example `syncAlerts`. |

```yaml
- name: create_case
  type: cases.createCase
  with:
    title: "{{ event.rule.name }} on {{ event.alerts[0].host.name }}"
    description: "Automatically created from detection rule."
    severity: high
    tags: ["auto-triage", "malware"]
    owner: "securitySolution"
```

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+` To create the case from a [case template](/explore-analyze/cases/manage-case-templates.md), set `template`. To also use the template's title and description, use [`cases.createCaseFromTemplate`](#cases-createcasefromtemplate) instead. For how the template and `extended_fields` fill in the case, refer to [Set custom field values on a new case](/explore-analyze/cases/custom-case-field-workflow-steps.md#case-field-values-create).

### `cases.createCaseFromTemplate` [cases-createcasefromtemplate]

Create a case from a case template. Use this step when your team relies on templates to set the title, description, tags, and severity of common cases.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `owner` | `with` | string | Yes | Solution that owns the case, as `securitySolution`, `observability`, or `cases`. Must match the template's owner. |
| `case_template_id` | `with` | string | Yes | ID of the template to apply.<br>{applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+` For a [case template](/explore-analyze/cases/manage-case-templates.md), use its `templateId` from the [Get all case templates]({{kib-apis}}operation/operation-getcasetemplatesdefaultspace) API. For how the step finds the template, refer to [Create a case that uses a template's title and description](/explore-analyze/cases/custom-case-field-workflow-steps.md#case-field-values-create-from-template). |
| `overwrites` | `with` | object | No | Fields to override on the templated case, for example `title`, `tags`. If the template has no default title, include `title`. If it has no default description, include `description`.<br>{applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+` To set custom field values, include `extended_fields`. Refer to [Create a case that uses a template's title and description](/explore-analyze/cases/custom-case-field-workflow-steps.md#case-field-values-create-from-template). |

```yaml
- name: create_from_template
  type: cases.createCaseFromTemplate
  with:
    owner: "securitySolution"
    case_template_id: "malware-triage-template"
    overwrites:
      title: "Malware: {{ event.alerts[0].host.name }}"
```

### `cases.getCase` [cases-getcase]

Retrieve a complete case object by ID. To get the case's comments and other attachments, use [`cases.getAllAttachments`](#cases-getallattachments).

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `include_comments` {applies_to}`serverless: deprecated` {applies_to}`stack: deprecated 9.5+, ga =9.4` | `with` | boolean | No | Whether to include comments and attachments in the response. Defaults to `false`. Use [`cases.getAllAttachments`](#cases-getallattachments) instead. |

```yaml
- name: fetch_case
  type: cases.getCase
  with:
    case_id: "{{ inputs.case_id }}"
```

### `cases.getCases` [cases-getcases]

Retrieve up to 1,000 cases by their UUIDs. The `errors` array in the output lists any IDs that the step can't retrieve.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_ids` | `with` | `string[]` | Yes | Array of case [UUIDs](/explore-analyze/cases/search-share-cases.md#case-identifiers). Maximum 1,000. |

Output: `{ cases: array, errors: array }`. The `errors` array contains entries for any IDs that couldn't be fetched.

```yaml
- name: fetch_cases
  type: cases.getCases
  with:
    case_ids: ["case-1", "case-2", "case-3"]
```

### `cases.findCases` [cases-findcases]

Search for cases matching filter criteria. Supports paging, sorting, and filtering by many fields.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `search` | `with` | string | No | Free-text search. |
| `searchFields` | `with` | `string \| string[]` | No | Fields to search in. |
| `defaultSearchOperator` | `with` | string | No | `AND` or `OR` for multi-term search. |
| `status` | `with` | `string \| string[]` | No | Filter by status. |
| `severity` | `with` | `string \| string[]` | No | Filter by severity. |
| `tags` | `with` | `string \| string[]` | No | Filter by tag. |
| `category` | `with` | `string \| string[]` | No | Filter by category. |
| `owner` | `with` | `string \| string[]` | No | Filter by case owner. |
| `assignees` | `with` | `string \| string[]` | No | Filter by assignee UID. |
| `reporters` | `with` | `string \| string[]` | No | Filter by reporter. |
| `customFields` | `with` | object | No | Map of custom-field ID to allowed values. Matches only [custom fields from case settings](/explore-analyze/cases/configure-case-settings.md#case-custom-fields). |
| `from` | `with` | string | No | Start of the time range. |
| `to` | `with` | string | No | End of the time range. |
| `page` | `with` | integer | No | The step returns matching cases in pages of `perPage` cases. Set this to the page you want, starting at `1`. Defaults to `1`. |
| `perPage` | `with` | integer | No | The number of cases on each page, up to `100`. Defaults to `20`. |
| `sortField` | `with` | string | No | `title`, `category`, `createdAt`, `updatedAt`, `closedAt`, `status`, or `severity`. |
| `sortOrder` | `with` | string | No | `asc` or `desc`. |

```yaml
- name: find_open_high_sev
  type: cases.findCases
  with:
    owner: "securitySolution"
    status: "open"
    severity: ["high", "critical"]
    tags: ["investigation"]
    sortField: "updatedAt"
    sortOrder: "desc"
    perPage: 20
```

The output includes a `cases` array plus per-status counts (`count_open_cases`, `count_in_progress_cases`, `count_closed_cases`), `page`, `per_page`, and `total`, the number of matching cases across all pages.

### `cases.findSimilarCases` [cases-findsimilarcases]

Find cases that share observables with a case, such as possible duplicates of a case that an earlier step created.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers) of the case to find similar cases for. |
| `page` | `with` | integer | No | The step returns similar cases in pages of `perPage` cases. Set this to the page you want, starting at `1`. Defaults to `1`. |
| `perPage` | `with` | integer | No | The number of cases on each page, up to `100`. Defaults to `20`. |

Output: `{ cases: array, page: integer, per_page: integer, total: integer }`. `total` is the number of similar cases across all pages.

```yaml
- name: find_similar
  type: cases.findSimilarCases
  with:
    case_id: "{{ steps.create_case.output.case.id }}"
    page: 1
    perPage: 20
```

### `cases.getCasesByAlertId` [cases-getcasesbyalertid]

Find the cases that contain an alert. Use this step to check whether a case already contains the alert before you create a new one.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `alert_id` | `with` | string | Yes | The alert's `_id`. |
| `owner` | `with` | `string \| string[]` | No | Returns only cases from this solution. Valid values are `securitySolution`, `observability`, and `cases`. To include more than one solution, pass an array. If you omit it, the step returns cases from every solution. |

Output: `{ cases: array }`. Each entry has the case's `id`, `title`, `description`, `status`, `createdAt`, and attachment counts in `totals`. If no case contains the alert, `cases` is empty.

Check whether an {{elastic-sec}} case already contains the first alert from an [alert trigger](/explore-analyze/workflows/triggers/alert-triggers.md):

```yaml
- name: check_existing
  type: cases.getCasesByAlertId
  with:
    alert_id: "{{ event.alerts[0]._id }}"
    owner: "securitySolution"
```

---

## Update fields

### `cases.updateCase` [cases-updatecase]

Update one case's fields. Changes go inside a required `updates` object. To avoid overwriting changes that someone else made after an earlier step read the case, pass the optional `version` field.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `version` | `with` | string | No | Case `version` from an earlier step's output. If the case changed after that version, the step fails. If you omit it, the step updates the latest version of the case. |
| `updates` | `with` | object | Yes | Fields to update. At least one field required. Includes `title`, `description`, `status`, `severity`, `category`, `tags`, `assignees`, `settings`, and more.<br>{applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+` To set custom field values, include `extended_fields`. Refer to [Update or clear custom field values on an existing case](/explore-analyze/cases/custom-case-field-workflow-steps.md#case-field-values-update).<br>{applies_to}`serverless: deprecated` {applies_to}`stack: deprecated 9.6+, ga 9.4-9.5` `customFields`: Custom field values for the case. Use `extended_fields` instead. |

```yaml
- name: escalate
  type: cases.updateCase
  with:
    case_id: "{{ steps.find.output.cases[0].id }}"
    updates:
      status: "in-progress"
      severity: "critical"
      tags: ["escalated"]
```

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` To switch or remove the case's [template](/explore-analyze/cases/manage-case-templates.md), set `updates.template`. Refer to [Switch or remove a case's template](/explore-analyze/cases/custom-case-field-workflow-steps.md#case-field-values-switch-template).

:::{important}
Update fields must sit inside the `updates` object, not at the top level of `with`. `updates: { status: open }` is valid; `with: { status: open, case_id: ... }` is not.
:::

### `cases.updateCases` [cases-updatecases]

Update several cases. Each entry in `cases` has its own `case_id`, optional `version`, and `updates` object.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `cases` | `with` | array | Yes | Array of `{ case_id, version?, updates }` objects, where `case_id` is the case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). Each `updates` object takes the same fields as in [`cases.updateCase`](#cases-updatecase).<br>{applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+` To set custom field values, include `extended_fields` in `updates`. Refer to [Update or clear custom field values on an existing case](/explore-analyze/cases/custom-case-field-workflow-steps.md#case-field-values-update). |

```yaml
- name: bulk_close
  type: cases.updateCases
  with:
    cases:
      - case_id: "c1"
        updates:
          status: "closed"
      - case_id: "c2"
        updates:
          status: "closed"
```

### `cases.setStatus` [cases-setstatus]

Set a case's status.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `status` | `with` | string | Yes | `open`, `in-progress`, or `closed`. |
| `version` | `with` | string | No | Case `version` from an earlier step's output. If the case changed after that version, the step fails. If you omit it, the step updates the latest version of the case. |

```yaml
- name: mark_in_progress
  type: cases.setStatus
  with:
    case_id: "{{ steps.create_case.output.case.id }}"
    status: "in-progress"
```

### `cases.setSeverity` [cases-setseverity]

Set a case's severity.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `severity` | `with` | string | Yes | `low`, `medium`, `high`, or `critical`. |
| `version` | `with` | string | No | Case `version` from an earlier step's output. If the case changed after that version, the step fails. If you omit it, the step updates the latest version of the case. |

### `cases.setTitle` [cases-settitle]

Update a case's title.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `title` | `with` | string | Yes | New title. |
| `version` | `with` | string | No | Case `version` from an earlier step's output. If the case changed after that version, the step fails. If you omit it, the step updates the latest version of the case. |

### `cases.setDescription` [cases-setdescription]

Update a case's description.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `description` | `with` | string | Yes | New description. Markdown supported. |
| `version` | `with` | string | No | Case `version` from an earlier step's output. If the case changed after that version, the step fails. If you omit it, the step updates the latest version of the case. |

### `cases.setCategory` [cases-setcategory]

Set a case's category.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `category` | `with` | string | Yes | Category name. |
| `owner` | `with` | string | No | Case owner. Optional, but providing it helps with editor auto-completion. |
| `version` | `with` | string | No | Case `version` from an earlier step's output. If the case changed after that version, the step fails. If you omit it, the step updates the latest version of the case. |

### `cases.setCustomField` [cases-setcustomfield]

```{applies_to}
serverless: deprecated
stack: deprecated 9.6+, ga 9.4-9.5
```

In new workflows, use [`cases.setExtendedFields`](#cases-setextendedfields) instead. Workflows that already use this step keep working. To switch them, refer to [Replace deprecated custom field steps and parameters](/explore-analyze/cases/custom-case-field-workflow-steps.md#case-field-values-replace-custom-fields).

Set a single custom-field value on a case. The `field_name` parameter is the system-set custom-field identifier (a UUID-style string), not the human-readable label you see in the UI.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `owner` | `with` | string | Yes | Solution that owns the case, as `securitySolution`, `observability`, or `cases`. |
| `field_name` | `with` | string | Yes | Custom-field identifier. System-set, typically a UUID. |
| `value` | `with` | `string \| number \| boolean \| null` | Yes | Field value. Numbers must be whole numbers. To clear an optional field, use `null`. |
| `version` | `with` | string | No | Case `version` from an earlier step's output. If the case changed after that version, the step fails. If you omit it, the step updates the latest version of the case. |

```yaml
- name: set_investigation_owner
  type: cases.setCustomField
  with:
    case_id: "{{ steps.create_case.output.case.id }}"
    owner: "securitySolution"
    field_name: "4b8c9d2e-1a5f-4f7a-9c3b-2d6e8f1a3b5c"
    value: "soc-team"
```

### `cases.setExtendedFields` [cases-setextendedfields]

```{applies_to}
serverless: ga
stack: ga 9.5+
```

Set or clear custom field values on an existing case. To find storage keys and format values, refer to [Use workflows to set and update custom case field values](/explore-analyze/cases/set-custom-case-field-values.md).

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `fields` | `with` | object | Yes | Map of storage key to value. |
| `version` | `with` | string | No | Case `version` from an earlier step's output. If the case changed after that version, the step fails. If you omit it, the step updates the latest version of the case. |

Output: `{ case: object }` (the updated case).

```yaml
- name: set_case_fields
  type: cases.setExtendedFields
  with:
    case_id: "{{ steps.create_case.output.case.id }}"
    fields:
      ticket_number_as_keyword: "INC-4287"
      attack_types_as_keyword: '["phishing","malware"]'
```

### `cases.closeCase` [cases-closecase]

Close a case.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `version` | `with` | string | No | Case `version` from an earlier step's output. If the case changed after that version, the step fails. If you omit it, the step updates the latest version of the case. |

```yaml
- name: close_case
  type: cases.closeCase
  with:
    case_id: "{{ steps.find.output.cases[0].id }}"
```

To record why a case was closed, pair with `cases.addComment` beforehand:

```yaml
- name: note_reason
  type: cases.addComment
  with:
    case_id: "{{ inputs.case_id }}"
    comment: "Closing: duplicate of case {{ inputs.duplicate_of }}."

- name: close
  type: cases.closeCase
  with:
    case_id: "{{ inputs.case_id }}"
```

---

## Attach content

### `cases.addComment` [cases-addcomment]

Add a Markdown-formatted comment to a case.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `comment` | `with` | string | Yes | Comment body. |

```yaml
- name: add_triage_note
  type: cases.addComment
  with:
    case_id: "{{ steps.create_case.output.case.id }}"
    comment: |
      AI classification: **{{ steps.classify.output.category }}**

      Rationale: {{ steps.classify.output.rationale }}
```

### `cases.addAlerts` [cases-addalerts]

Attach detection alerts to a case. Each entry is an **object** with `alertId` and `index`. The optional `rule` describes the rule that generated the alert.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `alerts` | `with` | array | Yes | Array of `{ alertId, index, rule? }` objects. |

```yaml
- name: attach_alert
  type: cases.addAlerts
  with:
    case_id: "{{ steps.create_case.output.case.id }}"
    alerts:
      - alertId: "{{ event.alerts[0]._id }}"
        index: "{{ event.alerts[0]._index }}"
        rule:
          id: "{{ event.rule.id }}"
          name: "{{ event.rule.name }}"
```

:::{important}
`alerts` takes an array of objects, not an array of ID strings. Each alert object requires both `alertId` and the `index` where the alert document lives. Cases uses both to resolve the alert document.
:::

### `cases.addEvents` [cases-addevents]

Attach arbitrary event documents to a case. Each entry is `{ eventId, index }`.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `events` | `with` | array | Yes | Array of `{ eventId, index }` objects. |

```yaml
- name: attach_context_events
  type: cases.addEvents
  with:
    case_id: "{{ steps.create_case.output.case.id }}"
    events:
      - eventId: "{{ steps.search_context.output.hits.hits[0]._id }}"
        index: "{{ steps.search_context.output.hits.hits[0]._index }}"
```

### `cases.addObservables` [cases-addobservables]

```{applies_to}
stack: ga 9.4+
serverless:
  security: ga
```

Add observables, such as IP addresses, file hashes, domains, or URLs, to a case.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `observables` | `with` | array | Yes | Array of `{ typeKey, value, description? }` objects. |

```yaml
- name: add_iocs
  type: cases.addObservables
  with:
    case_id: "{{ steps.create_case.output.case.id }}"
    observables:
      - typeKey: "observable-type-ipv4"
        value: "{{ event.alerts[0].source.ip }}"
        description: "Source of malicious activity"
      - typeKey: "observable-type-file-hash"
        value: "{{ event.alerts[0].file.hash.sha256 }}"
```

The `typeKey` must match a built-in observable type key. Valid keys are `observable-type-ipv4`, `observable-type-ipv6`, `observable-type-url`, `observable-type-domain`, `observable-type-hostname`, `observable-type-email`, `observable-type-file-hash`, `observable-type-file-path`, and `observable-type-agent-id`. Use `observable-type-file-hash` for all hash algorithms (MD5, SHA-1, SHA-256, and so on).

### `cases.addAttachments` [cases-addattachments]

```{applies_to}
stack: ga 9.5+
serverless:
  observability: ga
  security: ga
```

Attach one or more items to a case in a single request. Use this when you need to add several attachment types together, such as a comment, an alert, and a dashboard, instead of chaining dedicated steps such as [`cases.addComment`](#cases-addcomment) or [`cases.addAlerts`](#cases-addalerts).

Each entry in `attachments` uses a `type` field that selects the payload shape. Required fields depend on that type (`data`, `attachmentId`, and `metadata` appear only when the type needs them). The YAML editor narrows the available fields after you set `type`. Don't set `owner`. The step injects it from the target case.

Common `type` values include:

- `comment` ([`cases.addComment`](#cases-addcomment))
- `stack.alert`, `security.alert`, `observability.alert` ([`cases.addAlerts`](#cases-addalerts))
- `security.event` ([`cases.addEvents`](#cases-addevents)), `security.endpoint`, `security.indicator`, `security.timeline`
- `osquery`
- `dashboard`, `map`, `discoverSession`
- `lens` (by saved-object reference: `attachmentId` plus `metadata.title` and `metadata.soType: "lens"`)

Which types appear depends on the solutions and plugins enabled in your deployment. The following example shows the payload that this step expects for a comment, an alert, and a dashboard.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `attachments` | `with` | array | Yes | Array of `{ type, attachmentId?, data?, metadata? }` objects (1–100). |

Output: `{ case: object }` (the updated case).

```yaml
- name: attach_attachments
  type: cases.addAttachments
  with:
    case_id: "{{ steps.create_case.output.case.id }}"
    attachments:
      - type: "comment"
        data:
          content: "Investigating this incident."
      - type: "security.alert"
        attachmentId: "{{ event.alerts[0]._id }}"
        metadata:
          index: "{{ event.alerts[0]._index }}"
          rule:
            id: "{{ event.rule.id }}"
            name: "{{ event.rule.name }}"
      - type: "dashboard"
        attachmentId: "dashboard-id-1"
        metadata:
          title: "Security dashboard"
          soType: "dashboard"
```

:::{note}
These attachment types aren't available through this step:

- File attachments
- Anomaly charts, anomaly swim lane, and single metric viewer
- Change point detection, log pattern analysis, and log rate analysis
- Lens visualizations that include the full visualization state instead of a saved-object reference

For those, use the dedicated Cases UI flows. You can still attach a Lens visualization by saved-object reference with `type: lens`.
:::

% TODO: After https://github.com/elastic/docs-content/pull/7450 merges, link "Cases UI flows" above to explore-analyze/cases/attach-objects-to-cases.md (Attach objects to cases).

### `cases.getAllAttachments` [cases-getallattachments]

Fetch every attachment associated with a case without pagination. Use this when you need the complete set of attachments for decision-making, for example when checking evidence before closing or escalating.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |

Output: `{ attachments: array }`.

```yaml
- name: list_attachments
  type: cases.getAllAttachments
  with:
    case_id: "{{ inputs.case_id }}"
```

### `cases.deleteAttachments` [cases-deleteattachments]

```{applies_to}
stack: ga 9.6+
serverless: ga
```

Delete one or more attachments from a case. The case activity records each deletion. If any ID doesn't match an attachment on the case, the step fails and deletes nothing.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `ids` | `with` | `string[]` | Yes | The `id` of each attachment to delete (1–100), from the [`cases.getAllAttachments`](#cases-getallattachments) output. Use the attachment's own `id`, not its `attachmentId`, which points to an alert, event, or saved object. |
| `include_related` | `with` | boolean | No | If `true`, the step also deletes the attachments that the deleted ones brought to the case, such as the alerts of an attack. Alerts that someone attached separately, or that another attack on the case includes, stay on the case. Defaults to `true`. |

Output: `{ case_id: string, ids: array }`.

```yaml
- name: list_attachments
  type: cases.getAllAttachments
  with:
    case_id: "{{ inputs.case_id }}"

- name: delete_first_attachment
  type: cases.deleteAttachments
  with:
    case_id: "{{ inputs.case_id }}"
    ids:
      - "{{ steps.list_attachments.output.attachments[0].id }}"
```

---

## Tags and assignees

### `cases.addTags` [cases-addtags]

Add tags to a case.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `tags` | `with` | `string[]` | Yes | Tags to add. |

### `cases.removeTags` [cases-removetags]

```{applies_to}
stack: ga 9.4.3!+
serverless: ga
```

Remove tags from a case. Pass the case ID and the list of tags to remove.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `tags` | `with` | `string[]` | Yes | Tags to remove. Tags that are not on the case are ignored. |

```yaml
- name: remove_case_tags
  type: cases.removeTags
  with:
    case_id: "{{ steps.create_case.output.case.id }}"
    tags: ["investigation", "high-priority"]
```

### `cases.assignCase` [cases-assigncase]

Assign a case to one or more users.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `assignees` | `with` | array | Yes | Array of `{ uid }` objects. |
| `version` | `with` | string | No | Case `version` from an earlier step's output. If the case changed after that version, the step fails. If you omit it, the step updates the latest version of the case. |

```yaml
- name: assign_oncall
  type: cases.assignCase
  with:
    case_id: "{{ steps.create_case.output.case.id }}"
    assignees:
      - uid: "{{ consts.oncall_uid }}"
```

### `cases.unassignCase` [cases-unassigncase]

Remove assignees from a case.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `assignees` | `with` | array | Yes | Array of `{ uid }` objects to remove. Pass an empty array (`[]`) to remove all assignees from the case. |
| `version` | `with` | string | No | Case `version` from an earlier step's output. If the case changed after that version, the step fails. If you omit it, the step updates the latest version of the case. |

---

## Update and delete observables

### `cases.updateObservable` [cases-updateobservable]

```{applies_to}
stack: ga 9.4+
serverless:
  security: ga
```

Update an observable on a case.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `observable_id` | `with` | string | Yes | The `id` of the observable to update, from the case's `observables`. |
| `value` | `with` | string | Yes | Updated value. |
| `description` | `with` | `string \| null` | No | Updated description. |

### `cases.deleteObservable` [cases-deleteobservable]

```{applies_to}
stack: ga 9.4+
serverless:
  security: ga
```

Delete an observable from a case.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `observable_id` | `with` | string | Yes | The `id` of the observable to delete, from the case's `observables`. |

### `cases.bulkDeleteObservables` [cases-bulkdeleteobservables]

```{applies_to}
stack: ga 9.6+
serverless:
  security: ga
```

Delete several observables from a case. If any ID doesn't match an observable on the case, the step fails and deletes nothing.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | `with` | string | Yes | The case's [UUID](/explore-analyze/cases/search-share-cases.md#case-identifiers). |
| `observable_ids` | `with` | `string[]` | Yes | The `id` of each observable to delete (1–50), from the case's `observables`. |

Output: `{ case_id: string, observable_ids: array }`.

```yaml
- name: remove_false_positives
  type: cases.bulkDeleteObservables
  with:
    case_id: "{{ steps.create_case.output.case.id }}"
    observable_ids:
      - "{{ steps.add_iocs.output.case.observables[0].id }}"
      - "{{ steps.add_iocs.output.case.observables[1].id }}"
```

---

## Push to external connector

### `cases.pushCases` [cases-pushcases]

```{applies_to}
stack: ga 9.4.4!+
serverless: ga
```

Push one or more cases to their configured external connector. Each case must have a connector configured; the step fails if any case in `case_ids` doesn't have one.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_ids` | `with` | `string[]` | Yes | Array of case [UUIDs](/explore-analyze/cases/search-share-cases.md#case-identifiers) to push. Each case must already have a connector configured. |

Output: `{ cases: array }`. Each element is the updated case object returned after the push.

```yaml
- name: push_case
  type: cases.pushCases
  with:
    case_ids:
      - "abc-123-def-456"
```

Push multiple cases in a single step:

```yaml
- name: push_cases
  type: cases.pushCases
  with:
    case_ids:
      - "abc-123-def-456"
      - "ghi-789-jkl-012"
```

---

## Delete

### `cases.deleteCases` [cases-deletecases]

Delete one or more cases permanently, including their attachments and comments.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `case_ids` | `with` | `string[]` | Yes | Array of case [UUIDs](/explore-analyze/cases/search-share-cases.md#case-identifiers) to delete. |

```yaml
- name: cleanup
  type: cases.deleteCases
  with:
    case_ids: ["old-case-1", "old-case-2"]
```

:::{warning}
Deleted cases can't be recovered. If you don't want to permanently delete a case, use [`cases.closeCase`](#cases-closecase) instead.
:::

## Migrating from `kibana.*` case aliases [workflows-cases-migration]

In 9.3, case management lived under the `kibana.*` namespace. Those step types remain as deprecated aliases so existing workflows keep running, but new workflows must use `cases.*`:

| Deprecated (9.3) | Current (9.4) |
|---|---|
| `kibana.createCase`, `kibana.createCaseDefaultSpace` | [`cases.createCase`](#cases-createcase) |
| `kibana.getCase`, `kibana.getCaseDefaultSpace` | [`cases.getCase`](#cases-getcase) |
| `kibana.updateCase`, `kibana.updateCaseDefaultSpace` | [`cases.updateCase`](#cases-updatecase) |
| `kibana.addCaseComment`, `kibana.addCaseCommentDefaultSpace` | [`cases.addComment`](#cases-addcomment) |

Refer to [Migrate from 9.3 to 9.4](/explore-analyze/workflows/authoring-techniques/migrate-from-9-3.md) for side-by-side replacement patterns.

## Related

- [Alert triggers](/explore-analyze/workflows/triggers/alert-triggers.md): The primary source of cases in a SOC workflow.
- [Cases triggers](/explore-analyze/workflows/triggers/event-driven-triggers.md#cases-triggers): Run a workflow when someone creates or updates a case.
- [AI steps](/explore-analyze/workflows/steps/ai-steps.md): Use an AI classification or summary to enrich a case description.
- [Kibana Cases documentation](/solutions/security/investigate/security-cases.md): The Cases feature in {{elastic-sec}}.
