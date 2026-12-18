---
navigation_title: "Evaluate knowledge documents"
description: Inspect knowledge document content, provenance, freshness, and retrieval behavior, then refine the automation that generates it.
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

# Evaluate and improve knowledge documents

:::{include} _snippets/hidden-docs-notice.md
:::

A useful knowledge document gives an agent accurate, relevant context without making it rediscover the same information from raw data. Inspect knowledge documents after an automation runs and whenever the source data or intended use changes. When a generated knowledge document needs improvement, refine its source or automation so later runs produce the improvement consistently.

## Before you begin

You need an AI index that contains at least one generated knowledge document, the **Read** privilege for the **Context Engine** feature, and the `read` and `view_index_metadata` index privileges on its backing index (`ai-index-*`). To refine an AI index's sources or automations, you need the **All** privilege for the **Context Engine** feature. To create an AI index and generate a knowledge document, follow the [{{context-engine}} quickstart](quickstart.md).

You can inspect and test knowledge documents in a [managed AI index](concepts.md#managed-ai-indices), but you cannot refine its sources or automations. The Elastic feature that provides the managed AI index maintains that configuration.

## Review the knowledge document

Open a knowledge document as described in [Inspect and manage knowledge documents](inspect-and-manage-knowledge-documents.md), then review the following fields:

| Field | Field type | What to review |
|---|---|---|
| `id` | `keyword` | The knowledge document's logical identity. An automation can reuse the ID to update the same knowledge document on later runs. |
| `user_id` | `keyword` | The user the knowledge document belongs to, if any. When a query request includes `user_id`, the query operation returns only knowledge documents with that `user_id` or without one. |
| `type` | `keyword` with a lowercase normalizer | What the knowledge document represents, such as `index_metadata`, `document`, or `detection`. A type classifies the result. It is not the automation's generation strategy. |
| `title` | `text`, with a `semantic` sub-field of type [`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md) | Whether an agent can identify the subject of the knowledge document before reading its full content. |
| `description` | `text`, with a `semantic` sub-field of type `semantic_text` | Whether an agent can identify the intended use of the knowledge document before reading its full content. |
| `content` | `text`, with a `semantic` sub-field of type `semantic_text` | The knowledge the automation generated, including its meaning, findings, limitations, or usage guidance. |
| `tags` | `keyword` with a lowercase normalizer | Terms an agent can use to narrow retrieval to relevant knowledge documents. |
| `attributes` | `flattened` | Structured values associated with the knowledge document, such as verified {{esql}} queries or use-case-specific metadata. Store verified {{esql}} queries in the `esql` key, as one query string or an array of query strings. |
| `references` | `object` with `uri` and `relation` (`keyword`) and `description` (`text`) sub-fields | Related source material or other resources and how each reference relates to the knowledge document. |
| `expires_at` | `date` | An optional expiration timestamp. Confirm that it matches the useful lifetime of the content. |
| `@timestamp` | `date` | When the knowledge document was created. |
| `updated_at` | `date` | When the knowledge document was most recently updated. |
| `governance.provenance` | `object` | The Workflow, Workflow version, run, and space that created or most recently updated the knowledge document. |
| `governance.lifecycle.status` | `keyword` | Whether the knowledge document is `active`, `deleted`, or `verification_failed`. The query operation treats a knowledge document without a status as active. |

For example, a knowledge document derived from support cases might look like this:

```json
{
  "id": "ki-support-feed-compaction-hot-tier",
  "type": "support.recurring_issue",
  "title": "Feed compaction stalls on the hot tier above 1,000 shards",
  "description": "A recurring cause of ingest backpressure in the reviewed cases.",
  "content": "The affected cases show a rising bulk rejection rate before compaction stalls.",
  "tags": ["tier:hot", "area:ingest"],
  "attributes": {
    "case_count": 14
  },
  "references": [
    {
      "uri": "index://support-cases",
      "relation": "derived_from",
      "description": "The support cases analyzed by the automation"
    }
  ],
  "expires_at": "2026-12-10T00:00:00Z",
  "governance": {
    "provenance": {
      "created_by": {
        "uri": "workflow://support-case-distiller",
        "metadata": {
          "version": 3,
          "run_id": "<workflow-run-id>"
        }
      }
    }
  }
}
```

Knowledge document types are free-form values. Use names that consistently identify what the documents represent. The generation strategy is a separate choice that controls which source records become knowledge documents and how much information each knowledge document contains. Refer to [Select a generation strategy](build-and-maintain-ai-index.md#select-a-generation-strategy) for common strategies.

## Evaluate the generated context

Review the knowledge document as context for an agent, not only as a valid document. Confirm that it:

- Answers a recurring question or helps an agent decide what to query next.
- Adds business meaning, derived findings, or usage guidance that a mapping alone cannot provide.
- Distinguishes facts derived from the complete dataset from observations based on a sample.
- States important limitations, missing data, and the questions it cannot answer.
- Includes references or verified query patterns when an agent might need current details.
- Contains enough information to be useful without repeating an entire source document.

Syntax and runtime verification show that a generated query parses and runs. They do not prove that its fields, grouping, and calculations answer the intended question. Review the query logic and its results before relying on it as guidance for an agent.

## Check refresh behavior

Use {{kib}} or the APIs to verify that later automation runs update the intended knowledge document:

1. Record the knowledge document's `id`, `updated_at`, and provenance run ID.
2. Run its automation again from the Workflows UI or with the [run workflow API](https://www.elastic.co/docs/api/doc/kibana/operation/operation-post-workflows-workflow-id-run).
3. Open the knowledge document from the **Knowledge documents** tab, or retrieve it again with the query AI indices API.
4. Confirm that the automation updated the knowledge document with the same `id` instead of creating an unintended duplicate.
5. Confirm that `updated_at`, provenance, and any source-dependent content reflect the latest run.

If the automation intentionally creates one knowledge document per event or source document, multiple knowledge documents are expected. Stable IDs are most important when an automation maintains one knowledge document for a dataset, entity, or other long-lived subject.

## Test how an agent uses the knowledge document

After you make the AI index available to an agent or application:

1. Ask a question the knowledge document can answer from its generated content.
2. Ask a question that requires current details from the source.
3. Inspect the retrieval, source queries, and other tool calls made for each response.
4. Confirm that the agent retrieves the relevant knowledge document, answers from it when appropriate, and queries the source only when it needs additional detail.

With {{agent-builder}}, inspect the reasoning and tool calls shown with each response. If trace collection is available, you can also [view the trace for the conversation round](/explore-analyze/ai-features/agent-builder/chat.md#view-traces). For another agent framework or an application, inspect the equivalent client logs, traces, and API requests. Refer to [Use an AI index](use-an-ai-index.md) for the available retrieval and integration routes.

This test shows whether the knowledge document reduces repeated source exploration. If the agent ignores the knowledge document, retrieves an unrelated knowledge document, or still performs broad source exploration, revise the AI index description, knowledge document content and tags, source selection, or automation instructions.

Compare traces for repeated or related questions. Look for broad source searches or repeated sequences of tool calls that better knowledge document content or query guidance can avoid. These patterns show where moving recurring interpretation into the automation can save time and model tokens on later questions.

## Improve the automation

Do not rely on one-off edits to a generated knowledge document. Update the source or automation so future runs reproduce the correction. Depending on what you find:

- Refine the source when it omits relevant data or includes unrelated data.
- Refine the automation instructions when the knowledge document lacks meaning, boundaries, or useful retrieval guidance.
- Select a different generation strategy when each knowledge document represents too much or too little source material.
- Adjust the schedule or expiration time when the knowledge document becomes stale before its next refresh.
- Add verification when a generated query or structured attribute can be checked automatically.

Run the automation again, then repeat the content, refresh, and retrieval checks until the knowledge document supports its intended questions. Treat this as a feedback loop: agent use exposes gaps, automation changes address them, and later runs regenerate the context with those improvements.
