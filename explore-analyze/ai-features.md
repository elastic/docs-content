---
navigation_title: AI-powered features
description: Explore AI-powered features in the Elastic Stack, including Elastic Agent Builder, and machine learning tools for search, observability, and security workflows.
applies_to:
  stack: ga
  serverless: ga
products:
  - id: kibana
  - id: observability
  - id: security
  - id: cloud-serverless
---

# AI-powered features

AI is a core part of the Elastic platform. It augments features and helps you analyze your data more effectively. This page lists the AI-powered capabilities and features available to you in each solution, and provides links to more detailed information about each of them.

To learn about enabling and disabling these features in your deployment, refer to [](/explore-analyze/ai-features/manage-access-to-ai-assistant.md).

For pricing information, refer to [pricing](https://www.elastic.co/pricing).

## Requirements

- To use Elastic's AI-powered features, you need an appropriate subscription level or serverless feature tier. These vary by solution and feature. Refer to each feature's documentation to learn more.
- Most features require at least one working large language model (LLM). To learn about connecting to an LLM, refer to [](/explore-analyze/ai-features/llm-guides/llm-connectors.md). Elastic Managed LLMs are available by default if your license supports it.

## Model selection and tested performance [model-selection-tested-performance]

Elastic publishes tested model ratings and recommendations for chat and connector-based generative AI features including {{agent-builder}}, AI Assistant, and related workflows. Refer to:

- [Recommended models for {{agent-builder}}](/explore-analyze/ai-features/agent-builder/models.md#recommended-models): models that work well with {{agent-builder}}.
- [LLM performance matrix for the {{observability}} AI Assistant](/solutions/observability/ai/llm-performance-matrix.md): tested model ratings for the {{observability}} AI Assistant.
- [LLM performance matrix for {{elastic-sec}}](/solutions/security/ai/large-language-model-performance-matrix.md): tested model ratings for {{elastic-sec}} AI-powered features.

Other AI capabilities on this page—such as {{infer-cap}}, NLP and embedding models, and search ranking—use different model types and evaluation criteria. Refer to each feature's documentation for model choice; Elastic doesn't publish consolidated LLM performance matrices for every platform feature.

## AI-powered features on the Elastic platform

The following AI-powered features are available across the Elastic platform. These are core {{es}} capabilities that you can use regardless of your chosen solution or project type.

### Elastic {{infer-cap}}

[Elastic {{infer-cap}}](/explore-analyze/elastic-inference.md) enables you to use {{ml}} models to perform operations such as text embedding, reranking, document extraction, or structured decisions on your data.

To learn more, refer to:

- [Elastic {{infer-cap}} Service (EIS)](/explore-analyze/elastic-inference/eis.md):
A managed service that runs {{infer}} without the need of deploying a model, or managing infrastructure and resources.
- [Elastic Managed LLMs](kibana://reference/connectors-kibana/elastic-managed-llm.md):
Built-in LLMs vetted for GenAI product features across the platform.
- [The {{infer}} API](/explore-analyze/elastic-inference/inference-api.md):
This general-purpose API enables you to perform {{infer}} operations using EIS, your own models, or third-party services.

### Natural language processing models

Natural Language Processing (NLP) enables you to analyze natural language data and make predictions.  Elastic offers a range of [built-in NLP models](/explore-analyze/machine-learning/nlp/ml-nlp-built-in-models.md) such as the Elastic-trained [ELSER](/explore-analyze/machine-learning/nlp/ml-nlp-elser.md) or [Jina models](/explore-analyze/machine-learning/nlp/ml-nlp-jina.md). You can also [deploy custom NLP models](/explore-analyze/machine-learning/nlp/ml-nlp-overview.md).

### Vector search

[Vector search](/solutions/search/vector.md) uses embeddings and similarity matching to find related data in {{es}}. {{ml-cap}} models convert text, images, and other content into vectors. Use cases include recommendations, duplicate detection, fraud and anomaly detection, image similarity, and semantic search.

For direct control over embeddings, field types, and queries, implement dense or sparse vector search with [`dense_vector`](https://www.elastic.co/docs/solutions/search/vector/dense-vector) and [`sparse_vector`](https://www.elastic.co/docs/solutions/search/vector/sparse-vector) field types. Refer to [Vector search in {{es}}](/solutions/search/vector.md) for concepts, field types, and tutorials.

#### Semantic and hybrid search

When you want a managed workflow for text—embedding generation, field mapping, and similarity retrieval, use the [semantic search](/solutions/search/semantic-search.md) workflow. Start with the [`semantic_text`](https://www.elastic.co/docs/solutions/search/semantic-search/semantic-search-semantic-text) field type for the simplest setup.

[Hybrid search](/solutions/search/hybrid-search.md) combines full-text search with vector search in one request so results can match both exact terms and meaning.

### Semantic re-ranking

[Semantic re-ranking](/solutions/search/ranking/semantic-reranking.md) involves using ML models to reorder search results based on semantic similarity to queries, using models hosted in {{es}} or using third-party inference endpoints.

### Learning to Rank (LTR)

[Learning To Rank](/solutions/search/ranking/learning-to-rank-ltr.md) is an advanced feature that involves using trained ML models to build custom ranking functions for search. Best suited for use cases with substantial training data and requirements for highly customized relevance tuning.

### Automatic Import [automatic-import-platform]

[Automatic Import](/explore-analyze/ai-features/automatic-import.md) uses an LLM to help you build a custom Elastic integration from a data sample when no prebuilt integration exists for your source. It applies across solutions that use {{agent}} and integrations, including {{observability}} and {{elastic-sec}}.

## AI-powered features in the {{es}} solution/project type

The [{{es}}](/solutions/search.md) solution view (or project type in {{serverless-short}}) includes certain AI-powered features beyond the core {{es}} capabilities available on the Elastic platform.

### Agent Builder

[Agent Builder](/explore-analyze/ai-features/elastic-agent-builder.md) enables you to create AI agents that can interact with your {{es}} data, run queries, and provide intelligent responses. It provides a complete framework for building conversational AI experiences on top of your search infrastructure.

### AI assistant for {{es}}

{applies_to}`stack: ga 9.0-9.3, deprecated 9.4+` {applies_to}`serverless: unavailable` [](/solutions/observability/ai/observability-ai-assistant.md) helps you understand, analyze, and interact with your Elastic data throughout {{kib}}. It provides a chat interface where you can ask questions about the {{stack}} and your data, and provides contextual insights throughout {{kib}} that explain errors and messages and suggest remediation steps. Use [{{agent-builder}}](/explore-analyze/ai-features/elastic-agent-builder.md) instead.

### Model Context Protocol (MCP) servers

Elastic offers two MCP server options for connecting agents to your {{es}} data. The {{agent-builder}} MCP server is the recommended approach for {{es}} 9.2+ deployments and {{serverless-short}} projects, offering access to built-in and custom tools. For older {{es}} versions without {{agent-builder}}, you can use the `mcp-elasticsearch` server, which has a limited tool set.

#### {{agent-builder}} MCP server
```{applies_to}
stack: preview =9.2, ga 9.3+
serverless: ga
```
Elastic 9.2+ deployments and Serverless projects provide an [Agent Builder MCP server endpoint](/explore-analyze/ai-features/agent-builder/mcp-server.md) that exposes built-in and custom [tools](/explore-analyze/ai-features/agent-builder/tools.md) you can use to power agentic workflows.

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` Some built-in tools aren't available through the MCP server. For details, refer to [Authentication and configuration](/explore-analyze/ai-features/agent-builder/mcp-server.md#mcp-server-authentication).

{applies_to}`serverless: ga` To connect Claude to the MCP server of an {{serverless-full}} project, you can add the [Elastic Cloud Serverless connector for Claude](/explore-analyze/ai-features/claude-connector.md) from the Claude directory.

#### {{es}} MCP server
```{applies_to}
stack: deprecated 9.2
serverless: deprecated
```

If you're running earlier versions of {{es}} without Agent Builder, you can use [elastic/mcp-server-elasticsearch](https://github.com/elastic/mcp-server-elasticsearch?tab=readme-ov-file#elasticsearch-mcp-server). This MCP server enables connecting agents to your {{es}} data and allows you to interact with your {{es}} indices through natural language conversations, though with a more limited tool set compared to the Agent Builder MCP server.

## AI-powered features in {{observability}}

{{observability}}'s AI-powered features all require a [configured LLM](/explore-analyze/ai-features/llm-guides/llm-connectors.md). When you use one of these features, you can select any model that's configured in your environment. The model you select for one feature does not affect which model any other feature uses. For specific configuration instructions, refer to each feature's documentation. To find models that have been tested for the {{observability}} AI Assistant, refer to the [LLM performance matrix for the {{observability}} AI Assistant](/solutions/observability/ai/llm-performance-matrix.md).

### Agent Builder for {{observability}}

{applies_to}`stack: preview =9.3, ga 9.4+` {applies_to}`serverless: ga` [{{agent-builder}}](/solutions/observability/ai/agent-builder-observability.md) is the default AI chat experience in {{observability}}. It includes built-in agents and tools for observability tasks, and lets you create custom agents and tools.

### AI assistant for {{observability}}

{applies_to}`stack: ga 9.0-9.3, deprecated 9.4+` {applies_to}`serverless: { observability: deprecated }` [](/solutions/observability/ai/observability-ai-assistant.md) helps you understand, analyze, and interact with your Elastic data throughout {{kib}}. It provides a chat interface where you can ask questions about the {{stack}} and your data, and provides [contextual insights](/solutions/observability/ai/observability-ai-assistant.md#obs-ai-prompts) throughout {{kib}} that explain errors and messages and suggest remediation steps. Use [{{agent-builder}}](/solutions/observability/ai/agent-builder-observability.md) instead.

### Streams

[Streams](/solutions/observability/streams/streams.md) is an AI-assisted centralized UI within {{kib}} that streamlines common tasks like extracting fields, setting data retention, and routing data. Streams leverages AI in the following features:

% * [Significant Events](/solutions/observability/streams/management/significant-events.md): Use AI to suggest queries based on your data that find important events in your stream.
* [Grok processing](/solutions/observability/streams/processors/grok.md#streams-grok-patterns): Use AI to generate grok patterns that extract meaningful fields from your data.
* [Partitioning](/solutions/observability/streams/organize-your-data.md): Use AI to suggest logical groupings and child streams based on your data when using wired streams.
* [Advanced settings](/solutions/observability/streams/advanced.md): Use AI to generate a [stream description](/solutions/observability/streams/advanced.md#streams-advanced-description) and a [feature identification](/solutions/observability/streams/advanced.md#streams-advanced-features) that other AI features use when generating suggestions.

### Automatic Import [automatic-import-observability]

[Automatic Import](/explore-analyze/ai-features/automatic-import.md) helps you ingest logs and events from sources that don’t have prebuilt Elastic integrations by generating a new integration from a sample of your data.

## AI-powered features in {{elastic-sec}} [security-features]

{{elastic-sec}}'s AI-powered features all require a [configured LLM](/explore-analyze/ai-features/llm-guides/llm-connectors.md). When you use one of these features, you can select any model that's configured in your environment. The model you select for one feature does not affect which model any other feature uses. For specific configuration instructions, refer to each feature's documentation. To find models that have been tested for {{elastic-sec}} use cases, refer to the [LLM performance matrix for {{elastic-sec}}](/solutions/security/ai/large-language-model-performance-matrix.md).

### Agent Builder for {{elastic-sec}}

{applies_to}`stack: ga 9.4+` {applies_to}`serverless: ga` [{{agent-builder}}](/solutions/security/ai/agent-builder/agent-builder.md) is the default AI chat experience in {{elastic-sec}}. It includes built-in agents and skills for tasks such as alert triage, investigation, and threat hunting, and lets you create custom agents and tools.

### AI Assistant for Security

{applies_to}`stack: ga 9.0-9.5, deprecated 9.6+` {applies_to}`serverless: deprecated` [Elastic AI Assistant for Security](/solutions/security/ai/ai-assistant.md) helps you with tasks such as alert investigation, incident response, and query generation throughout {{elastic-sec}}. It provides a chat interface where you can ask questions about the {{stack}} and your data, and provides contextual insights that explain errors and messages and suggest remediation steps. Use [{{agent-builder}}](/solutions/security/ai/agent-builder/agent-builder.md) instead.


### Attack Discovery

[Attack Discovery](/solutions/security/ai/attack-discovery/index.md) uses AI to triage your alerts and identify potential threats. Each "discovery" represents a potential attack and describes relationships among alerts to identify related users and hosts, map alerts to the MITRE ATT&CK matrix, and help identify threat actors.


### Automatic Migration

[Automatic Migration](/solutions/security/get-started/automatic-migration.md) uses AI to help you migrate Splunk assets to {{elastic-sec}} by translating them into the necessary format and adding them to your {{elastic-sec}} environment. It supports the following asset types:

* Splunk rules
* Splunk dashboards


### Automatic Import [automatic-import-security]

[Automatic Import](/explore-analyze/ai-features/automatic-import.md) helps you ingest data from sources that do not have prebuilt Elastic integrations. It uses AI to parse a sample of the data you want to ingest, and creates a new integration specifically for that type of data.


### Automatic Troubleshooting

[Automatic troubleshooting](/solutions/security/manage-elastic-defend/automatic-troubleshooting.md) uses AI to help you identify and resolve issues that could prevent {{elastic-defend}} from working as intended. It provides actionable insights into the following common problem areas:

* **Policy responses**: Detect warnings or failures in {{elastic-defend}}’s integration policies.
* **Third-party antivirus (AV) software**: Identify installed third-party antivirus (AV) products that might conflict with {{elastic-defend}}.


### Entity summary
```yaml {applies_to}
stack: ga 9.3
serverless: ga
```

[Entity summary](/solutions/security/advanced-entity-analytics/view-entity-details.md#entity-summary), available in the entity details flyout, uses AI to generate a summary of a user's or host's security context. It aggregates information such as risk scores, asset criticality, vulnerabilities, and {{ml}} anomalies to provide a consolidated view of the entity's security posture. The summary helps you prioritize investigations and identify recommended next steps.

## AI agent skills

[AI agent skills for Elastic](/explore-analyze/ai-features/agent-skills.md) provides official, open-source skill packages that help AI coding agents perform Elastic-specific tasks. Skills are built on the Agent Skills open standard, and include guidance for tasks like working with {{es}} APIs, {{kib}} workflows, and {{observability}} and {{elastic-sec}} use cases.

The recommended way to install these skills depends on your AI tool:

- **ChatGPT**: Use the [Elastic plugin for ChatGPT](/explore-analyze/ai-features/agent-plugins/chatgpt-plugin.md). It's the only way to add Elastic skills to ChatGPT, and installing it connects the {{mcp-service}}, which supports {{serverless-full}} projects only.
- **Codex**: Use the same [Elastic plugin](/explore-analyze/ai-features/agent-plugins/chatgpt-plugin.md) in the Codex app and CLI. If you don't work with {{serverless-full}} projects, or you use the Codex IDE extension, which doesn't support plugins, [install the skills directly](/explore-analyze/ai-features/agent-skills.md#installation) instead.
- **Claude**: Use the [Elastic plugin for Claude](/explore-analyze/ai-features/agent-plugins/claude-plugin.md).
- **Cursor**: Use the [Elastic plugin for Cursor](/explore-analyze/ai-features/agent-plugins/cursor-plugin.md).
- **Other agents**: [Install the skills directly](/explore-analyze/ai-features/agent-skills.md#installation) from the elastic/agent-skills repository.

[Elastic plugins for AI agents](/explore-analyze/ai-features/agent-plugins.md) bundle agent skills with other Elastic components, such as a connection to the Elastic Docs MCP server, in a single installable unit.
