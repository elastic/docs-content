---
navigation_title: "Agent Builder"
description: Make an AI index available to an Agent Builder agent, configure source access, and test how the agent uses knowledge documents.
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

# Use {{context-engine}} with {{agent-builder}}

:::{include} _snippets/hidden-docs-notice.md
:::

Use {{context-engine}} with {{agent-builder}} to give an agent access to context distilled from your organization's data. By retrieving relevant [knowledge documents](concepts.md#knowledge-documents) from an [AI index](concepts.md#ai-indices) instead of repeatedly discovering and interpreting source data, the agent can complete tasks faster and use fewer model tokens.

Assigning an AI index to an {{agent-builder}} agent automatically makes the {{context-engine}} retrieval skill available, which provides the retrieval tools and instructions. A retrieved knowledge document can answer a question directly or guide the agent to current details in the source data. When [memory](concepts.md#memory) is enabled, the agent can also save useful task context and retrieve it in later conversations.

For guidance that applies to every agent integration, refer to [Configure agents to use an AI index](use-context-engine-with-agents.md). For the list, describe, and query flow, refer to [Retrieve context from an AI index](retrieve-context-from-ai-index.md).

## Before you begin

You need:

- {{context-engine}} enabled in the current {{kib}} space.
- An AI index that contains at least one knowledge document. To create one, follow the [{{context-engine}} quickstart](quickstart.md).
- Access to create or edit an {{agent-builder}} agent and read the AI index.
- Access to the underlying data and an appropriate agent tool if the agent must query source data.

## Add an AI index to an agent

You can assign an AI index while [creating a custom agent](/explore-analyze/ai-features/agent-builder/custom-agents.md#create-a-custom-agent) or by editing an existing agent:

1. In {{agent-builder}}, open **Manage components**, then select **Agents**.
2. Create an agent, or open an agent that you can edit.
3. For an existing agent, select **Edit agent settings**. For a new agent, remain on the **Settings** tab.
4. In **AI Indices**, select the AI index under **Additional indices**.
5. Save the agent.

The list contains AI indices registered in the current space that you can access. Some agent types also include default AI indices supplied by Elastic. Default AI indices apply automatically and cannot be removed from the agent.

## How retrieval is provided

When {{context-engine}} is enabled and an agent has at least one assigned AI index, {{agent-builder}} automatically makes the hidden `ki-retrieval` skill available to that agent, regardless of its type. The skill does not appear in the skill library or agent skill picker. When the agent loads the skill, it receives three dedicated {{context-engine}} retrieval tools:

- `platform.context_engine.list_ai_indices` lists the accessible AI indices and their query targets.
- `platform.context_engine.describe_ai_index` returns the selected AI index's purpose, fields, knowledge document types, tags, and example queries.
- `platform.context_engine.query_ai_indices` runs an {{esql}} query against AI indices with the current space applied automatically.

{{agent-builder}} lists the available AI indices in the agent's system instructions and directs the agent to load the skill for retrieval guidance. You do not need to add the skill or tools manually or repeat their sequence in custom instructions.

The assignment provides access to knowledge documents, not to the original source data. If a knowledge document contains an {{esql}} pattern for retrieving current details, the agent also needs a source-query tool such as `platform.core.execute_esql` and permission to read the source indices. For a custom agent, you can enable built-in Elastic capabilities or assign only the source tools required for its task.

## Memory tools

{{agent-builder}} gives an agent memory tools when these conditions are met:

- The **Context Engine memory** global advanced setting (`contextEngine:memoryEnabled`) is enabled.
- The `agentBuilder:experimentalFeatures` [advanced setting](/explore-analyze/ai-features/agent-builder/get-started.md#enable-experimental-features-optional) is enabled in the space.
- The agent has at least one AI index that you can read.
- The conversation isn't shared.

The agent then receives the following tools:

- `recall` searches your session memory and the agent's AI indices.
- `remember` saves a session memory for you and tags it with the agent's AI indices that you can write memories to, so [dreaming](save-and-retrieve-memories.md#configure-dreaming) can promote it.
- `forget` forgets your session memories by ID.

The agent receives `remember` and `forget` only in a saved conversation and when you can write memories to at least one of its AI indices. You can write memories to an AI index that isn't managed and has dreaming enabled, when you have the `write` privilege on its backing index. {{agent-builder}} also saves each completed conversation round as [session events](save-and-retrieve-memories.md#save-session-events) tagged with those AI indices, or untagged when there are none. To configure dreaming and use the memory APIs, refer to [Save and retrieve memories with {{context-engine}}](save-and-retrieve-memories.md).

## Add optional custom instructions

Custom instructions are optional. {{agent-builder}} already adds AI index metadata and retrieval guidance to the agent's system instructions. Advanced users can add **Custom instructions** for requirements that apply to every conversation with the agent and are not covered by the AI index metadata, knowledge document content, or tool descriptions.

Keep the instructions focused on the agent's task, audience, priorities, and boundaries. For example:

```text
Answer questions for <audience> about <subject>.
Prioritize <goals or criteria> when making recommendations.
Do not provide guidance about <out-of-scope area>.
When the available information is incomplete, state the limitation and ask for <required input>.
```

Do not repeat the AI index retrieval sequence or prescribe how the agent should choose between knowledge documents and source data. Add more detail only when testing reveals a specific unmet requirement. For general guidance, refer to [Prompt engineering](/explore-analyze/ai-features/agent-builder/prompt-engineering.md).

## Test knowledge document retrieval

Open a conversation with the agent and test the context it can use:

1. Ask a question that a knowledge document should answer directly, such as what a dataset represents or which questions it cannot answer.
2. Confirm that the agent selects the expected AI index and retrieves a relevant knowledge document.
3. If the agent has a source-query tool, ask for a current value or detailed record that requires the knowledge document's query guidance.
4. Confirm that the agent queries the source instead of presenting a stored summary as current data.
5. Ask an out-of-scope question and confirm that the agent does not force an answer from an unrelated knowledge document.

To inspect a conversation round in detail, select **View Trace** and review its model and tool calls. Refer to [View traces for a conversation round](/explore-analyze/ai-features/agent-builder/chat.md#view-traces) for trace availability and privacy settings.

## Improve the result

Use the observed behavior to decide what to change:

| Behavior | What to review |
|---|---|
| The agent does not use its AI index right after you turn on {{context-engine}}. | Wait up to 5 minutes for the `contextEngine:enabled` setting change to apply, then ask again. Turning the setting off can also take up to 5 minutes to apply. |
| The agent does not select the AI index. | Confirm the assignment, then make the AI index name and description more specific to the questions it supports. |
| The agent retrieves the expected AI index but also explores unrelated indices. | Make the AI index name and description more specific, ask a more focused question, and limit the agent's source-query tools to data it should query. |
| The agent retrieves the AI index but finds no useful knowledge document. | Review the source coverage, generation strategy, automation, and knowledge document content. |
| The agent treats stored findings as current data. | Clarify freshness and source limitations in the knowledge document, and add a task-specific instruction when necessary. |
| The agent cannot retrieve current details. | Confirm that it has an appropriate source-query tool and permission to read the source data. |
| The agent repeatedly explores the source before answering common questions. | Add reusable findings or tested query guidance to the knowledge documents. |

For a structured review process, refer to [Evaluate and improve knowledge documents](evaluate-and-improve-knowledge-documents.md).
