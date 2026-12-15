---
navigation_title: Set up AI features
description: Set up the LLM access and privileges that Elastic Security AI features need, plus optional settings such as the chat experience, Agent Builder documentation, and the AI Assistant Knowledge Base.
applies_to:
  serverless:
    security: all
  stack: all
products:
  - id: security
  - id: cloud-serverless
---

# Set up AI features [set-up-ai-features]

This page explains how to set up {{elastic-sec}} AI features. It covers the required setup, optional setup that controls which models and chat experience are available, and setup that applies only to specific features.

## Required setup [set-up-ai-required]

{{elastic-sec}} AI features require a connection to a large language model (LLM), and users need privileges for the features they use.

### Connect to an LLM [set-up-ai-llm]

If your subscription or project feature tier includes [Elastic Managed LLMs](kibana://reference/connectors-kibana/elastic-managed-llm.md), they're available by default with no setup required. To connect a different LLM, refer to [Configure access to LLMs](/explore-analyze/ai-features/llm-guides/llm-connectors.md).

Model performance varies by task. To compare models, refer to the [Large language model performance matrix](/solutions/security/ai/large-language-model-performance-matrix.md).

### Grant privileges [set-up-ai-privileges]

For the privileges that each feature needs, refer to:

- {{agent-builder}}: [Permissions and access control in {{agent-builder}}](/explore-analyze/ai-features/agent-builder/permissions.md)
- Attack Discovery: [Attack Discovery privileges](/solutions/security/ai/attack-discovery/grant-access.md)
- {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6` {{alertzero}}: [{{alertzero}} privileges](/solutions/security/alertzero/alertzero-privileges.md)

If your space still uses AI Assistant, refer to the requirements in [AI Assistant for Security](/solutions/security/ai/ai-assistant.md).

## Optional setup [set-up-ai-optional]

AI features work with their default settings. Change them to control which models and features are available, or which chat experience each space uses.

### Manage available models and features [set-up-ai-access]

```{applies_to}
serverless: ga
stack: ga 9.2+
```

To limit which connectors and models AI features can use, or to turn AI features off, go to **Feature Settings** or **GenAI Settings** (depending on your {{stack}} version). For details, refer to [Manage access to AI features](/explore-analyze/ai-features/manage-access-to-ai-assistant.md).

#### Select models for {{alertzero}} [set-up-ai-alertzero-models]

```{applies_to}
serverless: preview
stack: preview 9.6
```

{{alertzero}} has its own model settings, which start with preset models instead of your default model. To learn how the {{az-workers}} pick a model and how to change it, refer to [Select models for the {{az-workers}}](/solutions/security/alertzero/set-up-alertzero.md#alertzero-choose-models).

### Switch chat experiences [set-up-ai-chat]

```{applies_to}
serverless: ga
stack: preview =9.3, ga 9.4+
```

{{agent-builder}} is the recommended chat experience, and each space uses one experience for all its users. To change the experience a space uses, refer to [](/explore-analyze/ai-features/ai-chat-experiences/ai-agent-or-ai-assistant.md).

## Feature-specific setup [set-up-ai-by-feature]

The following sections apply to specific features. Only use them if you plan to set up the feature it covers.

### Give {{agent-builder}} knowledge [set-up-ai-agent-builder-docs]

```{applies_to}
serverless: ga
stack: preview =9.3, ga 9.4+
```

{{agent-builder}} gets product context from installed documentation, and your own data from tools.

- **Elastic documentation and Security Labs**: Install from **GenAI Settings**. Installed content is available in every space. To check or install, refer to [Give {{agent-builder}} access to Elastic documentation](/explore-analyze/ai-features/manage-access-to-ai-assistant.md#give-agent-builder-access-to-elastic-documentation).
- **Your own data**: Create an [index search tool](/explore-analyze/ai-features/agent-builder/tools/index-search-tools.md) for the indices you want the agent to search, then assign the tool to your agent.

### Set up the AI Assistant Knowledge Base [set-up-ai-knowledge-base]

```{applies_to}
stack: deprecated 9.6+, ga 9.0-9.5
serverless:
  security: deprecated
```

The Knowledge Base gives AI Assistant more context, such as your internal documentation or threat research. The Knowledge Base requires a {{ml}} node of at least 4 GB. Enable the Knowledge Base in each {{kib}} space where you want to use it. For steps to enable it and add knowledge, refer to [AI Assistant Knowledge Base](/solutions/security/ai/ai-assistant-knowledge-base.md#enable-knowledge-base).

### Turn on Attack Discovery workflows [set-up-ai-advanced-settings]

```{applies_to}
serverless: ga
stack: ga 9.5+
```

To run Attack Discovery from a workflow or from {{agent-builder}}, turn on the [`securitySolution:enableAttackDiscoveryWorkflows`](kibana://reference/advanced-settings.md#kibana-siem-settings) advanced setting. This setting also lets you configure alert retrieval, generation, and validation in the **Attacks** view. After you turn it on, users also need [Workflows privileges](/solutions/security/ai/attack-discovery/grant-access.md#attack-discovery-workflows-privileges).

### Use the Attacks view or the Attack Discovery page [set-up-ai-attacks-view]

```{applies_to}
stack: preview =9.4, ga =9.5, removed 9.6+
serverless: unavailable
```

The [`securitySolution:enableAlertsAndAttacksAlignment`](kibana://reference/advanced-settings.md#kibana-siem-settings) advanced setting turns the **Attacks** view on or off. After you change it, reload {{kib}}.

::::{applies-switch}

:::{applies-item} stack: ga =9.5
The setting is on by default, and the **Attack Discovery** page shows a notice that points to the **Attacks** view. To keep using the **Attack Discovery** page instead, turn the setting off.
:::

:::{applies-item} stack: preview =9.4
The setting is off by default. To use the **Attacks** view, turn the setting on.
:::

::::

### Set up {{alertzero}} [set-up-ai-alertzero]

```{applies_to}
serverless: preview
stack: preview 9.6
```

{{alertzero}} is off by default, and you set it up in each space where you want it. Its {{az-workers}} need an AI model, and some also need other features turned on. For what each {{az-worker}} needs and how to start them, refer to [](/solutions/security/alertzero/set-up-alertzero.md).

### Features with their own setup [set-up-ai-feature-specific]

Some features need a separate project or a local install:

- {applies_to}`serverless: preview` To use [Elastic AI SOC Engine (EASE)](/solutions/security/ai/ease/ease-intro.md), create an EASE project, which is a separate {{sec-serverless}} project type.
- To use the [Security MCP App](/solutions/security/mcp-app/elastic-security-mcp-app.md), install it on your own machine.
