---
navigation_title: "Kibana APIs"
description: "Use the Agent Builder Kibana REST APIs to programmatically manage agents, tools, skills, and conversation history."
applies_to:
  stack: preview =9.2, ga 9.3+
  serverless:
    elasticsearch: ga
    observability: ga
    security: ga
products:
  - id: elasticsearch
  - id: kibana
  - id: observability
  - id: security
  - id: cloud-serverless
---

# {{agent-builder}} Kibana APIs overview

This page provides a quick overview of the main {{kib}} API endpoints for {{agent-builder}}. For complete details including all available parameters, request/response schemas, and error handling, refer to the [{{kib}} API reference]({{kib-apis}}group/endpoint-agent-builder).

These APIs enable you to programmatically work with {{agent-builder}} abstractions such as agents, tools, and skills.

:::{tip}
New to the {{agent-builder}} APIs? Try our hands-on [API tutorial](agent-builder-api-tutorial.md) that walks you through creating custom tools and agents step-by-step.
:::

## Using the APIs

The examples in this documentation use Dev Tools [Console](/explore-analyze/query-filter/tools/console.md) syntax.
```console
GET kbn://api/agent_builder/tools
```

To use these APIs with tools like `curl`, replace the `kbn://` protocol with your {{kib}} URL.

:::{note}
Set the required environment variables before running curl commands:
```bash
export KIBANA_URL="your-kibana-url"
export API_KEY="your-api-key"
```
:::

```bash
curl -X GET "${KIBANA_URL}/api/agent_builder/tools" \
     -H "Authorization: ApiKey ${API_KEY}"
```
:::{tip}
Need an API key? Refer to [Create API keys for {{agent-builder}} APIs](api-keys.md) for complete read-only and management examples.
:::

### Working with spaces

To run APIs in non-default [spaces](/deploy-manage/manage-spaces.md), you must include the space identifier in the URL when making API calls with `curl` or other external tools. Insert `/s/<space-id>` before `/api/agent_builder` in your requests.

For example, to list tools in a space with the ID `my-space`:

```bash
curl -X GET "${KIBANA_URL}/s/my-space/api/agent_builder/tools" \
     -H "Authorization: ApiKey ${API_KEY}"
```

The default space does not require the `/s/default` prefix.

Dev Tools [Console](/explore-analyze/query-filter/tools/console.md) automatically uses your current space context and doesn't require the `/s/<space-id>` prefix.

