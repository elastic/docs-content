---
navigation_title: "External MCP tool calls fail"
description: "Diagnose connection errors, timeouts, and missing privileges when Elastic Agent Builder calls tools on an external MCP server."
type: troubleshooting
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

# External MCP tool calls fail in {{agent-builder}}

When an [external MCP tool](../tools/mcp-tools.md) fails, {{agent-builder}} might show a generic error that hides the cause.

## Symptoms

- A tool call returns `an error occurred while running the action`.
- The **Tools** page shows the tool as unhealthy, even after you restore the connection.
- {{agent-builder}} displays **Unable to load page** when you open a chat or manage tools or agents.
- Tools from an MCP server that's down still appear available.
- A tool that was added to the MCP server doesn't appear when you add or import tools.

## Diagnosis

Test the [MCP connector](kibana://reference/connectors-kibana/mcp-action-type.md) to check the connection independently of the tool.

1. Use the [Get all connectors API]({{kib-apis}}operation/operation-get-actions-connectors) to find your MCP connector's `id`.
2. In [Console](/explore-analyze/query-filter/tools/console.md), replace `<connector_id>` with that ID and run the [connector test]({{kib-apis}}operation/operation-post-actions-connector-id-execute).

    ```console
    POST kbn://api/actions/connector/<connector_id>/_execute
    {
      "params": {
        "subAction": "test",
        "subActionParams": {}
      }
    }
    ```

3. Check `status` even if the request returns HTTP 200. If `status` is `error`, look for the cause in `service_message`.

## Resolution

| Error or symptom | What to do |
| --- | --- |
| `getaddrinfo ENOTFOUND` | Check the hostname in the connector URL and verify that {{kib}} can resolve it. |
| `connect ECONNREFUSED` | Check that {{kib}} can reach the server at the configured address and port. On {{ech}}, a private IP address can cause this error even when the server is running. |
| `fetch failed` without a cause | On {{stack}} 9.3.1, check both the hostname and the port. The connector test doesn't distinguish between these failures. |
| `StreamableHTTPClientTransport already started!` | On {{stack}} 9.3.2 through 9.5.6, this message can hide a refused connection. [Test the connector](#diagnosis) to check for `ECONNREFUSED`. On {{stack}} 9.5.7 and later, the error shows the underlying cause. |
| `Streamable HTTP error` with `Method Not Allowed` | Check that the URL points to an MCP endpoint that accepts HTTP POST requests. If the server only supports the older HTTP+SSE transport, switch to one that supports Streamable HTTP. |
| `MCP error -32001: Request timed out` | Reduce the work the tool performs per call so it finishes within the [60-second timeout](../tools/mcp-tools.md#request-timeout). On {{stack}} 9.6.0 and later, the same error appears when a result is larger than the maximum response size. Return smaller results or increase `xpack.actions.maxResponseContentLength`. |
| `Unauthorized to get actions` or `Unauthorized to execute a ".mcp" action` | Ask your administrator to grant **Actions and Connectors: Read** in the {{kib}} space where you use the tool. |
| **Unable to load page** | On {{stack}} 9.6.0, this happens when you can list neither {{kib}} connectors nor inference endpoints. Ask your administrator to grant [**Actions and Connectors: Read**](../permissions.md#kib-privileges) or the `monitor_inference` cluster privilege. Look for `Unauthorized to get actions` in the {{kib}} logs. |
| `Action type .mcp is disabled because your basic license does not support it` | On {{stack}}, the MCP connector requires an [Enterprise subscription](/deploy-manage/cloud-organization/billing/manage-subscription.md). |
| Tools from a server that's down still appear available | {{kib}} [caches the tool list](../tools/mcp-tools.md#monitoring-tool-health) for up to 15 minutes, so the **Tools** page and bulk import can list tools from a server that's down. [Test the connector](#diagnosis) to check the connection. |
| A new tool doesn't appear when you add or import tools | Wait up to 15 minutes for the [tool list cache](../tools/mcp-tools.md#monitoring-tool-health) to expire, then try again. |

If the tool still appears unhealthy after you fix the problem, [clear the execution failure](../tools/mcp-tools.md#clear-an-execution-failure).
