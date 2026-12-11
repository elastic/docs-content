---
navigation_title: Exceptions
applies_to:
  serverless: ga
  stack: ga 9.6+
description: Add exception items to detection rules and shared exception lists from a workflow with the security.createRuleException and security.createExceptionListItem action steps in Elastic Security.
products:
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
---

# Exceptions action steps [workflows-exceptions-steps]

Exceptions action steps let workflows add an [exception](/solutions/security/detect-and-alert/add-manage-exceptions.md) to a detection rule or to an exception list in {{elastic-sec}}. After the step runs, the affected rules stop generating alerts for events that match the exception. Use these named steps instead of a generic [`kibana.request`](/explore-analyze/workflows/steps/kibana.md#kibana-request) call to the exceptions APIs.

The two steps differ in which rules the exception affects:

| Step | Adds the item to | Affects |
|---|---|---|
| [`security.createRuleException`](#security-createruleexception) | The rule's default exception list. The step creates the list if the rule doesn't have one. | Only that rule. |
| [`security.createExceptionListItem`](#security-createexceptionlistitem) | An existing exception list, usually a [shared exception list](/solutions/security/detect-and-alert/create-manage-shared-exception-lists.md). The step fails if the list doesn't exist. | Every rule that uses the list. |

Use exceptions steps to:

- Exclude a host from a rule during a maintenance window.
- Add a scanner's IP address to a shared allowlist after an alert confirms it.
- Keep an exception up to date from a scheduled workflow without creating duplicates.

## Shared conventions [workflows-exceptions-conventions]

**Privileges.** The user whose privileges authorize the run needs the [exception privileges](/solutions/security/detect-and-alert/add-manage-exceptions.md#exception-privileges). To find out which user that is, refer to [Whose privileges authorize a run](/explore-analyze/workflows/authorization.md#workflows-authorization-user).

:::{include} ../_snippets/schema-location-legend.md
:::

## Exception item parameters [workflows-exceptions-item-parameters]

Both steps take these parameters to describe the exception item.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `name` | `with` | string | Yes | The exception's name in {{elastic-sec}}. Up to 256 characters. |
| `description` | `with` | string | Yes | Why the exception exists. Up to 2,048 characters. To leave it empty, set it to `""`. |
| `entries` | `with` | array | Yes | The conditions an event must match for the exception to apply, from 1 to 100. For the operators each condition can use and the value each operator takes, refer to [Define conditions](#workflows-exceptions-conditions). |
| `item_id` | `with` | string | No | A stable ID that prevents duplicate items when the workflow runs again. For what the step does when an item with this ID already exists, refer to [Avoid duplicate items](#workflows-exceptions-item-id). |
| `overwrite` | `with` | boolean | No | Sets what happens when an item with the same `item_id` is already on the list. With `false` (default), the step leaves the existing item unchanged. With `true`, the step updates the existing item with this step's values. Requires `item_id`. |
| `os_types` | `with` | `string[]` | No | Limits the exception to events from hosts that run these operating systems. Accepts `linux`, `macos`, and `windows`. Omit to apply the exception on every operating system. |
| `tags` | `with` | `string[]` | No | Labels to organize exception items. Up to 50 tags, each up to 256 characters. |
| `expire_time` | `with` | string | No | When the exception stops applying, as an ISO 8601 date and time, such as `2027-01-01T00:00:00Z`. Omit to keep the exception until someone removes it. |
| `comments` | `with` | `string[]` | No | Comments to add to the item. Up to 50 comments, each up to 1,024 characters. When the step overwrites an existing item, it ignores this parameter. |

### Define conditions [workflows-exceptions-conditions]

The exception applies only when an event matches every condition in `entries`. To exclude events that match any one of several conditions, create a separate item for each condition.

Each condition has a `field`, an `operator`, and, for most operators, a value to compare. The operator sets which value key the condition takes:

| Operator | Matches events where the field | Value key |
|---|---|---|
| `is`, `is_not` | Equals, or doesn't equal, the value. | `value`: One value. |
| `is_one_of`, `is_not_one_of` | Equals any of the values, or none of them. | `values`: An array of 1 to 1,000 values. |
| `matches`, `does_not_match` | Matches, or doesn't match, a pattern. `*` matches any number of characters, and `?` matches one character. | `value`: One pattern. |
| `exists`, `does_not_exist` | Is present, or missing. | None. |
| `is_in_list`, `is_not_in_list` | Has, or doesn't have, a value in a [value list](/solutions/security/detect-and-alert/create-manage-value-lists.md). | `list`: The value list's `id` and `type`, such as `ip` or `keyword`. |

Use only the value key that the operator takes, or the condition fails validation. An item that uses `is_in_list` or `is_not_in_list` can't include conditions with other operators.

For how matching works on each field type, and which characters to escape, refer to [Configure exception conditions](/solutions/security/detect-and-alert/add-manage-exceptions.md#configure-exception-conditions).

These steps can't add conditions on [nested fields](/solutions/security/detect-and-alert/add-manage-exceptions.md#nested-field-list), such as many {{elastic-endpoint}} fields. Add those exceptions in the {{elastic-sec}} UI instead.

### Avoid duplicate items [workflows-exceptions-item-id]

Without `item_id`, each run creates a new item, so retries, scheduled runs, and loops add duplicates. To prevent this, set `item_id` to a value that stays the same across runs, such as `maintenance-window-{{ event.alerts[0].host.name }}`.

When an item with that `item_id` is already on the target list, the step doesn't create a new item. By default, the step leaves the existing item unchanged and returns it. If `overwrite` is `true`, the step updates the existing item with this step's values, and the item keeps its existing comments. In both cases, the step succeeds and reports the result in `outcome`.

:::{important}
Use an `item_id` that no other exception list uses. If an item with that `item_id` is already on a different list, the step fails and leaves that item unchanged. The error message names the other list.
:::

## Step catalog [workflows-exceptions-catalog]

Jump to either step:

[`security.createRuleException`](#security-createruleexception) ·
[`security.createExceptionListItem`](#security-createexceptionlistitem)

---

### `security.createRuleException` [security-createruleexception]

Add an exception that affects only one detection rule. The step adds it to the rule's default exception list, and creates the list if needed.

`rule_id` takes the rule's UUID (its `id`), not the rule's `rule_id` field. In an alert-triggered workflow, `event.rule.id` is the UUID of the rule that generated the alerts. In {{elastic-sec}}, the UUID is the part of the rule details page URL that follows `/rules/id/`.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `rule_id` | `with` | string | Yes | The UUID of the rule to add the exception to. |

The step also takes the [exception item parameters](#workflows-exceptions-item-parameters).

The following step excludes an alert's host from the rule that generated the alert, until the start of 2027. Because `item_id` includes the host name, a later run for the same host updates the existing item instead of adding another one.

```yaml
- name: exclude_maintenance_host
  type: security.createRuleException
  with:
    rule_id: "{{ event.rule.id }}"
    item_id: "maintenance-window-{{ event.alerts[0].host.name }}"
    overwrite: true
    name: "Exclude maintenance host"
    description: "Host is under maintenance"
    expire_time: "2027-01-01T00:00:00Z"
    entries:
      - field: host.name
        operator: is
        value: "{{ event.alerts[0].host.name }}"
```

### `security.createExceptionListItem` [security-createexceptionlistitem]

Add an exception item to an existing exception list, which affects every rule that uses the list. The step fails if the list doesn't exist.

To find a list's `list_id`, open the list from the **Shared exception lists** page. The ID appears next to **List ID** in the page header. To create a list or link it to rules, refer to [Create and manage shared exception lists](/solutions/security/detect-and-alert/create-manage-shared-exception-lists.md).

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `list_id` | `with` | string | Yes | The `list_id` of the list to add the item to. |
| `namespace_type` | `with` | string | No | Where the step looks for the list. With `single` (default), the step looks in the current [space](/deploy-manage/manage-spaces.md). With `agnostic`, the step looks for a list that's available in all spaces. |

The step also takes the [exception item parameters](#workflows-exceptions-item-parameters).

The following step adds an item that excludes events whose source IP address is in the `approved_scanner_ips` value list.

```yaml
- name: allow_approved_scanners
  type: security.createExceptionListItem
  with:
    list_id: corporate-allowlist
    name: "Allow approved scanner IPs"
    description: "Source IPs of the approved scanners"
    entries:
      - field: source.ip
        operator: is_in_list
        list:
          id: approved_scanner_ips
          type: ip
```

The following complete workflow runs daily. Because the item has a fixed `item_id` and `overwrite: true`, each run updates the same item instead of adding a new one.

```yaml
name: security--refresh-scanner-allowlist
description: Keep the scanner allowlist item current.
enabled: true

version: "1"

triggers:
  - type: scheduled
    with:
      every: "1d"

consts:
  allowlist_id: corporate-allowlist
  scanner_host: build-agent-01

steps:
  - name: add_allowlist_item
    type: security.createExceptionListItem
    with:
      list_id: "{{ consts.allowlist_id }}"
      item_id: "allowlisted-host-{{ consts.scanner_host }}"
      overwrite: true
      name: "Allow {{ consts.scanner_host }}"
      description: "Reviewed build agent"
      entries:
        - field: host.name
          operator: is
          value: "{{ consts.scanner_host }}"
```

## Output [workflows-exceptions-output]

Both steps return the item they created, skipped, or updated. The step fails only on an error, such as a missing rule or list.

| Field | Type | Description |
|---|---|---|
| `id` | `string` | The item's unique ID in {{kib}}. |
| `item_id` | `string` | The item's `item_id`. If you didn't set one, {{kib}} generates it. |
| `list_id` | `string` | The list the item is on. For `security.createRuleException`, this is the rule's default list. |
| `namespace_type` | `string` | `single` if the list is in one space, or `agnostic` if it's available in all spaces. Always `single` for a rule's default list. |
| `name` | `string` | The item's name. |
| `created_at` | `string` | When the item was created. |
| `created_by` | `string` | The user who created the item. |
| `expire_time` | `string` | When the exception stops applying. Present only when the item has an expiration time. |
| `outcome` | `string` | What the step did. `created` means the step added a new item. `skipped` means an item with the same `item_id` already existed, so the step didn't change it. `overwritten` means the step updated that existing item. |

## Related

- [Security action steps](/explore-analyze/workflows/steps/security.md): Overview of the `security.*` step namespace.
- [Detection rules action steps](/explore-analyze/workflows/steps/detection-rules.md): Enable or disable detection rules.
- [Add and manage exceptions](/solutions/security/detect-and-alert/add-manage-exceptions.md): How exceptions and exception lists work in {{elastic-sec}}.
- [Create and manage shared exception lists](/solutions/security/detect-and-alert/create-manage-shared-exception-lists.md): Create the lists that `security.createExceptionListItem` adds to.
- [Create and manage value lists](/solutions/security/detect-and-alert/create-manage-value-lists.md): Value lists used by the `is_in_list` and `is_not_in_list` operators.
- [Kibana action steps](/explore-analyze/workflows/steps/kibana.md): Generic `kibana.request` for other exceptions API calls.
