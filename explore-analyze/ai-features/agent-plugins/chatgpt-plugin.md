---
navigation_title: Elastic ChatGPT plugin
description: "Install the official Elastic plugin for ChatGPT and Codex to give the agent Elastic skills and a connection to your Elastic Cloud Serverless projects through the Elastic MCP Service."
type: overview
# Lifecycle is unconfirmed. preview is a placeholder until product names preview, beta, or ga.
applies_to:
  stack: unavailable
  serverless: preview
products:
  - id: kibana
  - id: elasticsearch
  - id: observability
  - id: security
  - id: cloud-serverless
sub:
  plugin-host: "ChatGPT"
  skill-invocation-prefix: "@"
  skill-invocation-alternate: "In Codex, mention a skill with <code>$</code> instead of <code>@</code>, for example <code>$elastic:elasticsearch-esql</code>."
  skill-command-example: "@elastic:elasticsearch-esql"
---

# Elastic plugin for ChatGPT [elastic-chatgpt-plugin]

The [Elastic plugin for ChatGPT](https://github.com/elastic/agent-plugin) is an official, open-source plugin that bundles agent skills and a connection to the [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md) into a single installable unit.
It gives ChatGPT and Codex specialized knowledge of the {{stack}}, and, after you sign in, lets them work with the {{serverless-full}} projects you can access.
You install the plugin in ChatGPT, not in {{es}}, {{kib}}, or your {{serverless-short}} project.

Unlike the [Elastic plugin for Claude](claude-plugin.md) and the [Elastic plugin for Cursor](cursor-plugin.md), this plugin connects the agent to your data, not only to documentation and skills.

The plugin's [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md) connection works with {{serverless-full}} projects only. The plugin's agent skills aren't limited that way: most run their operations through the [Elastic CLI](cli://index.md), which also works with {{ech}} deployments and self-managed clusters.

:::{important}
After you sign in, the connection acts as you: it can reach the {{serverless-short}} projects you have access to, apart from those with traffic filters attached, and take the same actions you can.
You can't limit it to selected projects or to read-only actions.
Refer to [How it works](/explore-analyze/ai-features/elastic-mcp-service.md#how-it-works) for the service's access model and limitations.
:::

## Use cases

### Work with {{es}} and {{kib}} from ChatGPT or Codex

:::{include} _snippets/plugin-skills-use-case.md
:::

### Work with your {{serverless-short}} projects

The plugin registers the [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md), which connects the agent to the {{serverless-full}} projects you can access. For example, you can ask the agent to:

- List the {{serverless-short}} projects you can access, and summarize what's in them.
- Create a {{serverless-short}} project, then ingest data into it and query it.
- Find the {{es}}, {{kib}}, or {{ecloud}} API that does what you're asking for, and run it.
- Investigate data across several projects in one conversation, without configuring each one.

For the full picture of what the service can and can't do, including its [available tools](/explore-analyze/ai-features/elastic-mcp-service.md#available-tools), refer to [](/explore-analyze/ai-features/elastic-mcp-service.md).

## Requirements

- A ChatGPT account that can install plugins. Your workspace admin can restrict which plugins members install.
- To use the {{mcp-service}}, an {{ecloud}} account. If you don't have one yet, [sign up](/deploy-manage/deploy/elastic-cloud/create-an-organization.md). You don't need one to use the plugin's skills, which work with any cluster you can reach through the [Elastic CLI](cli://index.md).
- To install the plugin in Codex CLI, version 0.147.0 or later. Earlier versions install the plugin's skills but silently omit the {{mcp-service}}, so the agent can't reach your projects.
- To create a {{serverless-short}} project from ChatGPT or Codex, the **Organization owner** role, or the **Admin** [predefined role](/deploy-manage/users-roles/cloud-organization/user-roles.md#general-assign-user-roles-table) scoped to all projects of the type you're creating. A custom role isn't enough on its own: custom roles grant the same {{ecloud}} privileges as **Viewer**.

:::{note}
The {{mcp-service}} can't run against a project that has traffic filters attached, including IP filters and [private connectivity](/deploy-manage/security/private-connectivity.md). These projects still appear when the agent lists your projects, marked as restricted, so pick one that isn't marked restricted.

The service also doesn't cover {{ech}} deployments or self-managed clusters.
:::

## Install the plugin

Plugins are available in ChatGPT on the web, desktop, and mobile, and in Codex in the ChatGPT desktop app and Codex CLI. ChatGPT and Codex share one plugin directory, so the Elastic plugin is discoverable from any of these surfaces. The Codex IDE extension doesn't support plugins.

::::::{stepper}

:::::{step} Open the plugin directory
In ChatGPT on the web or in the desktop app, open the **Plugins** tab.

In Codex CLI, enter `/plugins` to open the plugin browser.
:::::

:::::{step} Install Elastic
Search for **Elastic**, open its details, and then select the plus button to install it.
:::::

:::::{step} Sign in to {{ecloud}}
Connect the {{mcp-service}} when prompted. Some plugins ask you to authenticate during install, and others wait until the first time you use them.

Skip this step if you only want the plugin's skills. They work without an {{ecloud}} account.

Sign in to {{ecloud}}, review the organization and the access the connection will have, and then select **Authorize**.

The **Connect and authorize** page names your {{ecloud}} organization and the access the connection will have, based on your current roles. If you're unsure what those roles allow, refer to [User roles and privileges](/deploy-manage/users-roles/cloud-organization/user-roles.md).
:::::

:::::{step} Start a new chat
After installation, start a new chat so the agent picks up the plugin's skills and tools.

In Codex CLI, start a new session before using the plugin's skills or tools.
:::::

::::::

You can also open the [Elastic plugin page in ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b19b5adbb048191b4f3b550d0733507) directly and install it from there. You need to be signed in to ChatGPT.

For more about installing and managing plugins, refer to [Plugins](https://learn.chatgpt.com/docs/plugins) in the ChatGPT documentation.

## Check that the plugin works

This check applies if you connected the {{mcp-service}}, in either ChatGPT or Codex. If you installed the plugin for its skills only, ask the agent to run one instead.

1. In ChatGPT or Codex, start a new chat.
2. Ask a question that needs the service:

   ```text
   Which Elastic projects can I access?
   ```

3. If the agent asks for your approval before it runs a tool, approve the request.

The agent lists the projects you can access.

An empty list usually means the connection works and you don't have a project yet, and you can ask the agent to create one. If the agent also reports a warning or a partial result, check that before you create a project: the service might have failed to reach one project type while another responded.

## Review write and destructive actions

The {{mcp-service}} separates read, write, and destructive calls into different tools, so that a write or a destructive call can be confirmed before it runs.

Review what the agent is about to run before you approve a write or delete.
A tool call acts with your permissions, so it can change or remove data in any project you can write to.

## Compare the Elastic plugins

Elastic publishes a plugin for several agent tools. They work independently, and you can use more than one at a time.

| Plugin | What it connects the agent to | Scope |
| --- | --- | --- |
| Elastic plugin for ChatGPT (this page) {applies_to}`serverless: preview` | Agent skills and the [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md) | Knowledge about Elastic, plus the {{serverless-short}} projects you can access that don't have traffic filters |
| [Elastic plugin for Claude](claude-plugin.md) {applies_to}`stack: ga` {applies_to}`serverless: ga` | Agent skills and the Elastic Docs MCP server | Knowledge about Elastic. Doesn't connect the agent to your data |
| [Elastic plugin for Cursor](cursor-plugin.md) {applies_to}`stack: ga` {applies_to}`serverless: ga` | Agent skills and the Elastic Docs MCP server | Knowledge about Elastic. Doesn't connect the agent to your data |

To connect ChatGPT to a single project's [{{agent-builder}} tools](/explore-analyze/ai-features/agent-builder/tools.md), including tools you created, or to reach an {{ech}} deployment or a self-managed cluster, use the [{{agent-builder}} MCP server](/explore-analyze/ai-features/agent-builder/mcp-server.md) instead.

## Manage or revoke the connection

Uninstalling the plugin doesn't disconnect the {{mcp-service}}.
Uninstalling removes the plugin bundle from that ChatGPT or Codex environment, while the connection stays until you disconnect it, so do both.

How you disconnect depends on where you signed in to the {{mcp-service}}. If you signed in from both ChatGPT and Codex, do both:

- In ChatGPT, open the Elastic plugin from the **Plugins** tab and disconnect the {{mcp-service}} there. Refer to [Plugins](https://learn.chatgpt.com/docs/plugins#remove-a-plugin) in the ChatGPT documentation.
- In Codex, whether you use Codex CLI or Codex in the ChatGPT desktop app, clear the stored credentials with `codex mcp logout elastic`. Codex authenticates against the service directly and keeps its own tokens on your computer, which both share, so disconnecting in ChatGPT doesn't clear them.

:::{important}
Run `codex mcp logout elastic` *before* you uninstall the plugin.
The command looks the server up in your configuration, so it fails once the plugin that defines it is gone, leaving the stored tokens behind.
:::

:::{note}
The {{mcp-service}} doesn't use a {{kib}} OAuth client, so its authorization doesn't appear on the [Application connections](/deploy-manage/app-connections/manage-app-connections.md) page in the {{ecloud}} Console. That page manages the per-project OAuth clients used by the [{{agent-builder}} MCP server](/explore-analyze/ai-features/agent-builder/mcp-server.md).
:::

## Next steps

- [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md): Learn what the service can do after you connect.
- [AI agent skills for Elastic](../agent-skills.md): Install individual skills without a plugin, or learn about the skills format.
- [Elastic CLI](cli://index.md): Install and configure the CLI that most skills use to work with your deployment or project.
- [elastic/agent-plugin on GitHub](https://github.com/elastic/agent-plugin): Source code, changelog, and contribution guide.
