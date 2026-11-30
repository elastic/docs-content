---
navigation_title: Notes
applies_to:
  serverless: preview
  stack: preview 9.6+
description: Reference for the security.createNote, security.getNotes, security.updateNote, and security.deleteNote action steps that let workflows manage notes on alerts, attacks, and documents in Elastic Security.
products:
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
---

# Notes action steps [workflows-notes-steps]

Notes action steps let workflows create, read, update, and delete [notes](/solutions/security/investigate/notes.md) on alerts, attacks, and other {{es}} documents in {{elastic-sec}}. Use these named steps instead of a generic [`kibana.request`](/explore-analyze/workflows/steps/kibana.md#kibana-request) call to the notes API.

Use notes steps for patterns like:

- Write an AI classification verdict to the alert it analyzed.
- Add the same triage note to every alert a workflow closes.
- Check whether an alert already has a note before writing one.

## Shared conventions [workflows-notes-conventions]

All four notes steps share the same conventions.

**Privileges.** The identity running the workflow needs the **Notes** feature privilege under **Security** in {{kib}}: Read for `security.getNotes`, and all for the other three steps.

**All parameters live under `with`.**

**Notes attach to a document by its {{es}} `_id`.** `document_id` is the `_id` of an alert, an attack, or any other document, so one step covers every object type. These steps don't create or manage Timeline notes.

**Markdown and length.** The `text` of a note supports Markdown and can be up to 60,000 characters. A document can carry up to 100 notes, so a workflow that creates notes in a loop might hit that limit.

**Chain steps with `note_id`.** Step outputs use `snake_case` field names. Use `steps.<name>.output.note_id` from `security.createNote`, or `foreach.item.note_id` over `security.getNotes` output, in a later update or delete step.

**Parameter names differ between steps.** Create and get take `document_id`. Update takes `note_id`, `document_id`, and `text`. Delete takes `ids`, which accepts one note ID or an array.

:::{include} ../_snippets/schema-location-legend.md
:::

## Step catalog [workflows-notes-catalog]

Jump to any step:

[`security.createNote`](#security-createnote) ·
[`security.getNotes`](#security-getnotes) ·
[`security.updateNote`](#security-updatenote) ·
[`security.deleteNote`](#security-deletenote)

---

### `security.createNote` [security-createnote]

Create a note on an alert, attack, or document. The returned `note_id` identifies the note in later update or delete steps.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `text` | `with` | string | Yes | The note text. Markdown is supported. 1 to 60,000 characters. |
| `document_id` | `with` | string | Yes | The {{es}} `_id` of the alert, attack, or document to attach the note to. |

The step returns `{ success: boolean, note_id: string, message: string }`.

```yaml
- name: create_note
  type: security.createNote
  with:
    text: "{{ steps.generate_summary.output.summary }}"
    document_id: "{{ event.alerts[0]._id }}"
```

### `security.getNotes` [security-getnotes]

Retrieve every note attached to an alert, attack, or document.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `document_id` | `with` | string | Yes | The {{es}} `_id` of the alert, attack, or document. |

The step returns `{ success: boolean, total_count: number, notes: array }`. Each entry in `notes` has `note_id`, `text`, `document_id`, `timeline_id`, `created_by`, `created`, `updated_by`, `updated`, and `version`. The `created` and `updated` values are Epoch timestamps in milliseconds. Any field might be `null`.

```yaml
- name: get_notes
  type: security.getNotes
  with:
    document_id: "{{ event.alerts[0]._id }}"

- name: print_notes
  type: foreach
  foreach: "${{ steps.get_notes.output.notes | json }}"
  steps:
    - name: print_note
      type: console
      with:
        message: "Note {{ foreach.item.note_id }}: {{ foreach.item.text }}"
```

### `security.updateNote` [security-updatenote]

Replace the text of an existing note. The note keeps its document, and its Timeline association if it has one. The step fails if the note isn't on the given document.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `note_id` | `with` | string | Yes | The ID of the note to update. |
| `document_id` | `with` | string | Yes | The {{es}} `_id` of the alert, attack, or document the note is attached to. |
| `text` | `with` | string | Yes | The new note text. Replaces the existing text. Markdown is supported. 1 to 60,000 characters. |

The step returns `{ success: boolean, note_id: string, message: string }`.

```yaml
- name: update_note
  type: security.updateNote
  with:
    note_id: "{{ steps.create_note.output.note_id }}"
    document_id: "{{ event.alerts[0]._id }}"
    text: "Updated with enrichment findings: {{ steps.enrich.output.summary }}"
```

### `security.deleteNote` [security-deletenote]

Delete one or more notes by note ID. Unlike the other notes steps, this step doesn't take a `document_id`.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `ids` | `with` | `string \| string[]` | Yes | One note ID, or an array of note IDs. |

The step returns `{ success: boolean, message: string }`. The message includes the number of deleted notes.

```yaml
- name: get_notes
  type: security.getNotes
  with:
    document_id: "{{ event.alerts[0]._id }}"

- name: delete_notes
  type: security.deleteNote
  with:
    ids: "${{ steps.get_notes.output.notes | map: 'note_id' }}"
```

## Related

- [Security action steps](/explore-analyze/workflows/steps/security.md): Overview of the `security.*` step namespace.
- [Alert triage action steps](/explore-analyze/workflows/steps/alert-triage.md): Close or tag the alerts you annotate.
- [Investigate notes](/solutions/security/investigate/notes.md): Notes in the {{elastic-sec}} UI.
- [Alert analysis workflow](/explore-analyze/workflows/use-cases/security/automate-security-operations/alert-analysis-workflow.md): An Elastic-managed workflow that writes its verdicts to notes.
