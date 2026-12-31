---
navigation_title: "MCP tools"
description: "Connect to external MCP servers to enable agents to use remote tools and services."
applies_to:
  stack: preview 9.3+
  serverless:
    elasticsearch: preview
    observability: preview
    security: preview
products:
  - id: elasticsearch
  - id: kibana
  - id: observability
  - id: security
  - id: cloud-serverless
---

# Model Context Protocol (MCP) tools in {{agent-builder}}

Agent Builder MCP tools enable calling a remote [MCP server's](https://modelcontextprotocol.io/docs/learn/server-concepts) tools in your agent [chat](../chat.md). For example, you can import a documentation-lookup tool from an external service so your agent can fetch current library docs during a conversation. When your agent calls an MCP tool, it executes the associated tool on the MCP server and returns its result.

:::{note}
On this page, {{agent-builder}} acts as the MCP client: your agents connect to an external MCP server to use its tools. To instead let external MCP hosts use your {{agent-builder}} tools, refer to [](../mcp-server.md).
:::

## Prerequisites

To use external MCP tools, you first need to set up an [MCP connector](kibana://reference/connectors-kibana/mcp-action-type.md). This interface enables Agent Builder MCP tools to communicate with a remote MCP server.

## Adding MCP tools

Import the tools you need individually or in bulk, then [assign them to your agent](custom-tools.md#assign-tools-to-agents). Adding an MCP connector alone doesn't give an agent access to the server's tools.

### Add a single tool

After you set up an MCP connector, click **+ New tool** on the [Tools](/explore-analyze/ai-features/agent-builder/tools.md) page and select the **MCP** tool type. The following screenshot shows an example configuration:

:::{image} ../images/mcp-createnewtool-config-example.png
:screenshot:
:alt: Example configuration for a new MCP tool with the Context7 MCP server, including the Require user confirmation policy set to Never.
:width: 800px
:::

#### Configuration

Individual MCP tools have the following configuration settings:

**MCP Server**
:   The MCP connector to interface with.

**Tool**
:   The specific tool on MCP server to create an Agent Builder MCP tool for.
:   After you select a tool, the **Tool ID** and **Description** fields automatically populate with the tool name and description provided by the MCP server.

**Require user confirmation** {applies_to}`stack: preview 9.5+` {applies_to}`serverless: preview`
:   Controls whether the agent asks you to approve a call to this tool before it runs. Select **Never** (default) to run without a prompt, **Once** to prompt the first time the agent calls the tool in a conversation, or **Always** to prompt on every call. For details, refer to [Require confirmation before a tool runs](custom-tools.md#require-confirmation-before-a-tool-runs).

### Bulk import MCP tools

To import multiple tools at once, go to the [Tools](/explore-analyze/ai-features/agent-builder/tools.md) page and select **Bulk import MCP tools** from the **Manage MCP** dropdown. The following screenshot shows where to find this option:

:::{image} ../images/mcp-bulkimport-location.png
:screenshot:
:alt: How to bulk import MCP tools from an MCP server.
:width: 500px
:::

Configure the following fields:

**MCP Server**
:   The MCP connector to interface with.

**Tools to import**
:   The specific tools from the MCP server to import.

**Namespace**
:   A string to prepend to the tool name to aid in searching and organization. A namespace must start with a letter and contain only lowercase letters, numbers, and hyphens.

The following screenshot shows an example bulk import from the Context7 MCP server:

:::{image} ../images/mcp-bulkimport-config-example.png
:screenshot:
:alt: Example configuration for bulk importing MCP tools from the Context7 MCP server.
:width: 800px
:::

After you click **Import tools**, Agent Builder creates an MCP tool for each selection.

Each tool's ID is generated as `namespace.tool-name` (for example, `context7.resolve-library-id`), and descriptions are populated automatically from the MCP server.

{applies_to}`stack: preview 9.5+` {applies_to}`serverless: preview` Bulk import doesn't configure confirmation, so each imported tool starts with **Require user confirmation** set to **Never**. To require confirmation for an imported tool, edit it after import.

## How MCP tool calls work

When an agent calls an MCP tool:

1. Agent Builder retrieves the tool's input schema from the MCP connector.
2. Agent Builder calls the MCP server tool with the required parameters.
3. Agent Builder filters the result from the MCP server and passes the supported content to the LLM.
4. The LLM interprets the result for the user.

### How Agent Builder handles results

* Agent Builder passes text to the LLM. It drops images and audio without a warning. If a tool returns only an image, the result appears empty to the LLM.
* {applies_to}`stack: preview 9.4+` {applies_to}`serverless: preview` Agent Builder also passes resource links and embedded resources to the LLM.
* {applies_to}`stack: preview 9.5+` {applies_to}`serverless: preview` If a result exceeds the size limit for a tool call, Agent Builder sends the LLM a preview and the path to the saved result. The agent can use `read_file` to read more.

### Request timeout

The MCP client waits up to 60 seconds for a tool call to return. If the call takes longer, it fails with `MCP error -32001: Request timed out`. Increasing `xpack.actions.responseTimeout` doesn't extend this limit.

{applies_to}`stack: preview 9.6+` Tool calls also follow the [`xpack.actions.responseTimeout`](kibana://reference/configuration-reference/alerting-settings.md#xpack-actions-responsetimeout) and [`xpack.actions.maxResponseContentLength`](kibana://reference/configuration-reference/alerting-settings.md#xpack-actions-maxresponsecontentlength) settings. A call that takes longer than the response timeout, or returns more than the maximum response size (1 MB by default), fails with the same error after 60 seconds. If a tool returns large results, increase `xpack.actions.maxResponseContentLength`.

## Monitoring tool health

MCP tools have built-in health monitoring. Tools that are unhealthy display an icon next to their IDs on the [Tools](/explore-analyze/ai-features/agent-builder/tools.md) page.

If a tool call fails, [test the MCP connector and troubleshoot common errors](../troubleshooting/mcp-tool-calls-fail.md).

Each {{kib}} node caches the server's tool list and input schemas for up to 15 minutes. Until the cache expires:

* A tool that changed or disappeared from the server can still appear healthy and use its old schema.
* A tool that was added to the server doesn't appear when you add or import tools.
* If the MCP server goes down, its tools can still appear healthy, but calls to them fail.

If you change the connector's URL, headers, or authentication, {{kib}} looks up the list for the new configuration.

An MCP tool is marked "unhealthy" when:

* The MCP tool's associated MCP connector is unavailable. The tool shows this icon:

    :::{image} ../images/mcp-connector-unavailable.png
    :screenshot:
    :alt: Connector unavailable icon.
    :width: 100px
    :::

* The connector exists, but {{kib}} can't retrieve the tool list. For example, the MCP server might be down. The icon is the same as for an unavailable connector. Hover over it to check for **Can't retrieve tools from MCP server**.

* The MCP server no longer lists the tool under its original name. If the name changed, [update the existing tool](#repair-an-mcp-tool).

    :::{image} ../images/mcp-tool-not-found.png
    :screenshot:
    :alt: Tool not found icon.
    :width: 100px
    :::

* The MCP tool's execution failed. The tool shows this icon:

    :::{image} ../images/mcp-tool-execution-failed.png
    :screenshot:
    :alt: Tool execution failed icon.
    :width: 100px
    :::

### Clear an execution failure

Restoring the connection alone doesn't clear a recorded execution failure. After you fix the cause, run the tool successfully with valid parameters:

1. On the **Tools** page, open the tool's row menu and select **Test**. This option works even if **Test** is disabled in the tool editor.
2. Enter the parameters your tool expects and click **Submit**.

You can also use the [Run a tool API]({{kib-apis}}operation/operation-post-agent-builder-tools-execute). For example, in [Console](/explore-analyze/query-filter/tools/console.md), replace `docs.lookup` with your Agent Builder tool ID and supply the parameters your tool expects.

```console
POST kbn://api/agent_builder/tools/_execute
{
  "tool_id": "docs.lookup",
  "tool_params": {
    "query": "MCP tools"
  }
}
```

Check the `results` array for errors even if the request returns HTTP 200. After a successful run, allow a few seconds for the status to update, then refresh the **Tools** page.

### Repair an MCP tool [repair-an-mcp-tool]

If a tool's name changes on the MCP server or you replace its connector, use the [Update a tool API]({{kib-apis}}operation/operation-put-agent-builder-tools-toolid) to keep the existing tool ID and agent assignments. The tool editor shows the server and tool name as read-only.

{applies_to}`stack: preview 9.4+` {applies_to}`serverless: preview` If you confirm deletion of a tool that's in use, Agent Builder removes it from every agent that uses it. Importing the tool again doesn't restore those assignments.

For example, if the remote tool is now called `search_docs`, update `configuration.tool_name`. Replace `docs.lookup` in the request path with the existing Agent Builder tool ID.

```console
PUT kbn://api/agent_builder/tools/docs.lookup
{
  "configuration": {
    "tool_name": "search_docs"
  }
}
```

If you replaced the connector, set `configuration.connector_id` to the new connector's ID. You can update both fields in one request. The connector must list the new tool name before you can save the change. Because the tool list is cached, a renamed tool can take up to 15 minutes to appear. If the request fails with `Tool '<name>' not found` right after a rename, wait for the cache to expire and try again.

## Related pages

* [Tools](/explore-analyze/ai-features/agent-builder/tools.md)
* [ES|QL tools](/explore-analyze/ai-features/agent-builder/tools/esql-tools.md)
* [Index search tools](/explore-analyze/ai-features/agent-builder/tools/index-search-tools.md)
