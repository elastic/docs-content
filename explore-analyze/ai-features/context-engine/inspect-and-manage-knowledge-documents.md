---
navigation_title: "Manage knowledge documents"
description: Find and inspect knowledge documents, edit, delete, or restore them in Kibana, and manage them through Context Engine workflow steps.
type: how-to
applies_to:
  stack: experimental 9.7
  serverless: experimental
products:
  - id: elasticsearch
  - id: kibana
  - id: observability
  - id: security
---

# Inspect and manage knowledge documents in {{context-engine}}

:::{include} _snippets/hidden-docs-notice.md
:::

Inspect [knowledge documents](concepts.md#knowledge-documents) in an [AI index](concepts.md#ai-indices) from {{kib}}, and change them through [workflows](/explore-analyze/workflows.md). To correct generated context, update and rerun the owning [automation](create-and-manage-automations.md). When a workflow needs to create, update, or delete individual knowledge documents, use the dedicated {{context-engine}} workflow steps.

You can also [edit, delete, and restore individual knowledge documents](#change-knowledge-document-in-kibana) from their detail view in {{kib}}.

## Before you begin

Requirements depend on what you want to do:

- To inspect knowledge documents:
    - An AI index that contains at least one knowledge document.
    - The **Read** privilege for the **Context Engine** feature.
    - The `read` and `view_index_metadata` index privileges on the backing index (`ai-index-*`).
- To edit, delete, or restore knowledge documents in {{kib}}:
    - The **All** privilege for the **Context Engine** feature.
    - {{es}} write access to the backing index.
- To create, update, or delete knowledge documents with workflows:
    - A custom AI index.
    - The **All** privilege for the **Context Engine** feature.
    - Permission to edit and run workflows.
    - {{es}} write access to the backing index. If an operation creates the backing index, you also need permission to create it.

You can inspect knowledge documents in a [managed AI index](concepts.md#managed-ai-indices), such as the one {{agent-builder}} provides, but you should not change them. Elastic writes the knowledge documents in a managed AI index.

## Inspect a knowledge document in {{kib}}

The knowledge document detail view shows the generated content and the metadata that identifies where it came from and when it changed.

1. Find **Context** in the navigation menu or use the global search field.
2. Open the AI index that contains the knowledge document.
3. Select the **Knowledge documents** tab.
4. Optional: Filter the table by knowledge document type.
5. Select a knowledge document.
6. On the **Content** tab, review its generated content and metadata.
7. Select the **Document** tab to inspect the complete stored document.

Confirm that the title, type, status, and timestamps identify the knowledge document you expected. The knowledge document workflow steps automatically record provenance, including the workflow ID and run ID. Inspect these fields on the **Document** tab when you need to trace a knowledge document to the workflow run that wrote it; you do not need to populate them yourself.

To assess whether the content is accurate and useful to an agent, refer to [Evaluate and improve knowledge documents](evaluate-and-improve-knowledge-documents.md).

<!-- Verify labels and add a screenshot after elastic/kibana#297691 and the planned follow-up knowledge document visualization changes land.

The following image shows the knowledge documents table and its type filter:

:::{image} images/knowledge-indicators-table.png
:alt: Knowledge documents table showing knowledge document titles, types, statuses, and update times
:width: 800px
:screenshot:
:::
-->

## Edit, delete, or restore a knowledge document in {{kib}} [change-knowledge-document-in-kibana]

With the **All** privilege for the **Context Engine** feature, you can change an individual knowledge document from its detail view. Users with the **Read** privilege don't see these actions.

These actions change only the stored knowledge document. They don't change the automation that generated it. If a later automation run would write the same knowledge document again, update that automation as well.

### Edit a knowledge document's content

1. Open the knowledge document.
2. Select **Edit**.
3. Change the Markdown content in the editor.
4. Select **Save**.

You can edit only the content. The title, type, and other fields stay unchanged. To discard your changes, select **Cancel**. If you leave the page while editing, {{kib}} asks whether to discard your unsaved changes.

### Delete a knowledge document [delete-knowledge-document-in-kibana]

1. Open the knowledge document. If you are editing its content, save or cancel your changes first.
2. Select **Delete**.

Deleting a knowledge document changes its lifecycle status to deleted and keeps the stored document. Agents no longer retrieve it, and the **Knowledge documents** tab shows it only when you filter by the **Deleted** status. You can't edit a deleted knowledge document until you restore it.

For a data-stream-backed AI index, each edit, delete, or restore appends a revision instead of changing the existing document. Discover can therefore show earlier revisions of the knowledge document.

### Restore a deleted knowledge document [restore-knowledge-document-in-kibana]

1. On the AI index's **Knowledge documents** tab, set the status filter to **Deleted**.
2. Select the knowledge document.
3. Select **Restore**.

Restoring a knowledge document changes its lifecycle status back to active without changing its content. Agents can retrieve it again.

## Inspect raw knowledge documents

Use [Discover](/explore-analyze/discover.md) when you need to compare several raw knowledge documents or inspect their stored fields.

1. On the AI index's **Knowledge documents** tab, select **View raw docs in Discover**.

    Discover reads the backing index directly, so it also shows knowledge documents that the query operation hides, such as deleted knowledge documents, knowledge documents that failed verification, and knowledge documents from other spaces. For details, refer to [How retrieval works](use-an-ai-index.md#how-retrieval-works).

2. In Discover, filter the documents to the knowledge document or set of knowledge documents you want to inspect.
3. Review their content, timestamps, lifecycle status, references, and provenance.

Use Discover for inspection. To retrieve knowledge documents programmatically, use the list, describe, and query APIs described in [Query with APIs](retrieve-context-from-ai-index.md#query-with-apis). To change knowledge documents, [edit, delete, or restore them in {{kib}}](#change-knowledge-document-in-kibana) or use the supported workflow steps instead of editing the backing index directly.

## Choose how to change a knowledge document

How you change a knowledge document depends on how it was created and whether the change must survive future automation runs:

| Situation | Recommended action |
|---|---|
| Generated content is incomplete or incorrect | Edit the source or owning automation, then run the automation again. |
| One knowledge document needs a correction that no later automation run replaces | [Edit its content in {{kib}}](#change-knowledge-document-in-kibana). |
| A deleted knowledge document must be retrieved again | [Restore it in {{kib}}](#restore-knowledge-document-in-kibana). |
| A workflow maintains a long-lived knowledge document across runs | Use `context-engine.updateKi` with a stable knowledge document ID. |
| A workflow must write a new knowledge document | Use `context-engine.createKi`. |
| A knowledge document must no longer be retrieved | Use `context-engine.deleteKi`, then update its automation if another run would recreate it. |
| The knowledge document belongs to a managed AI index | Do not change it. Elastic writes the knowledge documents in a managed AI index. |

Changing the automation is the preferred way to correct generated content because later runs reproduce the improvement. A direct update is appropriate when updating the knowledge document is part of the workflow's intended design.

## Manage knowledge documents in a workflow

Add knowledge document management steps to an existing automation or to another workflow that intentionally maintains knowledge documents:

1. Open the workflow in the [Workflows YAML editor](/explore-analyze/workflows/authoring-techniques/use-yaml-editor.md).
2. Add the appropriate create, update, or delete step.
3. Test the workflow and inspect the step output.
4. Save and run the workflow.
5. Return to the AI index's **Knowledge documents** tab and confirm the result.

The following examples show the inputs for each operation.

### Create a knowledge document

Use `context-engine.createKi` with `verifiers` to check a knowledge document before writing it. This is the recommended approach when a knowledge document must pass verification before it becomes available for retrieval. Set `ki_id` to a stable value when later runs must address the same logical knowledge document.

The following example combines the built-in `esql-valid-syntax` verifier with a custom verifier workflow. `check-ki-content` is the name of the workflow defined in [Add a custom verifier](#add-custom-ki-verifier). Create and enable that workflow before running this step.

```yaml
- name: create_ki
  type: context-engine.createKi
  with:
    ai_index_id: "support-context"
    ki_id: "account-123-support-connection-456-cases"
    verifiers:
      - "esql-valid-syntax"
      - workflow_id: "check-ki-content"
    ki:
      type: "support.recurring_issue"
      title: "Recurring support case patterns"
      description: "Patterns found across the support cases analyzed by the workflow."
      content: "The cases in this support connection describe configuration and capacity issues. Use this context when investigating recurring support problems for this account."
      attributes:
        account_id: "account-123"
        connection_id: "support-connection-456"
        object_id: "cases"
      tags:
        - "support"
        - "recurring-issue"
```

Use `attributes` for structured identifiers that you need to filter on, such as the account, connection, and object represented by a knowledge document. Use `content` to explain what the source contains and when it is useful. These attribute names are examples for this use case, not required knowledge document fields. Storing an account or user identifier does not itself restrict access to the knowledge document.

When one workflow writes knowledge documents for multiple accounts or connections, give each logical knowledge document a distinct, stable `ki_id`. The example combines the account, connection, and object identifiers so that later runs address the same knowledge document without replacing another account's context.

For an index-backed AI index, another create operation with the same `ki_id` replaces the document. For a data-stream-backed AI index, it appends a revision.

When verification passes, the step writes the knowledge document and returns its `id` and the `verification` results. If any verifier fails, the step returns `verification.passed: false` and writes the knowledge document with the lifecycle status `verification_failed`. The query operation leaves out knowledge documents with this status. Inspect `verification.results` for the outcome of each verifier. A completed step does not by itself mean that a knowledge document passed verification.

For knowledge documents that contain ES|QL, you can also add the built-in `esql-valid-syntax` and `esql-valid-runtime` verifiers, which check the queries in `attributes.esql`. Parsing and running a query does not establish that it answers the intended question.

### Add a custom verifier [add-custom-ki-verifier]

A custom verifier is a workflow that receives the candidate knowledge document as `inputs.ki` and returns a boolean `passed` result, with an optional `reason`. Create and enable the workflow in the same {{kib}} space as the calling workflow. In the `verifiers` list, set `workflow_id` to the verifier workflow's ID. {{kib}} derives the ID from the workflow's `name` when you create it, so the ID for this example is `check-ki-content`.

For example, this verifier rejects a knowledge document when its `content` field is missing or empty:

```yaml
name: check-ki-content
enabled: true
triggers:
  - type: manual
inputs:
  - name: ki
    type: object
    required: true
outputs:
  - name: passed
    type: boolean
  - name: reason
    type: string
steps:
  - name: check_content
    type: if
    condition: 'inputs.ki.content: * and not inputs.ki.content: ""'
    steps:
      - name: accept_ki
        type: workflow.output
        with:
          passed: true
          reason: "The knowledge document has content."
    else:
      - name: reject_ki
        type: workflow.output
        with:
          passed: false
          reason: "The knowledge document content is missing or empty."
```

Test the verifier with a knowledge document that contains content and one that does not. Confirm that it returns `passed: true` and `passed: false`, respectively. This example checks only whether content is present. Add checks appropriate to your use case to assess the generated information.

For the workflow input and output contract, refer to [](/explore-analyze/workflows/authoring-techniques/compose-workflows.md#workflows-compose-contract).

### Run verification separately

Use `context-engine.verifyKi` when your workflow needs to decide what to do with verification results independently of writing a knowledge document. For example:

- Verify a candidate before creation, inspect the results, and intentionally write it even if a check fails. In this case, call `context-engine.createKi` without `verifiers` after applying your workflow's decision logic.
- Retrieve existing knowledge documents in a separate workflow, verify them, and use `context-engine.deleteKi` to remove those that fail the required checks.

The step accepts the knowledge document and the same `verifiers` list as `context-engine.createKi`. It returns `passed` and `results` without writing, updating, or deleting the knowledge document. Your workflow must explicitly perform any subsequent action.

### Update a knowledge document

Use `context-engine.updateKi` to change selected fields of an existing knowledge document. Fields that you omit remain unchanged, while arrays that you provide replace the existing arrays.

```yaml
- name: update_ki
  type: context-engine.updateKi
  with:
    ai_index_id: "support-context"
    ki_id: "account-123-support-connection-456-cases"
    ki:
      description: "Reviewed patterns found across recent support cases."
      tags:
        - "support"
        - "recurring-issue"
        - "reviewed"
```

The step returns `updated` when it changes the knowledge document and `noop` when the supplied values already match the stored document. It fails if the AI index or knowledge document does not exist.

For an index-backed AI index, the step updates the stored document. For a data-stream-backed AI index, it appends a revision with the supplied changes.

### Delete a knowledge document

Use `context-engine.deleteKi` to prevent a knowledge document from appearing in normal retrieval results.

```yaml
- name: delete_ki
  type: context-engine.deleteKi
  with:
    ai_index_id: "support-context"
    ki_id: "account-123-support-connection-456-cases"
```

The step marks the knowledge document as deleted and keeps the stored document. For a data-stream-backed AI index, it appends a revision with the deleted status and preserves the earlier revisions. A deleted knowledge document remains visible in {{kib}} with the **Deleted** status. To restore it, refer to [Restore a deleted knowledge document](#restore-knowledge-document-in-kibana).

Deleting a knowledge document does not change the workflow that generated it. If a later run would recreate the knowledge document, update or stop that automation as well.

:::{tip}
Knowledge document write operations do not wait for an {{es}} refresh by default. Set `refresh: true` when a later step in the same workflow run must immediately read, update, or delete the knowledge document.
:::

## Verify the result

After the workflow runs, confirm the intended outcome:

1. Inspect the management step in the workflow execution and confirm that it completed successfully.
2. Open the AI index's **Knowledge documents** tab.
3. Find the knowledge document by its title and type, then open its details.
4. Confirm that its ID, content, update time, status, and provenance match the workflow run.
5. If the knowledge document includes identifying attributes, confirm that they match the intended account, connection, and source object.

If the workflow completed but queries don't return the expected knowledge document, inspect any configured verifier results. When verification fails, `context-engine.createKi` writes the knowledge document with the lifecycle status `verification_failed`, which the query operation leaves out.
