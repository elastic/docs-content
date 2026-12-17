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
  skill-command-example: "@elastic:elasticsearch-esql"
---

# Elastic plugin for ChatGPT [elastic-chatgpt-plugin]

The [Elastic plugin for ChatGPT](https://github.com/elastic/agent-plugin) is an official, open-source plugin that bundles agent skills and a connection to the [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md) into a single installable unit.
It gives ChatGPT and Codex specialized knowledge of the {{stack}}, and, after you sign in, lets them work with the {{serverless-full}} projects you can access.
You install the plugin in ChatGPT, not in {{es}}, {{kib}}, or your {{serverless-short}} project.

Unlike the [Elastic plugin for Claude](claude-plugin.md), this plugin connects the agent to your data, not only to documentation and skills. The [Elastic plugin for Cursor](cursor-plugin.md) also bundles the {{mcp-service}}.

:::{important}
This plugin is aimed at {{serverless-full}} users.
In ChatGPT, installing it starts an {{ecloud}} sign-in for the {{mcp-service}} that you can't skip, so it isn't a practical way to get the skills on their own.
In Codex, you can [install the skills directly](/explore-analyze/ai-features/agent-skills.md#installation) from [elastic/agent-skills](https://github.com/elastic/agent-skills) instead, which works with an {{ech}} deployment or a self-managed cluster. ChatGPT has no equivalent: the skills install into a local agent directory, so the plugin is the only way to add them there.

After you sign in, the connection acts as you: it can reach the {{serverless-short}} projects you have access to, apart from those with traffic filters attached, and take the same actions you can.
You can't limit it to selected projects or to read-only actions.
Refer to [How it works](/explore-analyze/ai-features/elastic-mcp-service.md#how-it-works) for the service's access model and limitations.
:::

## Use cases

### Work with {{es}} and {{kib}} from ChatGPT or Codex

:::{include} _snippets/plugin-skills-use-case.md
:::

In Codex, mention a skill with `$` instead of `@`, for example `$elastic:elasticsearch-esql`.

In ChatGPT, you can also mention the plugin itself with `@Elastic` to direct a request to it without naming a skill.

### Work with your {{serverless-short}} projects

The plugin registers the [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md). For example, you can ask the agent to:

- List the {{serverless-short}} projects you can access, and summarize what's in them.
- Create a {{serverless-short}} project, then ingest data into it and query it.
- Find the {{es}}, {{kib}}, or {{ecloud}} API that does what you're asking for, and run it.
- Investigate data across several projects in one conversation, without configuring each one.

For the full picture of what the service can and can't do, including its [available tools](/explore-analyze/ai-features/elastic-mcp-service.md#available-tools), refer to [](/explore-analyze/ai-features/elastic-mcp-service.md).

## Requirements

- A ChatGPT account that can install plugins. Your workspace admin can restrict which plugins members install.
- An {{ecloud}} account. If you don't have one yet, [sign up](/deploy-manage/deploy/elastic-cloud/create-an-organization.md). An existing {{serverless-short}} project is optional: you can create one from the agent after you connect.
- To install the plugin in Codex CLI, version 0.153.0 or later, which added support for the remote marketplace the plugin is published in. Version 0.147.0 is enough only if you install the plugin from a local package.
- To create a {{serverless-short}} project from ChatGPT or Codex, the **Organization owner** role, or the **Admin** [predefined role](/deploy-manage/users-roles/cloud-organization/user-roles.md#general-assign-user-roles-table) scoped to all projects of the type you're creating. A custom role isn't enough on its own: custom roles grant the same {{ecloud}} privileges as **Viewer**.

:::{note}
The {{mcp-service}} can't run against a project that has traffic filters attached, including IP filters and [private connectivity](/deploy-manage/security/private-connectivity.md). The agent still lists these projects, marked as restricted, so pick one without that mark.

The service also doesn't cover {{ech}} deployments or self-managed clusters.
:::

## Install the plugin

Plugins are available in ChatGPT on the web, desktop, and mobile, and in Codex in the ChatGPT desktop app and Codex CLI. ChatGPT and Codex share one plugin directory, so the Elastic plugin is discoverable from any of these surfaces. The Codex IDE extension doesn't support plugins.

::::::{stepper}

:::::{step} Open the plugin directory
In ChatGPT on the web or in the desktop app, open the **Plugins** tab.

In Codex CLI, enter `/plugins` to open the plugin browser, and then select the **OpenAI Curated** tab.
:::::

:::::{step} Install Elastic
Search for **Elastic**, open its details, and then select the plus button to install it.

In Codex CLI, you can install the plugin in one command instead:

```sh
codex plugin add elastic@openai-curated-remote
```
:::::

:::::{step} Sign in to {{ecloud}}
In ChatGPT on the web, installing the plugin prompts you to connect the {{mcp-service}}: select **Connect** and then **Connect Elastic**.
You can't skip this prompt. If you cancel it or close the sign-in tab, the plugin isn't installed.

If you installed with `codex plugin add`, the command installs the bundle without prompting. Sign in the first time you use a tool that needs the service, and approve the request when the agent asks. If you aren't prompted, or Codex reports an authentication error, start the sign-in yourself:

```sh
codex mcp login elastic
```

Sign in to {{ecloud}}. The consent page names your organization and the access the connection will have, based on your current roles. Review it, and then authorize the connection.

If you're unsure what those roles allow, refer to [User roles and privileges](/deploy-manage/users-roles/cloud-organization/user-roles.md).
:::::

:::::{step} Start a new chat
After installation, start a new chat so the agent picks up the plugin's skills and tools.

In Codex CLI, start a new session before using the plugin's skills or tools.
:::::

::::::

You can also open the [Elastic plugin page in ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b19b5adbb048191b4f3b550d0733507) directly and install it from there. You need to be signed in to ChatGPT.

For more about installing and managing plugins, refer to [Plugins](https://learn.chatgpt.com/docs/plugins) in the ChatGPT documentation.

## Check that the plugin works

Run this check in ChatGPT or Codex after you sign in.

1. In ChatGPT or Codex, start a new chat.
2. Ask a question that needs the service:

   ```text
   Use the Elastic MCP Service's list_projects tool to list the Serverless projects I can access. Include any warnings.
   ```

   Naming the tool matters: if you've configured the [Elastic CLI](cli://index.md), a general question can be answered through it instead, which tells you nothing about the connection.

3. If the agent asks for your approval before it runs a tool, approve the request.

The agent lists the projects you can access.

An empty list means the connection works and you don't have a project yet. You can ask the agent to create one. If the agent also reports a warning, check it first: the service might have failed to reach one project type while another responded.

## Review write and destructive actions

The {{mcp-service}} separates read, write, and destructive calls into different tools, so that a write or a destructive call can be confirmed before it runs.

Review what the agent is about to run before you approve a write or delete.
A tool call acts with your permissions, so it can change or remove data in any project you can write to.

## Manage or revoke the connection

Uninstalling the plugin removes its bundle, but doesn't disconnect the {{mcp-service}}. Disconnect it as well.

When you install the plugin from the plugin directory, your authorization belongs to the Elastic plugin itself. Disconnect it in **Settings** → **Plugins** → **Elastic**. Refer to [Connecting and managing app accounts in ChatGPT](https://help.openai.com/en/articles/20001494-connecting-and-managing-app-accounts-in-chatgpt) in the ChatGPT documentation.

If you signed in from Codex, it also stores credentials locally. Clear them with `codex mcp logout elastic`. This only removes the tokens on your machine. It doesn't revoke the authorization itself, so disconnect the plugin in **Settings** as well.

:::{important}
Run `codex mcp logout elastic` *before* you uninstall the plugin or remove a server you registered yourself.
The command looks the server up in your configuration, so it fails once the configuration that defines it is gone, leaving the stored tokens behind.
:::

If you registered the {{mcp-service}} yourself as a standalone server, rather than getting it from the plugin, check your Codex configuration for that entry and remove it as well. `codex mcp get elastic` reports the same endpoint either way, so it doesn't tell the two apart.

:::{note}
The {{mcp-service}} doesn't use a {{kib}} OAuth client, so its authorization doesn't appear on the [Application connections](/deploy-manage/app-connections/manage-app-connections.md) page in the {{ecloud}} Console. That page manages the per-project OAuth clients used by the [{{agent-builder}} MCP server](/explore-analyze/ai-features/agent-builder/mcp-server.md).
:::

## Next steps

- [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md): Learn what the service can do after you connect.
- [{{agent-builder}} MCP server](/explore-analyze/ai-features/agent-builder/mcp-server.md): Connect to a single project's [{{agent-builder}} tools](/explore-analyze/ai-features/agent-builder/tools.md), including tools you created, or to an {{ech}} deployment or a self-managed cluster.
- [Elastic plugins for AI agents](../agent-plugins.md): Compare this plugin with the ones for Claude and Cursor.
- [AI agent skills for Elastic](../agent-skills.md): Install individual skills without a plugin, or learn about the skills format.
- [Elastic CLI](cli://index.md): Install and configure the CLI that most skills use to work with your deployment or project.
- [elastic/agent-plugin on GitHub](https://github.com/elastic/agent-plugin): Source code, changelog, and contribution guide.
