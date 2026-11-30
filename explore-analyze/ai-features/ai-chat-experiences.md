---
applies_to:
  stack: all
  serverless: all
products:
  - id: kibana
  - id: observability
  - id: security
  - id: cloud-serverless
---

# AI chat experiences

{{kib}} AI chat answers questions about your data, suggests next steps, and explains how to use Elastic's software.

::::{applies-switch}
:display: list

:::{applies-item} { serverless: ga, stack: ga 9.4+ }
[{{agent-builder}}](/explore-analyze/ai-features/elastic-agent-builder.md) is the default AI chat experience across {{kib}}. It includes built-in agents and [tools](/explore-analyze/ai-features/agent-builder/tools.md) for common tasks, and you can create custom agents, tools, and [skills](/explore-analyze/ai-features/agent-builder/skills.md) for your own use cases.
:::

:::{applies-item} stack: ga =9.3
Agent Builder is the default for {{es}} solution users. {{product.observability}} and {{product.security}} solution users can switch to Agent Builder to opt in.
:::
::::

- [AI Assistant](/explore-analyze/ai-features/ai-chat-experiences/ai-assistant.md) is Elastic's original AI chat. It's deprecated:
  - {applies_to}`stack: ga 9.0-9.3, deprecated 9.4+` {applies_to}`serverless: deprecated` {{obs-ai-assistant}}
  - {applies_to}`stack: ga 9.0-9.5, deprecated 9.6+` {applies_to}`serverless: deprecated` AI Assistant for Security

  To switch to {{agent-builder}}, refer to [](/explore-analyze/ai-features/ai-chat-experiences/ai-agent-or-ai-assistant.md).

To get started, refer to [Get started with {{agent-builder}}](/explore-analyze/ai-features/agent-builder/get-started.md). For connectors and tested models, refer to [Configure access to LLMs](/explore-analyze/ai-features/llm-guides/llm-connectors.md) and [Recommended models](/explore-analyze/ai-features/agent-builder/models.md#recommended-models). To install Elastic documentation for better answers, refer to [Give {{agent-builder}} access to Elastic documentation](/explore-analyze/ai-features/manage-access-to-ai-assistant.md#give-agent-builder-access-to-elastic-documentation).

For self-managed and air-gapped deployments where {{kib}} can't reach Elastic's public artifact URL, refer to [Host an artifact repo for Elastic product documentation](/explore-analyze/ai-features/ai-chat-experiences/ai-assistant-host-doc-artifacts.md). It covers the Elastic documentation artifacts for both {{agent-builder}} and AI Assistant.