### Use APIs with data from multiple projects [agent-builder-api-cps]
```{applies_to}
stack: unavailable
serverless: ga
```

  When you have projects [linked](/deploy-manage/cross-project-search-config/cps-config-link-and-manage.md) through [{{cps}}](/explore-analyze/cross-project-search.md), {{agent-builder}} APIs that search your data use the [default {{cps}} scope](/deploy-manage/cross-project-search-config/cps-config-access-and-scope.md#cps-default-search-scope) for the space in the request URL. Requests without `/s/<space-id>` use the default space.

To override that default, include a `project_routing` expression in the body of the [send chat message API]({{kib-apis}}operation/operation-post-agent-builder-converse) or the [send chat message (streaming) API]({{kib-apis}}operation/operation-post-agent-builder-converse-async). The [run a tool API]({{kib-apis}}operation/operation-post-agent-builder-tools-execute) uses the space default and does not accept this field. For routing expression syntax, refer to [](/explore-analyze/cross-project-search/cross-project-search-project-routing.md). For an example, refer to [Chat and conversations](#chat-and-conversations).

## Available APIs

The following sections provide quick examples for each API endpoint grouped by resource type.

### Tools APIs

Use these APIs to create, list, update, delete, and run tools. Before you create a tool, list the tools in your space and choose an unused `id`. Tools have no separate `name` field.

**Example:** List all tools

This example uses the [list tools API]({{kib-apis}}operation/operation-get-agent-builder-tools).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
GET kbn://api/agent_builder/tools
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X GET "${KIBANA_URL}/api/agent_builder/tools" \
     -H "Authorization: ApiKey ${API_KEY}"
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Create an {{esql}} tool

The [create a tool API]({{kib-apis}}operation/operation-post-agent-builder-tools) requires both `query` and `params` in the `configuration` of an {{esql}} tool. If the query has no parameters, use `"params": {}`.

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
POST kbn://api/agent_builder/tools
{
  "id": "example-esql-tool",
  "type": "esql",
  "description": "An ES|QL query tool for analyzing financial trades with time filtering",
  "tags": ["analytics", "finance", "updated"],
  "configuration": {
    "query": "FROM financial_trades | WHERE execution_timestamp >= ?startTime | STATS trade_count=COUNT(*), avg_price=AVG(execution_price) BY symbol | SORT trade_count DESC | LIMIT ?limit",
    "params": {
      "startTime": {
        "type": "date",
        "description": "Start time for the analysis in ISO format"
      },
      "limit": {
        "type": "integer",
        "description": "Maximum number of results to return"
      }
    }
  }
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/tools" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "id": "example-esql-tool",
       "type": "esql",
       "description": "Example ES|QL query tool for analyzing financial trades with time filtering",
       "tags": ["analytics", "finance"],
       "configuration": {
         "query": "FROM financial_trades | WHERE execution_timestamp >= ?startTime | STATS trade_count=COUNT(*), avg_price=AVG(execution_price) BY symbol | SORT trade_count DESC | LIMIT ?limit",
         "params": {
           "startTime": {
             "type": "date",
             "description": "Start time for the analysis in ISO format"
           },
           "limit": {
             "type": "integer",
             "description": "Maximum number of results to return"
           }
         }
       }
     }'
```
:::

::::

{applies_to}`stack: ga 9.4+` **Example:** Create a workflow tool

Replace `workflow-monthly-report` with the ID of a saved workflow in your space. When the agent calls this [workflow tool](tools/workflow-tools.md#configuration), the workflow runs in the background and the agent receives an execution ID.

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
POST kbn://api/agent_builder/tools
{
  "id": "finance.run_monthly_report",
  "type": "workflow",
  "description": "Run the monthly financial report in the background.",
  "configuration": {
    "workflow_id": "workflow-monthly-report",
    "wait_for_completion": false
  }
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/tools" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "id": "finance.run_monthly_report",
       "type": "workflow",
       "description": "Run the monthly financial report in the background.",
       "configuration": {
         "workflow_id": "workflow-monthly-report",
         "wait_for_completion": false
       }
     }'
```
:::

::::

**Example:** Create a tool with [default values](/explore-analyze/ai-features/agent-builder/tools/esql-tools.md#default-values-for-optional-parameters) for optional parameters {applies_to}`stack: ga 9.3`

This example creates an ES|QL tool with optional parameters that have default values, which are automatically used when the agent doesn't provide them.

::::{tab-set}
:group: api-examples-defaults

:::{tab-item} Console
:sync: console-defaults
```console
POST kbn://api/agent_builder/tools
{
  "id": "sales-analysis-tool",
  "type": "esql",
  "description": "Analyze sales data with optional time filtering and automatic defaults for unspecified parameters",
  "tags": ["analytics", "sales"],
  "configuration": {
    "query": "FROM sales | WHERE timestamp >= ?start_date AND region == ?region | STATS total_sales=SUM(amount) BY product | LIMIT ?limit",
    "params": {
      "start_date": {
        "type": "date",
        "description": "Start date for analysis. When not provided by the agent, defaults to '2024-01-01T00:00:00Z'",
        "optional": true,
        "defaultValue": "2024-01-01T00:00:00Z"
      },
      "region": {
        "type": "string",
        "description": "Sales region to filter by. If omitted, defaults to 'ALL' to include all regions",
        "optional": true,
        "defaultValue": "ALL"
      },
      "limit": {
        "type": "integer",
        "description": "Maximum results to return. When not specified, automatically limits to 50 results",
        "optional": true,
        "defaultValue": 50
      }
    }
  }
}
```
:::

:::{tab-item} curl
:sync: curl-defaults
```bash
curl -X POST "https://${KIBANA_URL}/api/agent_builder/tools" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "id": "sales-analysis-tool",
       "type": "esql",
       "description": "Analyze sales data with optional time filtering and automatic defaults for unspecified parameters",
       "tags": ["analytics", "sales"],
       "configuration": {
         "query": "FROM sales | WHERE timestamp >= ?start_date AND region == ?region | STATS total_sales=SUM(amount) BY product | LIMIT ?limit",
         "params": {
           "start_date": {
             "type": "date",
             "description": "Start date for analysis. When not provided by the agent, defaults to \"2024-01-01T00:00:00Z\"",
             "optional": true,
             "defaultValue": "2024-01-01T00:00:00Z"
           },
           "region": {
             "type": "string",
             "description": "Sales region to filter by. If omitted, defaults to \"ALL\" to include all regions",
             "optional": true,
             "defaultValue": "ALL"
           },
           "limit": {
             "type": "integer",
             "description": "Maximum results to return. When not specified, automatically limits to 50 results",
             "optional": true,
             "defaultValue": 50
           }
         }
       }
     }'
```
:::

::::

:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Get a tool by ID

This example uses the [get a tool by ID API]({{kib-apis}}operation/operation-get-agent-builder-tools-toolid).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
GET kbn://api/agent_builder/tools/{id}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X GET "${KIBANA_URL}/api/agent_builder/tools/{id}" \
     -H "Authorization: ApiKey ${API_KEY}"
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Delete a tool by ID

This example uses the [delete a tool by ID API]({{kib-apis}}operation/operation-delete-agent-builder-tools-toolid).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
DELETE kbn://api/agent_builder/tools/{id}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X DELETE "${KIBANA_URL}/api/agent_builder/tools/{id}" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true"
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Update a tool by ID

The [update a tool API]({{kib-apis}}operation/operation-put-agent-builder-tools-toolid) accepts partial updates. Specify the tool ID in the URL. You can't change the tool's `id` or `type`.

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
PUT kbn://api/agent_builder/tools/{toolId}
{
  "description": "Updated ES|QL query tool for analyzing financial trades with time filtering",
  "tags": ["analytics", "finance", "updated"],
  "configuration": {
    "query": "FROM financial_trades | WHERE execution_timestamp >= ?startTime | STATS trade_count=COUNT(*), avg_price=AVG(execution_price) BY symbol | SORT trade_count DESC | LIMIT ?limit",
    "params": {
      "startTime": {
        "type": "date",
        "description": "Start time for the analysis in ISO format"
      },
      "limit": {
        "type": "integer",
        "description": "Maximum number of results to return"
      }
    }
  }
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X PUT "${KIBANA_URL}/api/agent_builder/tools/{toolId}" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "description": "Updated ES|QL query tool for analyzing financial trades with time filtering",
       "tags": ["analytics", "finance", "updated"],
       "configuration": {
         "query": "FROM financial_trades | WHERE execution_timestamp >= ?startTime | STATS trade_count=COUNT(*), avg_price=AVG(execution_price) BY symbol | SORT trade_count DESC | LIMIT ?limit",
         "params": {
           "startTime": {
             "type": "date",
             "description": "Start time for the analysis in ISO format"
           },
           "limit": {
             "type": "integer",
             "description": "Maximum number of results to return"
           }
         }
       }
     }'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Run a tool

To [run a tool]({{kib-apis}}operation/operation-post-agent-builder-tools-execute), pass its ID in `tool_id` and its inputs in `tool_params`. To find the inputs, get the tool by ID and check its `schema`. The response to `_execute` contains a `results` array. Check each result's `type` and `data` for output or errors.

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
POST kbn://api/agent_builder/tools/_execute
{
  "tool_id": "platform.core.search",
  "tool_params": {
    "query": "can you find john doe's email from the employee index?"
  }
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/tools/_execute" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "tool_id": "platform.core.search",
       "tool_params": {
         "query": "can you find john doe'\''s email from the employee index?"}
       }'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

### Skills APIs

Use these APIs to create, list, update, and delete skills.

**Example:** List all skills

This example uses the [list skills API]({{kib-apis}}operation/operation-get-agent-builder-skills).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
GET kbn://api/agent_builder/skills
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X GET "${KIBANA_URL}/api/agent_builder/skills" \
     -H "Authorization: ApiKey ${API_KEY}"
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Create a skill

This example uses the [create a skill API]({{kib-apis}}operation/operation-post-agent-builder-skills).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
POST kbn://api/agent_builder/skills
{
  "id": "my-log-triage-skill",
  "name": "Log Triage",
  "description": "Guides triage of application log errors: classify by severity, identify the affected service and host, and suggest remediation steps. Use when a user asks to investigate or summarize log errors.",
  "content": "## When to Use This Skill\n\nUse this skill when:\n- A user asks to investigate or summarize log errors\n- A user wants to understand the cause of application failures\n\n## Log Triage Process\n\n### 1. Identify the affected service\n- Query recent error logs using `platform.core.execute_esql`\n- Extract `service.name`, `host.name`, and `log.level` fields\n\n### 2. Classify by severity\n- Group errors by type and frequency\n- Note any spike in error rate\n\n### 3. Suggest remediation\n- Summarize the most common errors\n- Suggest next steps based on error patterns",
  "tool_ids": [
    "platform.core.execute_esql",
    "platform.core.generate_esql",
    "platform.core.list_indices"
  ]
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/skills" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "id": "my-log-triage-skill",
       "name": "Log Triage",
       "description": "Guides triage of application log errors: classify by severity, identify the affected service and host, and suggest remediation steps. Use when a user asks to investigate or summarize log errors.",
       "content": "## When to Use This Skill\n\n...",
       "tool_ids": [
         "platform.core.execute_esql",
         "platform.core.generate_esql",
         "platform.core.list_indices"
       ]
     }'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Create a skill with referenced content

This example uses the [create a skill API]({{kib-apis}}operation/operation-post-agent-builder-skills) with `referenced_content` to attach supporting files the agent can read selectively.

::::{tab-set}
:group: api-examples-skill-refs

:::{tab-item} Console
:sync: console-skill-refs
```console
POST kbn://api/agent_builder/skills
{
  "id": "my-log-triage-skill",
  "name": "Log Triage",
  "description": "Guides triage of application log errors. Use when a user asks to investigate or summarize log errors.",
  "content": "## Log Triage Process\n\nFor example ES|QL queries, see `./queries`.",
  "tool_ids": ["platform.core.execute_esql"],
  "referenced_content": [
    {
      "name": "queries",
      "relativePath": "./queries",
      "content": "# Example Queries\n\n## Recent errors by service\n```esql\nFROM logs-* | WHERE log.level == \"error\" | STATS count = COUNT(*) BY service.name | SORT count DESC | LIMIT 10\n```"
    }
  ]
}
```
:::

:::{tab-item} curl
:sync: curl-skill-refs
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/skills" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "id": "my-log-triage-skill",
       "name": "Log Triage",
       "description": "Guides triage of application log errors. Use when a user asks to investigate or summarize log errors.",
       "content": "## Log Triage Process\n\nFor example ES|QL queries, see `./queries`.",
       "tool_ids": ["platform.core.execute_esql"],
       "referenced_content": [
         {
           "name": "queries",
           "relativePath": "./queries",
           "content": "# Example Queries\n\n## Recent errors by service\n```esql\nFROM logs-* | WHERE log.level == \"error\" | STATS count = COUNT(*) BY service.name | SORT count DESC | LIMIT 10\n```"
         }
       ]
     }'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Get a skill by ID

