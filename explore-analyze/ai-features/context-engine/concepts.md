---
navigation_title: "Concepts"
description: Understand AI indices, sources, automations, knowledge documents, memory, and agent access in Context Engine.
type: overview
applies_to:
  stack: experimental 9.6
  serverless: experimental
products:
  - id: elasticsearch
  - id: kibana
  - id: observability
  - id: security
---

# {{context-engine}} concepts

:::{include} _snippets/hidden-docs-notice.md
:::

The following concepts help you understand how {{context-engine}} turns source data into context for agents and applications:

- [AI indices](#ai-indices) group the configuration and stored context for a particular purpose.
- [Sources](#sources) identify the raw data available to automations.
- [Automations and workflows](#automations-and-workflows) analyze sources and generate or refresh knowledge documents.
- [knowledge documents](#knowledge-documents) are documents of reusable context generated from source data.
- [Memory](#memory) records useful task context that agents can retrieve in later interactions.
- [Agents and applications](#agents-and-applications) retrieve and apply the stored context.
- [Tools, system instructions, and skills](#tools-system-instructions-and-skills) cover the operations agents can perform and the guidance for using them.
- [Agent traces](#agent-traces) provide feedback about how well the context supports real questions.

## AI indices

An AI index groups the metadata, [sources](#sources), [automations](#automations-and-workflows), optional [agent traces](#agent-traces), and {{es}} storage for a particular body of context. Its name and description help an [agent](#agents-and-applications) determine whether that context is relevant to a question. Its generated [knowledge documents](#knowledge-documents) and agent-written [memories](#memory) provide the context that agents and applications query.

Each AI index that you create belongs to the {{kib}} space where you created it. Its ID is unique within that space, so different spaces can contain AI indices with the same ID.

Creating an AI index does not ingest source data or generate knowledge. Sources define the data that its automations can analyze, and knowledge documents are stored as the generated context. To create, update, or delete an AI index, refer to [Create and manage AI indices](create-and-manage-ai-indices.md). To plan and maintain one, refer to [Build and maintain an AI index](build-and-maintain-ai-index.md). For the complete UI-led example, follow the [{{context-engine}} quickstart](quickstart.md).

### Managed AI indices

A managed AI index is a built-in AI index supplied and maintained by an Elastic feature. That feature defines its configuration and supplies its [knowledge documents](#knowledge-documents), giving [agents](#agents-and-applications) access to product-provided context without requiring you to configure its [sources](#sources) or [automations](#automations-and-workflows).

Managed AI indices have a **Managed** badge in **Context**. Agents can discover and query them in the same way as user-created AI indices, subject to the same access checks. You can open a managed AI index and inspect its knowledge documents, but you cannot edit its description, sources, automations, or [agent traces](#agent-traces), or delete it. Managed AI indices are available in every space where {{context-engine}} is turned on. To build context for your own use case, create a user-created AI index instead.

## Sources

A source identifies data that an [automation](#automations-and-workflows) can use to generate [knowledge documents](#knowledge-documents).

You can add source data in the following ways:

- **{{es}} index, data stream, or alias:** Select an {{es}} data object. {{context-engine}} creates a source query in the form `FROM <name>`.
- **Connector:** Select a configured connector to an external system, such as Google Drive or GitHub.
- **Advanced {{esql}}:** Write an {{esql}} query when you need to select data from multiple {{es}} indices or narrow the records available to the automation.

Internally, both an {{es}} selection and an advanced query are stored as {{esql}} sources. How an automation analyzes any source depends on its workflow.

To add or update source data, refer to [Add and manage sources](/explore-analyze/ai-features/context-engine/add-and-manage-sources.md). For an end-to-end example, follow the [{{context-engine}} quickstart](/explore-analyze/ai-features/context-engine/quickstart.md).

## Automations and workflows

An automation generates or refreshes [knowledge documents](#knowledge-documents) from an [AI index's](#ai-indices) [sources](#sources). {{context-engine}} implements each automation as a workflow in [Elastic Workflows](/explore-analyze/workflows.md). The workflow defines the operations and [instructions](#tools-system-instructions-and-skills) used to analyze the source and write the result.

The workflow can retrieve mappings, run {{esql}} samples and aggregations, generate structured content with an AI prompt, assemble the knowledge document, verify generated queries, and write the knowledge document when verification passes. You can inspect the workflow to verify the scope of its queries and the evidence behind its output. Refer to [Anatomy of a workflow](/explore-analyze/workflows/authoring-techniques/anatomy.md) to understand its triggers, constants, steps, and execution lifecycle.

Passing syntax and runtime checks means that a generated query parses and runs. It does not confirm that the query's fields, grouping, or calculations answer the intended question. To create, review, run, and schedule an automation, refer to [Create and manage automations](create-and-manage-automations.md). For an end-to-end example, follow the [{{context-engine}} quickstart](quickstart.md).

## Knowledge documents

A knowledge document records reusable context derived from [raw source data](#sources). [Automations](#automations-and-workflows) generate knowledge documents and store them in an [AI index](#ai-indices), where [agents](#agents-and-applications) retrieve them to answer recurring questions without repeatedly finding and interpreting the same information. This can reduce response time and model token use. Depending on the use case, a knowledge document can contain business meaning, derived findings, source limitations, or verified query patterns for retrieving current details.

Unlike a cached answer to one request, a knowledge document can support different questions and multiple agents. When evaluation reveals a gap, improve the source or automation and regenerate the knowledge document so the correction is available to future retrievals.

The [generation strategy](build-and-maintain-ai-index.md#select-a-generation-strategy) determines how an automation divides source data into knowledge documents and how much information each knowledge document contains. To find, inspect, create, update, or delete knowledge documents, refer to [Inspect and manage knowledge documents](inspect-and-manage-knowledge-documents.md). To evaluate whether generated knowledge documents meet an agent's needs, refer to [Evaluate and improve knowledge documents](evaluate-and-improve-knowledge-documents.md).

## Memory

Memory is context that an [agent](#agents-and-applications) writes to a memory-enabled [AI index](#ai-indices) for reuse in later interactions. Unlike a [knowledge document](#knowledge-documents), which an [automation](#automations-and-workflows) generates from source data, a memory records a fact or outcome learned during an agent interaction or task.

Memories belong to the AI index, not to an individual conversation or user. Anyone who can access the AI index can retrieve its memories. Do not use memory for personal details, individual preferences, or other information that should not be shared with everyone who can access the AI index.

Follow [Save and retrieve memories with {{context-engine}}](save-and-retrieve-memories.md) for an end-to-end example in which an agent saves a memory, retrieves it by querying the AI index in a later interaction, and forgets it when it is no longer valid.

## Agents and applications

Agents and applications retrieve [knowledge documents](#knowledge-documents) and [memories](#memory) from an [AI index](#ai-indices) as context. In {{agent-builder}}, you make an AI index available by adding it to an agent's configuration. Other agent frameworks and applications can use supported {{context-engine}} operations through Model Context Protocol (MCP) [tools](#tools-system-instructions-and-skills) or APIs.

At retrieval time, an agent or application lists the AI indices it can access, describes a relevant AI index, and queries it for context. For the available query modes and complete retrieval workflow, refer to [Retrieve context from an AI index](retrieve-context-from-ai-index.md).

To choose a retrieval or integration route, refer to [Use an AI index](use-an-ai-index.md). For the built-in integration, follow [Use {{context-engine}} with {{agent-builder}}](use-context-engine-with-agent-builder.md).

## Tools, system instructions, and skills

A tool is an operation an [agent](#agents-and-applications) can perform. MCP exposes tools to compatible clients, while APIs let applications call supported operations directly or wrap them as tools.

System instructions and skills guide an agent in deciding when and how to use those operations. A skill packages reusable instructions and can associate them with tools and reference content, but it is not itself a tool, connection mechanism, or agent framework. Refer to the [{{context-engine}} entries in the built-in skills reference](/explore-analyze/ai-features/agent-builder/builtin-skills-reference.md#agent-builder-context-engine-skills) for the skills that support context generation, evaluation, and retrieval.

<!--
To expose {{context-engine}} operations to compatible clients, refer to [Use {{context-engine}} through MCP and skills](use-context-engine-through-mcp-and-skills.md).
-->

## Agent traces

Agent traces record how an [agent](#agents-and-applications) runs, including its model calls and tool calls. An [AI index](#ai-indices) can reference traces from an {{agent-builder}} agent or from a data stream that contains OpenTelemetry generative AI spans.

{{context-engine}} can analyze these traces to identify query errors, empty retrievals, and cases where an agent queries raw data because its [knowledge documents](#knowledge-documents) do not cover the question. This feedback can expose gaps in the index's [sources](#sources), [automations](#automations-and-workflows), or generated context. Agent traces are feedback about context use. They are not sources from which automations generate knowledge documents.

Agent traces do not update knowledge documents by themselves. Use their evidence to refine sources or automations, then regenerate and retest the knowledge documents. This process turns repeated agent work into improvements to shared context instead of one-off changes to individual agent instructions.

For information about trace collection, contents, privacy, and access, refer to [Collect {{agent-builder}} traces](/explore-analyze/ai-features/agent-builder/collect-traces.md).

<!--
To collect traces from Claude Code, refer to [Send Claude Code telemetry to Elastic](send-claude-code-telemetry.md).
-->
