---
navigation_title: "Save and retrieve memories"
description: Save session memories and session events with the Context Engine APIs, recall them in later sessions, and configure dreaming to turn them into knowledge documents.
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

# Save and retrieve memories with {{context-engine}}

:::{include} _snippets/hidden-docs-notice.md
:::

[Memory](concepts.md#memory) lets an agent keep what it learns in one session and use it in later ones. Your agent or application saves session memories and session events through the {{context-engine}} APIs, recalls them when it needs context, and forgets memories that are no longer valid. Dreaming turns saved memories and events into [knowledge documents](concepts.md#knowledge-documents) in an [AI index](concepts.md#ai-indices).

{{agent-builder}} agents call these operations through built-in tools. Refer to [](use-context-engine-with-agent-builder.md#memory-tools).

## Before you begin

You need:

- {{context-engine}} enabled in the current {{kib}} space (`contextEngine:enabled`).
- Permission to change global [Advanced Settings](kibana://reference/advanced-settings.md).
- The **Read** privilege for the **Context Engine** feature to recall and list memories, or **All** to save events, remember, and forget.
- A {{kib}} user profile or a service account. An API key works when its owner has a user profile.
- The `write` index privilege on the backing index of each AI index that you tag in `ai_index_ids`.
- The `read` index privilege on the backing index of each AI index that you recall from.

## Enable memory

Memory is disabled by default. To enable it:

1. In {{kib}}, open **Stack Management** → **Advanced Settings**.
2. Select the **Global Settings** tab.
3. Search for **Context Engine memory**.
4. Turn on **Context Engine memory** (`contextEngine:memoryEnabled`).

This setting applies to every space in the deployment or project. The memory APIs work only in spaces where {{context-engine}} is also enabled.

## Remember a session memory

Use the [remember API](https://www.elastic.co/docs/api/kibana/next/operation/operation-post-context-engine-memory-remember) to save a fact, decision, or outcome that the agent should keep beyond the current session:

```console
POST kbn:/api/context_engine/memory/_remember
{
  "session_id": "incident-4211",
  "ai_index_ids": ["ops-memory"],
  "content": "checkout-service latency was caused by a connection pool limit after the 3.2 deploy.",
  "attributes": { "incident": "INC-4211" }
}
```

The request takes the following fields:

- `session_id` (required): The session the memory comes from.
- `content` (required): The memory text. It is indexed for semantic search.
- `ai_index_ids`: The AI indices that dreaming can promote the memory into. Omit it or send an empty list to keep the memory out of every AI index.
- `attributes`: Up to 50 string key-value hints for dreaming.
- `id`: The ID of an existing memory to revise. The revision replaces the memory in full.
- `user_id`: The user the memory belongs to. Omit it to save the memory for the caller.

The API returns `202` with the memory `id` and writes the memory in the background. The memory becomes searchable after the write completes and {{es}} refreshes. A failed background write does not change the response. {{kib}} logs it and records a failure audit event.

The API validates `ai_index_ids` before it writes anything:

- An AI index that doesn't exist in the current space returns `404`.
- An AI index whose backing index the caller can't write to returns `403`.
- A [managed AI index](concepts.md#managed-ai-indices) returns `403`, because managed AI indices don't take memories.

## Save session events

Use the [save session events API](https://www.elastic.co/docs/api/kibana/next/operation/operation-post-context-engine-memory-save-event) to store the transcript of a session, one document for each event:

```console
POST kbn:/api/context_engine/memory/_save_event
{
  "session_id": "incident-4211",
  "ai_index_ids": ["ops-memory"],
  "events": [
    { "id": "evt-001", "type": "user", "turn_id": "turn-1", "event_at": "2026-11-16T09:58:00.000Z", "content": "Why is checkout latency up?" },
    { "id": "evt-002", "type": "assistant", "turn_id": "turn-1", "event_at": "2026-11-16T09:58:35.000Z", "content": "The 3.2 deploy lowered the connection pool limit." }
  ]
}
```

Each event needs an `id`, a `turn_id`, an ISO 8601 `event_at`, and a `type`:

- `user`: A user message. Requires `content`.
- `assistant`: An assistant message, with optional `content` and `tool_calls`.
- `tool`: A tool result. Requires `tool_call_id` and `tool_name`.
- `reasoning`: Model reasoning. Its `content` is stored but not indexed.
- `meta`: Custom session metadata.

{{es}} indexes the content of `user` and `assistant` events for semantic search. Any extra field, such as a tool call's `args`, is stored as sent.

A request takes 1 to 1,000 events. The response has a result for each event, in request order. An event with the `failed` status doesn't fail the request, so resend that event to retry. The API applies the same `ai_index_ids` checks as the remember API, except that it accepts managed AI indices.

## Recall context

Use the [recall API](https://www.elastic.co/docs/api/kibana/next/operation/operation-post-context-engine-recall) to search session memory, session events, and AI indices in one request:

```console
POST kbn:/api/context_engine/_recall
{
  "query": "What caused the checkout-service latency alert?",
  "user_id": "u_mGBROF_q5bmFCATbLXAcCwKa0k8JvONAwSruelyKA5E_0",
  "include": ["session_memory", "session_events", "ai_index:ops-memory"]
}
```

The request takes the following fields:

- `query` (required): The question to recall context for.
- `user_id`: The user whose session memory and session events to search. Omit it to recall for the caller. It also limits AI index results to documents without a `user_id` or with a matching one.
- `include` (required): The stores to search. Use `session_memory`, `session_events`, `ai_index:<ai_index_id>`, or `ai_index:*` for every AI index you can read.
- `session_ids`: Limits session memory and session event results to these sessions.
- `token_budget`: The approximate size of the returned context, from 1,000 to 25,000 tokens. Defaults to 6,000.
- `format`: `yaml` (default) returns the results as a YAML document in `context`. `json` returns them as objects in `results`.

The API ranks results from all stores together, most relevant first. It searches AI indices with your privileges, so an AI index whose backing index you can't read returns no results.

## List session memories

Use the [list session memories API](https://www.elastic.co/docs/api/kibana/next/operation/operation-get-context-engine-memory) to get a user's live memories in the current space, most recently revised first:

```console
GET kbn:/api/context_engine/memory?session_id=incident-4211
```

Omit `session_id` to list memories from every session. Forgotten memories are left out. The list isn't paged and returns up to 1,000 memories, so a list of exactly 1,000 can omit older ones.

## Forget session memories

Use the [forget API](https://www.elastic.co/docs/api/kibana/next/operation/operation-post-context-engine-memory-forget) when memories are no longer valid:

```console
POST kbn:/api/context_engine/memory/_forget
{
  "ids": ["7c1f0b2e-5a43-4b0e-9a57-2f0f6f1d3a10"]
}
```

The response reports one outcome for each ID: `forgotten`, `already_forgotten`, `not_found`, or `failed`. A memory that belongs to another user or space returns `not_found`. Retry IDs that return `failed`.

Forgetting writes a tombstone, so recall and list stop returning the memory after the next refresh. The stored revisions remain until data retention removes them. You can forget memories while **Context Engine memory** is disabled.

Forgetting a memory doesn't change knowledge documents that dreaming already created from it. [Tidy up](#configure-dreaming) removes those knowledge documents when its mode is **Apply**.

## Configure dreaming

Dreaming runs on a schedule and reads the session memories and session events tagged with an AI index since its last run. It uses an AI model to extract the facts and entities you define, then writes them to the AI index as knowledge documents. Each one cites the memories or session turns it came from.

To set up dreaming for an AI index:

1. Open **Context**, then select the AI index.
2. Open the **Settings** tab.
3. In the **Dreaming** panel, under **Starting point**, select a starting point, or select **Start from scratch** to start empty.
4. Edit the **Instructions** to describe your agent and the knowledge it needs.
5. Add at least one fact type, such as a root cause or a customer preference.
6. To also extract entities, turn on **Also learn entities and relationships**, then add entity types and relationship types.
7. Select **Save changes**.

After you save, adjust how dreaming runs in the **Effort and cost** panel:

- **Budget**: **Light**, **Normal**, or **Heavy** sets how much background AI work every managed automation of the AI index does. **Normal** is the default. **Light** learns every 48 hours, without linking relationships or tidying up. **Heavy** learns and tidies up every 6 hours. Changing any setting below switches the budget to **Custom**.
- **Run automations**: Turn off to pause every automation of the AI index.
- **Learn every**: How often dreaming runs. The default is 24 hours, and the minimum is 15 minutes.
- **Link relationships**: Whether dreaming builds links between entities.
- **Tidy up**: Merges duplicates and removes stale facts. **Report** lists the changes, and **Apply** makes them. Tidy up never changes items that a person edited.

To run dreaming immediately, use the **Run** action on its row in **Automations**.

Dreaming writes facts with the `fact.<fact type>` type, entities with the `entity.<entity type>` type, and relationships with the `memory.relationship` type. By default, session events from the last 5 minutes wait for the next run, so dreaming doesn't read a turn that is still in progress.

## Memory access and lifecycle

{{context-engine}} scopes session memory and session events to a `user_id` in a {{kib}} space. {{es}} also limits each user to reading their own session memory and session events. Keep the following in mind:

- Without `user_id`, each API acts for the caller, identified by its user profile or as `service_account:<id>`. A caller without either gets `403`.
- To act for another user, the caller needs the **Manage memory** sub-feature privilege of **Context Engine** (`contextEngine:manage_memory`). **All** doesn't include it.
- An application that holds **Manage memory** can read and write any user's memory in the space. The application is responsible for passing the correct `user_id` for each end user. Grant this privilege only to trusted applications and API keys.
- Knowledge documents that dreaming creates don't carry a `user_id`. Anyone who can read the AI index can read them, whichever user's memory they came from. Don't tag memories or events that contain personal or sensitive information with an AI index.
- Session memory and session events are kept for 90 days.
- Each memory API writes audit events, such as `memory_remember` and `memory_recall`.

## Troubleshoot memory

The following issues are specific to memory:

| Problem | What to check |
| --- | --- |
| The API returns `404`. | Confirm that {{context-engine}} is enabled in the space and **Context Engine memory** is enabled. For remember and save session events, confirm that each AI index in `ai_index_ids` exists in the space. |
| The API returns `403`. | Confirm that the caller has a user profile or is a service account, has **Manage memory** when it sets another user's `user_id`, and has `write` on the backing index of each AI index in `ai_index_ids`. |
| The remember API returns `429`. | This {{kib}} instance has too many background memory writes in progress. Retry after the `Retry-After` interval. |
| A new memory isn't returned right away. | Wait for the background write to complete and {{es}} to refresh. Revising a memory immediately after creating it can return `404` for the same reason. |
| Dreaming doesn't create knowledge documents. | Confirm that the memories or events list the AI index in `ai_index_ids`, that dreaming has at least one fact or entity type, and that **Run automations** is on in **Effort and cost** or you ran dreaming from **Automations**. |