This example uses the [get a skill by ID API]({{kib-apis}}operation/operation-get-agent-builder-skills-skillid).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
GET kbn://api/agent_builder/skills/{skillId}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X GET "${KIBANA_URL}/api/agent_builder/skills/{skillId}" \
     -H "Authorization: ApiKey ${API_KEY}"
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Update a skill

This example uses the [update a skill API]({{kib-apis}}operation/operation-put-agent-builder-skills-skillid).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
PUT kbn://api/agent_builder/skills/{skillId}
{
  "description": "Updated description with more specific trigger conditions.",
  "content": "## When to Use This Skill\n\n(updated instructions)",
  "tool_ids": [
    "platform.core.execute_esql",
    "platform.core.generate_esql"
  ]
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X PUT "${KIBANA_URL}/api/agent_builder/skills/{skillId}" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "description": "Updated description with more specific trigger conditions.",
       "content": "## When to Use This Skill\n\n(updated instructions)",
       "tool_ids": [
         "platform.core.execute_esql",
         "platform.core.generate_esql"
       ]
     }'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Delete a skill

This example uses the [delete a skill API]({{kib-apis}}operation/operation-delete-agent-builder-skills-skillid).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
DELETE kbn://api/agent_builder/skills/{skillId}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X DELETE "${KIBANA_URL}/api/agent_builder/skills/{skillId}" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true"
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

