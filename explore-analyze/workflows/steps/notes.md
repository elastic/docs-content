---
navigation_title: Notes
applies_to:
  stack: preview 9.6+
  serverless: preview
description: Manage notes on alerts, attacks, and documents from a workflow with the security.createNote, security.getNotes, security.updateNote, and security.deleteNote action steps in Elastic Security.
products:
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
---

# Notes action steps [workflows-notes-steps]

Notes action steps let workflows create, read, update, and delete [notes](/solutions/security/investigate/notes.md) on alerts, [attacks](/solutions/security/ai/attack-discovery/manage-discoveries-from-attacks-page.md), and other documents in {{elastic-sec}}. Use these named steps instead of a generic [`kibana.request`](/explore-analyze/workflows/steps/kibana.md#kibana-request) call to the notes API.

Use notes steps to:

- Write an AI classification verdict to the alert it analyzed.
- Add the same triage note to every alert a workflow closes.
- Check whether an alert already has a note before you add one.

To run a workflow when someone adds or edits a note, use the [`security.noteCreated`](/explore-analyze/workflows/triggers/event-driven-triggers.md#security-notecreated-trigger) and [`security.noteUpdated`](/explore-analyze/workflows/triggers/event-driven-triggers.md#security-noteupdated-trigger) triggers.

## Shared conventions [workflows-notes-conventions]

**Privileges.** The user whose privileges authorize the run needs the **Notes** feature privilege under **Security** in {{kib}}: **Read** for `security.getNotes`, and **All** for the other three steps. To find out which user that is, refer to [Whose privileges authorize a run](/explore-analyze/workflows/authorization.md#workflows-authorization-user).

**Note limit.** A document can have up to 100 notes that aren't attached to a [Timeline](/solutions/security/investigate/timeline.md). Notes that these steps create aren't attached to a Timeline, so they count toward the limit. After a document reaches it, `security.createNote` fails for that document.

:::{include} ../_snippets/schema-location-legend.md
:::

## Find document and note IDs [workflows-notes-ids]

`document_id` takes a document's ID, the value of its `_id` field. In an alert-triggered workflow, `event.alerts[0]._id` is the ID of the first alert. An [`elasticsearch.search`](/explore-analyze/workflows/steps/elasticsearch.md#example-search-for-documents) step returns the ID of each document it finds, such as `steps.<step_name>.output.hits.hits[0]._id`.

The {{elastic-sec}} UI doesn't show note IDs. In a workflow, get them from an earlier step: `note_id` from `security.createNote`, or `notes[].note_id` from `security.getNotes`. Outside a workflow, the [Get notes]({{kib-apis}}operation/operation-getnotes) API returns each note's ID in `noteId`.

## Step catalog [workflows-notes-catalog]

Jump to any step:

[`security.createNote`](#security-createnote) ·
[`security.getNotes`](#security-getnotes) ·
[`security.updateNote`](#security-updatenote) ·
[`security.deleteNote`](#security-deletenote)

---

### `security.createNote` [security-createnote]

Add a note to an alert, attack, or other document.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `text` | `with` | string | Yes | The note's content. Supports Markdown. From 1 to 60,000 characters. |
| `document_id` | `with` | string | Yes | The ID of the alert, attack, or other document to add the note to, such as `event.alerts[0]._id` for the first alert that triggered the workflow. To get IDs from search results instead, refer to [Find document and note IDs](#workflows-notes-ids). |

The following step adds the output of an earlier `generate_summary` step as a note on the first alert that triggered the workflow.

```yaml
- name: create_note
  type: security.createNote
  with:
    text: "{{ steps.generate_summary.output.summary }}"
    document_id: "{{ event.alerts[0]._id }}"
```

### `security.getNotes` [security-getnotes]

Get every note on an alert, attack, or other document, including notes added from a Timeline.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `document_id` | `with` | string | Yes | The ID of the alert, attack, or other document to get notes from, such as `event.alerts[0]._id` for the first alert that triggered the workflow. To get IDs from search results instead, refer to [Find document and note IDs](#workflows-notes-ids). |

The following steps get the notes on the first alert that triggered the workflow and print each one.

```yaml
- name: get_notes
  type: security.getNotes
  with:
    document_id: "{{ event.alerts[0]._id }}"

- name: print_notes
  type: foreach
  foreach: "${{ steps.get_notes.output.notes }}"
  steps:
    - name: print_note
      type: console
      with:
        message: "Note {{ foreach.item.note_id }}: {{ foreach.item.text }}"
```

### `security.updateNote` [security-updatenote]

Replace a note's text. The note stays on the same document, and stays attached to its Timeline if it has one.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `note_id` | `with` | string | Yes | The ID of the note to update, such as `note_id` from an earlier `security.createNote` step. The {{elastic-sec}} UI doesn't show note IDs. To get them from `security.getNotes` or the notes API, refer to [Find document and note IDs](#workflows-notes-ids). |
| `document_id` | `with` | string | Yes | The ID of the alert, attack, or other document the note is on. If the note isn't on this document, the step fails. |
| `text` | `with` | string | Yes | The new content, which replaces the note's current text. Supports Markdown. From 1 to 60,000 characters. |

The following step replaces the text of the note from the `create_note` step.

```yaml
- name: update_note
  type: security.updateNote
  with:
    note_id: "{{ steps.create_note.output.note_id }}"
    document_id: "{{ event.alerts[0]._id }}"
    text: "Updated with enrichment findings: {{ steps.enrich.output.summary }}"
```

### `security.deleteNote` [security-deletenote]

Delete one or more notes.

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `ids` | `with` | `string \| string[]` | Yes | The IDs of the notes to delete, as one ID or an array of IDs. To delete every note on a document, pass the `note_id` values from `security.getNotes`, as in the following example. For other ways to get note IDs, refer to [Find document and note IDs](#workflows-notes-ids). |

The following steps delete every note on the first alert that triggered the workflow. The `map` filter turns the `notes` array into a list of note IDs.

```yaml
- name: list_notes
  type: security.getNotes
  with:
    document_id: "{{ event.alerts[0]._id }}"

- name: delete_notes
  type: security.deleteNote
  with:
    ids: "${{ steps.list_notes.output.notes | map: 'note_id' }}"
```

## Output [workflows-notes-output]

Each step returns the fields that list it in the Returned by column. The `notes[]` fields describe each note in the `notes` array, and any of them can be `null`. If a step fails, it returns an error instead of output.

| Field | Type | Returned by | Description |
|---|---|---|---|
| `success` | `boolean` | Every notes step | `true` when the step succeeds. |
| `note_id` | `string` | `security.createNote`, `security.updateNote` | The ID of the note the step created or updated. |
| `message` | `string` | `security.createNote`, `security.updateNote`, `security.deleteNote` | A confirmation message. For `security.deleteNote`, the message reports how many note IDs were in `ids`. |
| `total_count` | `number` | `security.getNotes` | The number of notes returned. `0` if the document has no notes. |
| `notes` | `array` | `security.getNotes` | The notes on the document. Empty if the document has no notes. |
| `notes[].note_id` | `string` | `security.getNotes` | The note's ID. |
| `notes[].text` | `string` | `security.getNotes` | The note's content. |
| `notes[].document_id` | `string` | `security.getNotes` | The ID of the document the note is on. |
| `notes[].timeline_id` | `string` | `security.getNotes` | The ID of the Timeline the note belongs to, if any. |
| `notes[].created_by` | `string` | `security.getNotes` | The user who created the note. |
| `notes[].created` | `number` | `security.getNotes` | When the note was created, as a Unix timestamp in milliseconds. |
| `notes[].updated_by` | `string` | `security.getNotes` | The user who last updated the note. |
| `notes[].updated` | `number` | `security.getNotes` | When the note was last updated, as a Unix timestamp in milliseconds. |
| `notes[].version` | `string` | `security.getNotes` | The note's internal version, which changes each time the note is updated. |

## Related

- [Security action steps](/explore-analyze/workflows/steps/security.md): Overview of the `security.*` step namespace.
- [Alert triage action steps](/explore-analyze/workflows/steps/alert-triage.md): Close or tag the alerts you annotate.
- [Attack triage action steps](/explore-analyze/workflows/steps/attack-triage.md): Set the status, tags, and assignees of the attacks you annotate.
- [Cases action steps](/explore-analyze/workflows/steps/cases.md): Add an alert or attack to a case.
- [Alert triggers](/explore-analyze/workflows/triggers/alert-triggers.md): Run a workflow when a detection rule generates alerts.
- [{{elastic-sec}} triggers](/explore-analyze/workflows/triggers/event-driven-triggers.md#security-triggers-event-driven): Run a workflow when someone adds or edits a note, with `security.noteCreated` and `security.noteUpdated`.
- [Investigate notes](/solutions/security/investigate/notes.md): Notes in the {{elastic-sec}} UI.
- [Alert analysis workflow](/explore-analyze/workflows/use-cases/security/automate-security-operations/alert-analysis-workflow.md): An Elastic-managed workflow that writes its verdicts to notes.
