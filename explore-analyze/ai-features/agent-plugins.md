---
navigation_title: Agent plugins
description: "Official Elastic plugins bring agent skills, documentation access, and other Elastic extensions to AI agent ecosystems in a single install from each tool's plugin marketplace."
type: overview
applies_to:
  stack: ga
  serverless: ga
products:
  - id: kibana
  - id: elasticsearch
  - id: observability
  - id: security
  - id: cloud-serverless
---

# Elastic plugins for AI agents [elastic-agent-plugins]

Elastic publishes official, open-source plugins for AI agent tools.
A plugin packages Elastic components, such as [agent skills](agent-skills.md) and a connection to an Elastic MCP server, so you can add them to your agent in one step from the tool's own plugin marketplace.
Which components a plugin includes depends on the tool, as described in [What a plugin can include](#what-a-plugin-can-include).
You install a plugin in the AI tool, not in {{es}}, {{kib}}, or your {{serverless-short}} project.

## Available plugins

The plugins work independently, and you can use more than one at a time.

| Plugin | What it connects the agent to | Install from | Source |
| --- | --- | --- | --- |
| [Elastic plugin for ChatGPT](agent-plugins/chatgpt-plugin.md) {applies_to}`serverless: preview` | Agent skills and the [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md), so the agent can work with the {{serverless-short}} projects you can access | The ChatGPT **Plugins** tab, `/plugins` in Codex CLI, or the [plugin page in ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b19b5adbb048191b4f3b550d0733507) | [elastic/agent-plugin](https://github.com/elastic/agent-plugin) |
| [Elastic plugin for Claude](agent-plugins/claude-plugin.md) | Agent skills and the Elastic Docs MCP server. Doesn't connect the agent to your data | Claude **Settings** → **Plugins** → **Discover** | [elastic/claude-plugin](https://github.com/elastic/claude-plugin) |
| [Elastic plugin for Cursor](agent-plugins/cursor-plugin.md) | Agent skills, the Elastic Docs MCP server, and {applies_to}`serverless: preview` the [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md), so the agent can work with the {{serverless-short}} projects you can access | Cursor **Customize**, or the [Cursor Marketplace](https://cursor.com/marketplace/elastic) | [elastic/cursor-plugins](https://github.com/elastic/cursor-plugins) |

## What a plugin can include

Each AI tool defines what its plugins can contain. Depending on the tool, a plugin can bundle components such as agent skills, MCP server connections, hooks, commands, and subagents.
The contents of each Elastic plugin can differ by tool and change between releases. Each plugin's page describes what it currently provides.

Elastic plugins commonly include:

Agent skills
:   Skill packages synced from the [elastic/agent-skills](https://github.com/elastic/agent-skills) repository. Skills give the agent procedural knowledge for common Elastic tasks, such as writing {{esql}} queries, building {{kib}} dashboards, onboarding services into {{observability}}, and triaging {{elastic-sec}} alerts.

Elastic Docs MCP server
:   A connection to the public [Elastic Docs MCP server](/get-started/machine-readable-docs.md#docs-mcp-server), which lets the agent search and retrieve Elastic documentation during a conversation.

{{mcp-service}} {applies_to}`serverless: preview`
:   A connection to the [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md), which lets the agent work with the {{serverless-full}} projects you can access after you sign in.
    The [Elastic plugin for ChatGPT](agent-plugins/chatgpt-plugin.md) and the [Elastic plugin for Cursor](agent-plugins/cursor-plugin.md) include this.

Elastic plugins don't include credentials. The plugins that connect to your {{serverless-short}} projects do so only after you sign in and authorize the connection yourself.
To let the agent work with your data, install and configure the [Elastic CLI](cli://index.md). Most skills that act on a cluster or on {{ecloud}} run their operations through it.

## Plugins compared to installing skills directly

The [elastic/agent-skills](https://github.com/elastic/agent-skills) repository is the authoritative source for agent skills.
You can [install skills directly](agent-skills.md#installation) from that repository into any compatible AI agent, and choose which skills to install.

Use a plugin when Elastic publishes one for your tool, as listed in [Available plugins](#available-plugins). A plugin installs Elastic skills, together with its other components, in one step from the tool's plugin marketplace.

## Next steps

- [AI agent skills for Elastic](agent-skills.md): Install individual skills without a plugin, or learn about the skills format.
- [Elastic CLI](cli://index.md): Install and configure the CLI that most skills use to work with your deployment or project.
- [Elastic Docs MCP server](/get-started/machine-readable-docs.md#docs-mcp-server): Connect other agents or tools to the same documentation server that Elastic plugins commonly register.