### Agents APIs

Use these APIs to create, list, update, and delete agents, and to track token consumption.

**Example:** List agents

This example uses the [list agents API]({{kib-apis}}operation/operation-get-agent-builder-agents).

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` The response doesn't include [hidden agents](agent-builder-agents.md#hidden-agents) by default. To include them, add `?include_hidden=true` to the request.

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
GET kbn://api/agent_builder/agents
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X GET "${KIBANA_URL}/api/agent_builder/agents" \
     -H "Authorization: ApiKey ${API_KEY}"
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Create an agent

Before you [create an agent]({{kib-apis}}operation/operation-post-agent-builder-agents), list the agents to choose an unused `id`. To assign tools, use IDs from the [list tools API](#tools-apis) in `configuration.tools[].tool_ids`.

::::{applies-switch}

:::{applies-item} { stack: ga 9.5+, serverless: ga }
`access_control` is an object that takes a level in its `access_mode` property, as in `"access_control": { "access_mode": "shared" }`.
:::

:::{applies-item} { stack: ga =9.4 }
`visibility` takes the level directly, as in `"visibility": "shared"`.
:::

::::

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` If you omit `access_control`, the agent is private: only you and administrators can view and edit it.

{applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` You can't grant individual users access when you create an agent. On create, `access_control` accepts only `access_mode`, and including `entries` returns a validation error. To grant access, call `PUT /api/agent_builder/agents/{id}/access_control` after the agent exists.

{applies_to}`stack: preview 9.6+` {applies_to}`serverless: preview` To assign [connectors](connectors.md) to the agent, list their IDs in `configuration.connector_ids`. If you omit `connector_ids`, the agent can't run any connectors.

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
POST kbn://api/agent_builder/agents
{
  "id": "new-agent-id",
  "name": "Search Index Helper",
  "description": "Hi! I can help you search the data within the indices starting with \"content-\" prefix.",
  "labels": ["custom-indices", "department-search"],
  "avatar_color": "#BFDBFF",
  "avatar_symbol": "SI",
  "access_control": { "access_mode": "shared" },
  "configuration": {
    "instructions": "You are a custom agent that wants to help searching data using all indices starting with prefix \"content-\".",
    "tools": [
      {
        "tool_ids": [
          "platform.core.search",
          "platform.core.list_indices",
          "platform.core.get_index_mapping",
          "platform.core.get_document_by_id"
        ]
      }
    ]
  }
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/agents" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "id": "new-agent-id",
       "name": "Search Index Helper",
       "description": "Hi! I can help you search the data within the indices starting with \"content-\" prefix.",
       "labels": ["custom-indices", "department-search"],
       "avatar_color": "#BFDBFF",
       "avatar_symbol": "SI",
       "access_control": { "access_mode": "shared" },
       "configuration": {
         "instructions": "You are a custom agent that wants to help searching data using all indices starting with prefix \"content-\".",
         "tools": [
           {
             "tool_ids": [
               "platform.core.search",
               "platform.core.list_indices",
               "platform.core.get_index_mapping",
               "platform.core.get_document_by_id"
             ]
           }
         ]
       }
     }'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Get an agent by ID

This example uses the [get an agent by ID API]({{kib-apis}}operation/operation-get-agent-builder-agents-id).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
GET kbn://api/agent_builder/agents/{id}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X GET "${KIBANA_URL}/api/agent_builder/agents/{id}" \
     -H "Authorization: ApiKey ${API_KEY}"
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Update an agent by ID

This example uses the [update an agent API]({{kib-apis}}operation/operation-put-agent-builder-agents-id).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
PUT kbn://api/agent_builder/agents/{id}
{
  "name": "Search Index Helper",
  "description": "Updated description - Search for anything in \"content-*\" indices!",
  "labels": ["custom-indices", "department-search", "elastic-employees"],
  "avatar_color": "#BFDBFF",
  "avatar_symbol": "SI",
  "configuration": {
    "instructions": "You are a custom agent that wants to help searching data using all indices starting with prefix \"content-\".",
    "tools": [{
      "tool_ids": [
        "platform.core.search",
        "platform.core.list_indices",
        "platform.core.get_index_mapping",
        "platform.core.get_document_by_id"
      ]
    }]
  }
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X PUT "${KIBANA_URL}/api/agent_builder/agents/{id}" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Search Index Helper",
       "description": "Updated description - Search for anything in \"content-*\" indices!",
       "labels": ["custom-indices", "department-search", "elastic-employees"],
       "avatar_color": "#BFDBFF",
       "avatar_symbol": "SI",
       "configuration": {
         "instructions": "You are a custom agent that wants to help searching data using all indices starting with prefix \"content-\".",
         "tools": [{
           "tool_ids": [
             "platform.core.search",
             "platform.core.list_indices",
             "platform.core.get_index_mapping",
             "platform.core.get_document_by_id"
           ]
         }]
       }
     }'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Delete an agent by ID

This example uses the [delete an agent by ID API]({{kib-apis}}operation/operation-delete-agent-builder-agents-id).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
DELETE kbn://api/agent_builder/agents/{id}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X DELETE "${KIBANA_URL}/api/agent_builder/agents/{id}" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true"
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

### Token consumption

```{applies_to}
stack: preview =9.4
```

Use this API to retrieve per-conversation token usage data for a given agent. This endpoint requires the `manageAgents` privilege and provides cross-user visibility into token consumption across all conversations for the specified agent.

The response includes input and output token counts, round counts, LLM call counts, and warnings for conversations with high token usage. No message content or tool results are exposed.

:::{note}
This API provides visibility into token usage but does not support setting token limits or quotas.
:::

To understand how token usage is calculated and how to view per-response totals in the UI, refer to [Monitor token usage](monitor-usage.md).

**Example:** Get token consumption for an agent

This example uses the [get agent consumption data API](https://www.elastic.co/docs/api/doc/kibana/operation/operation-post-agent-builder-agents-agent-id-consumption) with default pagination.

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
POST kbn://api/agent_builder/agents/elastic-ai-agent/consumption
{
  "size": 25,
  "sort_field": "updated_at",
  "sort_order": "desc"
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/agents/elastic-ai-agent/consumption" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "size": 25,
       "sort_field": "updated_at",
       "sort_order": "desc"
     }'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Filter consumption data by username and warnings

This example filters results to specific users and conversations that have high-token warnings, sorted by total token count.

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
POST kbn://api/agent_builder/agents/elastic-ai-agent/consumption
{
  "size": 10,
  "sort_field": "total_tokens",
  "sort_order": "desc",
  "usernames": ["elastic", "admin"],
  "has_warnings": true
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/agents/elastic-ai-agent/consumption" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "size": 10,
       "sort_field": "total_tokens",
       "sort_order": "desc",
       "usernames": ["elastic", "admin"],
       "has_warnings": true
     }'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Paginate through consumption results

To paginate, pass the `search_after` value from the previous response.

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
POST kbn://api/agent_builder/agents/elastic-ai-agent/consumption
{
  "size": 10,
  "sort_field": "updated_at",
  "sort_order": "desc",
  "search_after": [1709391000000, "2025-03-02T14:30:00Z"]
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/agents/elastic-ai-agent/consumption" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "size": 10,
       "sort_field": "updated_at",
       "sort_order": "desc",
       "search_after": [1709391000000, "2025-03-02T14:30:00Z"]
     }'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

### Chat and conversations

Use these APIs to send messages to agents and manage conversation history.

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` The `input` parameter of the [send chat message API]({{kib-apis}}operation/operation-post-agent-builder-converse) and the [send chat message (streaming) API]({{kib-apis}}operation/operation-post-agent-builder-converse-async) accepts up to 100,000 characters. A request with a longer `input` returns a `400` error.

**Example:** Chat with an agent

This example uses the [send chat message API]({{kib-apis}}operation/operation-post-agent-builder-converse).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
POST kbn://api/agent_builder/converse
{
  "input": "What is Elasticsearch?",
  "agent_id": "elastic-ai-agent"
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/converse" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "input": "What is Elasticsearch?",
       "agent_id": "elastic-ai-agent"}'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Chat as a service account $$$chat-as-a-service-account$$$ {applies_to}`stack: ga 9.6+` {applies_to}`serverless: unavailable`

This example calls the [send chat message API]({{kib-apis}}operation/operation-post-agent-builder-converse) as a user-managed service account. The account needs the privileges described in [Service accounts](permissions.md#service-accounts).

Send this request with `curl` or another HTTP client. Dev Tools Console runs as the signed-in user, not as the service account, so this example has no Console version.

Before you send the request, set `SERVICE_ACCOUNT_TOKEN` to the account's service token. The request sends the token in a `Bearer` authorization header, which {{kib}} accepts by default. If you changed the accepted schemes, refer to [HTTP authentication](/deploy-manage/users-roles/cluster-or-deployment-auth/kibana-authentication.md#http-authentication).

% After elastic/docs-content#8921 merges, replace the Bearer sentences with a link to authenticate-kibana-api-with-service-account.md.

This example creates a public conversation. To create a private conversation that only the account can access, omit `access_control`.

```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/converse" \
     -H "Authorization: Bearer ${SERVICE_ACCOUNT_TOKEN}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "input": "What is Elasticsearch?",
       "agent_id": "elastic-ai-agent",
       "access_control": { "access_mode": "public" }
     }'
```

:::{include} _snippets/spaces-api-note.md
:::

The response's `author` object identifies the service account as the author of the message:

```json
{
  "author": {
    "id": "service_account:kibana/automation",
    "type": "service_account",
    "username": "kibana/automation"
  }
}
```

When you [get the conversation]({{kib-apis}}operation/operation-get-agent-builder-conversations-conversation-id), its `user` object, which identifies the owner, has the same values.

**Example:** Chat with an agent and stream events

This example uses the [send chat message (streaming) API]({{kib-apis}}operation/operation-post-agent-builder-converse-async).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
POST kbn://api/agent_builder/converse/async
{
  "input": "Hello again let's have an async chat",
  "agent_id": "elastic-ai-agent",
  "conversation_id": "<CONVERSATION_ID>"
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/converse/async" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "input": "Hello again let us have an async chat",
       "agent_id": "elastic-ai-agent",
       "conversation_id": "<CONVERSATION_ID>"
     }'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Route a request to a specific model {applies_to}`stack: ga 9.4+`

By default, a request uses the default model for {{agent-builder}}, as set on the **Feature settings** page. To override the model for a single request, pass either `connector_id` or `inference_id` in the request body:

* `inference_id` takes an [{{infer}} endpoint](models.md#add-an-inference-endpoint) ID. Use this parameter for new integrations.
* `connector_id` takes a [connector](models.md#configure-a-connector) ID. Generative AI connectors are deprecated.

Both parameters route the request to the same underlying model and are mutually exclusive. If you send both, the request fails with a `400` error.

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
POST kbn://api/agent_builder/converse
{
  "input": "What is Elasticsearch?",
  "agent_id": "elastic-ai-agent",
  "inference_id": "my-inference-endpoint-id"
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/converse" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "input": "What is Elasticsearch?",
       "agent_id": "elastic-ai-agent",
       "inference_id": "my-inference-endpoint-id"}'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Scope a chat across projects {applies_to}`serverless: ga`

By default, the [{{cps}}](/explore-analyze/cross-project-search.md) scope is the [default scope](/deploy-manage/cross-project-search-config/cps-config-access-and-scope.md#cps-default-search-scope) for the space in the request URL. Requests without `/s/<space-id>` use the {{cps-init}} scope from the default space.

Include a `project_routing` expression in the body to override the space's {{cps-init}} scope. The `_alias:my_search_project` expression in this example searches only the project with that alias. For routing expression syntax, refer to [](/explore-analyze/cross-project-search/cross-project-search-project-routing.md).

This example uses the [send chat message API]({{kib-apis}}operation/operation-post-agent-builder-converse).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
POST kbn://api/agent_builder/converse
{
  "input": "Show recent errors",
  "agent_id": "elastic-ai-agent",
  "project_routing": "_alias:my_search_project"
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/converse" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "input": "Show recent errors",
       "agent_id": "elastic-ai-agent",
       "project_routing": "_alias:my_search_project"
     }'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Create a conversation {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga`

This example uses the [create a conversation API]({{kib-apis}}operation/operation-post-agent-builder-conversations).

Every field is optional. If you omit `agent_id`, the conversation uses the default Elastic AI Agent. If you omit `title`, the conversation is named `New conversation`. If you omit `access_control`, the conversation is private to you.

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
POST kbn://api/agent_builder/conversations
{
  "agent_id": "elastic-ai-agent"
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/conversations" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{"agent_id": "elastic-ai-agent"}'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

The response includes the conversation's `access_control` and your `permissions` on it:

```json
{
  "id": "8e5fd2c3-04d7-4b1a-b295-5d486afd8584",
  "agent_id": "elastic-ai-agent",
  "title": "New conversation",
  "access_control": {
    "access_mode": "private",
    "entries": []
  },
  "permissions": {
    "rename": true,
    "delete": true,
    "update_access_control": true
  }
}
```

To share the conversation at creation time, include an `access_control` object with the same shape
as the [update conversation access control](#update-conversation-access-control) example.

**Example:** Add events to a conversation $$$add-conversation-events$$$ {applies_to}`stack: preview 9.6+` {applies_to}`serverless: preview`

This example uses the [add events to a conversation API]({{kib-apis}}operation/operation-post-agent-builder-conversations-conversation-id-add-events).

Use this API to add information to a conversation without the agent responding. For example, an integration can post incident updates as they happen. The agent reads notes the next time it runs on the conversation, so a later request can ask it to summarize them.

{{kib}} features can define their own event types, and each type defines the shape of its `data` payload. Some event types are only shown in the conversation and aren't sent to the agent. {{agent-builder}} provides the `text_note` event type, which takes a required `text` field (up to 1,000 characters) and an optional `title` field (up to 256 characters). Other fields in `data` are discarded. Notes appear in the conversation in Agent Chat.

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
POST kbn://api/agent_builder/conversations/{conversation_id}/_add_events
{
  "events": [
    {
      "type": "text_note",
      "data": {
        "title": "Status update",
        "text": "Checkout service latency is back to normal."
      }
    }
  ]
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X POST "${KIBANA_URL}/api/agent_builder/conversations/{conversation_id}/_add_events" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "events": [
         {
           "type": "text_note",
           "data": {
             "title": "Status update",
             "text": "Checkout service latency is back to normal."
           }
         }
       ]
     }'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

The response returns each added event with the ID, author, and timestamp that {{kib}} assigned to it:

```json
{
  "events": [
    {
      "type": "text_note",
      "data": {
        "title": "Status update",
        "text": "Checkout service latency is back to normal."
      },
      "id": "cb684ca4-c5f6-4cd3-bbbc-7411ce893a5c",
      "actor": {
        "type": "user",
        "id": "u_mGBROF_q5bmFCATbLXAcCwKa0k8JvONAwSruelyKA5E_0",
        "username": "elastic"
      },
      "created_at": "2026-10-13T12:55:51.379Z"
    }
  ]
}
```

Keep the following in mind:

- If any event in the request is invalid, the whole request fails with a `400` error and no events are added.
- Each request can add between 1 and 10 events.
- Events are append-only. You can't update or remove an event after you add it.
- You must own the conversation or be a member of it, or the conversation must be public. You must also be able to use the conversation's agent. Otherwise, the request returns a `404` error.

To add events from a workflow, use the [`ai.conversation.add_event`](/explore-analyze/workflows/steps/ai-steps.md#ai-conversation-add-event) step.

**Example:** List conversations

This example uses the [list conversations API]({{kib-apis}}operation/operation-get-agent-builder-conversations).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
GET kbn://api/agent_builder/conversations
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X GET "${KIBANA_URL}/api/agent_builder/conversations" \
     -H "Authorization: ApiKey ${API_KEY}"
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Get conversation by ID

This example uses the [get conversation by ID API]({{kib-apis}}operation/operation-get-agent-builder-conversations-conversation-id).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
GET kbn://api/agent_builder/conversations/{conversation_id}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X GET "${KIBANA_URL}/api/agent_builder/conversations/{conversation_id}" \
     -H "Authorization: ApiKey ${API_KEY}"
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Delete conversation by ID

This example uses the [delete conversation by ID API]({{kib-apis}}operation/operation-delete-agent-builder-conversations-conversation-id).

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
DELETE kbn://api/agent_builder/conversations/{conversation_id}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X DELETE "${KIBANA_URL}/api/agent_builder/conversations/{conversation_id}" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true"
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

**Example:** Update conversation access control $$$update-conversation-access-control$$$ {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga`

This example uses the [update conversation access control API]({{kib-apis}}operation/operation-put-agent-builder-conversations-conversation-id-access-control).

Share a conversation with specific users, or make it readable by anyone who can access its agent. Only the conversation owner can call this endpoint. To learn what members can do, refer to [Conversation access control](permissions.md#conversation-access-control).

Each request replaces the entire access control. To stop sharing, send `private` with an empty `entries` list.

The `id` of each entry is a {{kib}} user profile ID, not a username.

{applies_to}`serverless: unavailable` To add a [service account](permissions.md#service-accounts) as a member, use `service_account:` followed by the account's principal as the `id`, such as `service_account:kibana/automation`. Keep `type` set to `user`.

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
PUT kbn://api/agent_builder/conversations/{conversation_id}/access_control
{
  "access_mode": "private",
  "entries": [
    {
      "type": "user",
      "id": "<USER_PROFILE_UID>",
      "role": "member"
    }
  ]
}
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X PUT "${KIBANA_URL}/api/agent_builder/conversations/{conversation_id}/access_control" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -H "kbn-xsrf: true" \
     -H "Content-Type: application/json" \
     -d '{
       "access_mode": "private",
       "entries": [
         {"type": "user", "id": "<USER_PROFILE_UID>", "role": "member"}
       ]
     }'
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::

To make a conversation readable by anyone who can access its agent, set `access_mode` to `public` and send an empty `entries` list:

```console
PUT kbn://api/agent_builder/conversations/{conversation_id}/access_control
{
  "access_mode": "public",
  "entries": []
}
```

Keep these constraints in mind:

- `entries` is required. Send an empty list when `access_mode` is `public`, or to unshare.
- `entries` must be empty when `access_mode` is `public`.
- A conversation can have at most 100 members.
- Each user can appear only once. Repeated IDs are rejected.
- `member` is the only supported role, and `user` is the only supported entry type.
- An entry that names the owner is accepted but not stored.
- Entry IDs are not validated. An ID that does not match a real user profile is stored and simply never grants access to anyone. {applies_to}`serverless: unavailable` An ID that does not match a service account is also stored, and it grants access if a matching service account is created later.
- If you do not own the conversation, the request fails with a `404` error rather than a permissions error.

### Get A2A agent card configuration

Use this API to retrieve the A2A agent card configuration for a specific agent.

:::{important}
You shouldn't use the REST APIs to interact with the A2A endpoint, apart from getting the A2A agent card configuration.
To learn more about using the A2A protocol, refer to [](a2a-server.md).
:::

**Example:** Get A2A agent card configuration

::::{tab-set}
:group: api-examples

:::{tab-item} Console
:sync: console
```console
GET kbn://api/agent_builder/a2a/{agentId}.json
```
:::

:::{tab-item} curl
:sync: curl
```bash
curl -X GET "${KIBANA_URL}/api/agent_builder/a2a/{agentId}.json" \
     -H "Authorization: ApiKey ${API_KEY}"
```
:::{include} _snippets/spaces-api-note.md
:::
:::

::::


## API reference

For the full API documentation, refer to the [{{kib}} API reference]({{kib-apis}}group/endpoint-agent-builder).

## Tutorial

Try the hands-on [API tutorial](agent-builder-api-tutorial.md) to get a feel for the flow of working with Agent Builder programmatically.
