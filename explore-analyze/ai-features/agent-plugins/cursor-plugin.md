---
navigation_title: Elastic Cursor plugin
description: "Install the official Elastic plugin for Cursor to give Cursor agent skills and access to documentation through the Elastic Docs MCP server."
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
sub:
  plugin-host: "Cursor"
  skill-invocation-prefix: "/"
  skill-command-example: "/elasticsearch-esql"
---

# Elastic plugin for Cursor [elastic-cursor-plugin]

The [Elastic plugin for Cursor](https://cursor.com/marketplace/elastic) is an official, open-source [Cursor plugin](https://cursor.com/docs/plugins) that bundles agent skills and an Elastic Docs MCP server connection into a single installable unit.
It gives the Cursor agent specialized knowledge of the {{stack}} so it can perform Elastic tasks more accurately and efficiently.
You install the plugin in Cursor, not in {{es}}, {{kib}}, or your {{serverless-short}} project.

{applies_to}`serverless: preview` {applies_to}`stack: unavailable` The plugin also bundles a connection to the {{mcp-service}}, which reaches the {{serverless-short}} projects you can access after you sign in.

## Use cases

### Work with {{es}} and {{kib}} from Cursor

:::{include} _snippets/plugin-skills-use-case.md
:::

### Access Elastic documentation in Cursor

:::{include} _snippets/plugin-docs-mcp-use-case.md
:::

### Work with your {{serverless-short}} projects from Cursor

```{applies_to}
stack: unavailable
serverless: preview
```

The plugin also registers the [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md), which lets the Cursor agent work with {{ecloud}} and the {{serverless-short}} projects you can access.
The service doesn't support projects that use [private connectivity](/deploy-manage/security/private-connectivity.md).
Unlike the Elastic Docs MCP server, this connection reaches your data and your projects, so it requires sign-in.
For a {{serverless-short}} project, the agent can use this service instead of the [Elastic CLI](cli://index.md).

To use it, sign in from **Customize** in Cursor, or run `/mcp` in `cursor-agent` and select **Elastic** → **Login**.
Cursor opens a browser so you can sign in to Elastic and approve the connection.

After you authorize it, the agent acts with your {{ecloud}} roles, so review the access shown on the authorization page before you approve it.
It can create projects if your role allows it, update projects, and read, write, or delete data in the projects your roles allow.
It can't delete a project.
For what the service can do, refer to the [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md).
To confirm the connection works, ask the agent which projects you can access.

## Install the plugin

To install the plugin from Cursor:

1. Open **Customize** in the Cursor sidebar.
2. Find the **Elastic** plugin and select it.
3. Select **Add to Cursor**, then choose the project or user scope.

:::{image} ../images/cursor-elastic-plugin.png
:screenshot:
:alt: The Elastic plugin details page in Cursor, showing the plugin description, an Add to Cursor button, the elastic-docs MCP server, and the start of the plugin's skills list.
:width: 700px
:::

You can also open the [Elastic plugin page in the Cursor Marketplace](https://cursor.com/marketplace/elastic) and install it from there.

After installation, the plugin's skills and MCP servers appear in **Customize**, where you can manage them and sign in to any server that requires sign-in.
For more about installing and managing plugins, including distributing plugins to a team, refer to the [Cursor plugins documentation](https://cursor.com/docs/plugins).

## Next steps

- [AI agent skills for Elastic](../agent-skills.md): Install individual skills without a plugin, or learn about the skills format.
- [Elastic CLI](cli://index.md): Install and configure the CLI that most skills use to work with your deployment or project.
- [Elastic Docs MCP server](/get-started/machine-readable-docs.md#docs-mcp-server): Connect other agents or tools to the same documentation server that the plugin registers.
- {applies_to}`serverless: preview` {applies_to}`stack: unavailable` [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md): Learn what the agent can do with your {{serverless-short}} projects after you sign in.
- [elastic/cursor-plugins on GitHub](https://github.com/elastic/cursor-plugins): Source code and release history.
