---
navigation_title: Elastic MCP Claude connector
description: "Connect Claude to the Elastic MCP Service so Claude can find your Elastic Cloud Serverless projects and work with them using your own permissions."
type: overview
# Lifecycle is unconfirmed. preview is a placeholder until product names preview, beta, or ga.
applies_to:
  stack: unavailable
  serverless: preview
products:
  - id: cloud-serverless
  - id: elasticsearch
  - id: kibana
  - id: observability
  - id: security
---

# Claude connector for the {{mcp-service}} [elastic-mcp-claude-connector]

The **Elastic MCP** connector connects Claude on the web and in the desktop app to the [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md).
After you add it and sign in, Claude can find the {{serverless-full}} projects you have access to and work with them through the service's [tools](/explore-analyze/ai-features/elastic-mcp-service.md#available-tools).

This connector is one way to reach the {{mcp-service}}.
To connect an IDE, a CLI, or another MCP host instead, refer to [](/explore-analyze/ai-features/connect-elastic-mcp-service.md).

:::{important}
The connection acts as you: it can reach every {{serverless-short}} project you have access to, and take the same actions you can.
You can't limit it to selected projects or to read-only actions.
Refer to [How it works](/explore-analyze/ai-features/elastic-mcp-service.md#how-it-works) for the service's access model and limitations.
:::

## Use cases [elastic-mcp-claude-connector-use-cases]

Because the connector exposes the {{mcp-service}}, you can ask Claude to work across {{ecloud}} rather than within a single project.
For example:

- List the {{serverless-short}} projects you can access, and summarize what's in them.
- Create a {{serverless-short}} project, then ingest data into it and query it.
- Find the {{es}}, {{kib}}, or {{ecloud}} API that does what you're asking for, and run it.
- Investigate data across several projects in one conversation, without configuring each one.

For the full picture of what the service can and can't do, refer to [](/explore-analyze/ai-features/elastic-mcp-service.md).

## Requirements [elastic-mcp-claude-connector-requirements]

- An {{ecloud}} account. If you don't have one yet, [sign up](/deploy-manage/deploy/elastic-cloud/create-an-organization.md).
- A Claude account on a plan that supports connectors. To check, refer to [Get started with connectors](https://claude.com/docs/connectors/getting-started) in the Claude documentation.
- To create a {{serverless-short}} project from Claude, the **Organization owner** role, or the **Admin** [predefined role](/deploy-manage/users-roles/cloud-organization/user-roles.md#general-assign-user-roles-table) assigned to all projects of the relevant type. Custom roles grant only `Viewer` {{ecloud}} privileges, so they can't create projects.

:::{note}
The {{mcp-service}} can't run tools against a project that has traffic filters attached, whether they're [IP filters](/deploy-manage/security/ip-filtering-cloud.md) or [private connectivity](/deploy-manage/security/private-connectivity.md).
`list_projects` marks these projects as restricted, and the `execute_` tools refuse them.

The service also doesn't cover {{ech}} deployments or self-managed clusters.
To connect Claude to one of those, use the [{{agent-builder}} MCP server](/explore-analyze/ai-features/agent-builder/mcp-server.md) with an [API key](/explore-analyze/ai-features/agent-builder/mcp-server-api-keys.md).
:::

On Claude Team and Enterprise plans, an organization Owner must enable the connector for the organization before members can connect to it.
Your organization might also restrict which connectors members can add.

## Add the connector [elastic-mcp-claude-connector-setup]

Unlike the [{{serverless-full}} connector for Claude](/explore-analyze/ai-features/claude-connector.md), this connector doesn't need an OAuth client, a client secret, or a project URL.
You add it, then sign in to {{ecloud}} in the browser.

::::::{stepper}

:::::{step} Find the connector in Claude
Open [Claude plugins](https://claude.ai/plugins/), search for **Elastic**, and then select **Elastic MCP**.

You can also reach it from Claude's settings: go to **Settings** → **Connectors**, and then search for **Elastic**.

:::{note}
Searching for **Elastic** also returns the [Elastic plugin for Claude](agent-plugins/claude-plugin.md), which is a different thing.
The plugin gives Claude agent skills and access to Elastic documentation, but doesn't connect it to your data.
Select the entry named **Elastic MCP**, which shows `mcp.elastic.co` as its source.
:::
:::::

:::::{step} Add it to Claude
Select **Add**.

On Claude Team and Enterprise plans, Owners add the connector for the organization.
Members then add it to their own account, and sign in with their own {{ecloud}} credentials.

:::{note}
Adding the connector for your organization doesn't connect your own account.
To use it yourself, connect your own account afterward, as members do.
:::
:::::

:::::{step} Sign in and authorize
Claude opens an {{ecloud}} sign-in page when you connect, or on first use if you haven't signed in yet.
Sign in, review the organization and the access that Claude is requesting, and then select **Authorize**.

The **Connect and authorize** page names your {{ecloud}} organization and the access the connection has, based on your current roles.
If you're unsure what those roles allow, refer to [User roles and privileges](/deploy-manage/users-roles/cloud-organization/user-roles.md).
:::::

::::::

## Check that the connector works [elastic-mcp-claude-connector-verify]

1. In Claude, start a new conversation, and make sure the **Elastic MCP** connector is turned on for that conversation.
2. Ask Claude a question that needs the service:

   ```text
   Which Elastic projects can I access?
   ```

3. If Claude asks for your approval before it runs a tool, approve the request.

Claude lists the projects you can access.
An empty list means the connection works and you don't have a project yet.
You can ask Claude to create one.

To learn more about turning connectors on and approving tool use, refer to [Get started with connectors](https://claude.com/docs/connectors/getting-started) in the Claude documentation.

## Approve destructive actions [elastic-mcp-claude-connector-approvals]

The {{mcp-service}} separates read, write, and destructive calls into different tools, so that a destructive call can be confirmed before it runs.
Claude groups these as read-only tools (`describe_tool`, `describe_type`, `discover_tool`, `execute_read`, and `list_projects`) and write/delete tools (`execute_destructive` and `execute_write`).

Review what Claude is about to run before you approve a write or delete.
A tool call acts with your permissions, so it can change or remove data in any project you can write to.

## Choose between the two MCP servers [elastic-mcp-claude-connector-compare]

Claude can reach your Elastic data through two different MCP servers. **Use the {{mcp-service}}, described on this page, unless you need something only the {{agent-builder}} MCP server provides.**

| | {{mcp-service}} (recommended) | [{{agent-builder}} MCP server](/explore-analyze/ai-features/agent-builder/mcp-server.md) |
| --- | --- | --- |
| Endpoint | One URL, {{mcp-service-mcp-url}} | One endpoint for each project or deployment |
| Scope | Every {{serverless-short}} project you can access, plus {{ecloud}} itself | One project and one {{kib}} space |
| Setup | Add the connector and sign in | [Create an OAuth client](/deploy-manage/app-connections/create-oauth-client.md) for each project and space |
| Tools | Built-in tools that reach the {{es}}, {{kib}}, and {{ecloud}} APIs | [{{agent-builder}} tools](/explore-analyze/ai-features/agent-builder/tools.md), including custom tools you create |
| Deployments | {{serverless-short}} projects only | {{serverless-short}}, {{ech}}, and self-managed |

Use the {{agent-builder}} MCP server instead when you want [{{agent-builder}} tools](/explore-analyze/ai-features/agent-builder/tools.md), including tools you created, or when you need to reach an {{ech}} deployment or a self-managed cluster.
How you connect Claude to it depends on the deployment:

- For an {{serverless-full}} project, use the [{{serverless-full}} connector for Claude](/explore-analyze/ai-features/claude-connector.md), which authenticates with an OAuth client.
- For an {{ech}} deployment or a self-managed cluster, connect to the MCP server with an [API key](/explore-analyze/ai-features/agent-builder/mcp-server-api-keys.md).

## Manage or revoke the connection [elastic-mcp-claude-connector-revoke]

To stop Claude from reaching your projects, disconnect or remove the connector in Claude, or revoke the authorization in {{ecloud}}.
On Claude Team and Enterprise plans, members can disconnect a connector that an Owner enabled for the organization, but can't remove it.

Revoking in {{ecloud}} ends the authorization you granted to Claude.
Other MCP hosts you connected to the service, such as Cursor or Visual Studio Code, authorize separately and aren't affected.

To learn more, refer to [](/deploy-manage/app-connections/manage-app-connections.md).

## Next steps [elastic-mcp-claude-connector-next-steps]

- Learn what the [{{mcp-service}}](/explore-analyze/ai-features/elastic-mcp-service.md) can do after you connect, including the full list of [available tools](/explore-analyze/ai-features/elastic-mcp-service.md#available-tools).
- If you don't have a project yet, ask Claude to create one, or [create an {{serverless-full}} project](/deploy-manage/deploy/elastic-cloud/create-serverless-project.md) in the console.
- [Connect another MCP host](/explore-analyze/ai-features/connect-elastic-mcp-service.md), such as an IDE or a CLI, to the same service.

## Related pages [elastic-mcp-claude-connector-related]

- [](/explore-analyze/ai-features/elastic-mcp-service.md)
- [](/explore-analyze/ai-features/connect-elastic-mcp-service.md)
- [](/explore-analyze/ai-features/claude-connector.md)
- [](agent-plugins/claude-plugin.md)
