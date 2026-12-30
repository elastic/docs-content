---
navigation_title: "ES|QL tools"
description: "Create custom tools that execute parameterized ES|QL queries for precise data retrieval and analysis."
applies_to:
  stack: preview =9.2, ga 9.3+
  serverless: ga
products:
  - id: elasticsearch
  - id: kibana
  - id: observability
  - id: security
  - id: cloud-serverless
---

# {{esql}} tools in {{agent-builder}}

{{esql}} query tools enable you to create parameterized queries that execute directly against your {{es}} data. These custom tools provide precise control over data retrieval through templated [{{esql}}](elasticsearch://reference/query-languages/esql.md) statements.

## When to use {{esql}} tools

Use custom **{{esql}} tools** when:

* You need precise control over the query logic
* Your use case involves repeatable analytical patterns
* You want to expose specific, parameterized queries to agents
* Results should be in a predictable tabular format
* You have well-defined data retrieval requirements

While agents can generate {{esql}} queries dynamically using [index search tools](index-search-tools.md), custom {{esql}} tools ensure syntax correctness and enforce critical business rules that an LLM might occasionally miss. For strategies to avoid data retrieval issues, refer to [Context length exceeded](../troubleshooting/context-length-exceeded.md).

## Key characteristics

* Execute pre-defined {{esql}} queries with dynamic parameters
* Support typed parameters
* Return results in tabular format for structured data analysis
* Ideal for repeatable analytical queries with variable inputs

## Parameter types

{{esql}} tools support the following parameter types:

::::{applies-switch}

:::{applies-item} { stack: ga 9.4+, serverless: ga }
{{esql}} tools support the following parameter types:

* **Textual types**: `string`
* **Numeric types**: `integer`, `float`
* **Other types**: `boolean`, `date`, `array`
:::

:::{applies-item} { stack: ga 9.2-9.3 }
{{esql}} tools support the following parameter types:

* **String types**: `text`, `keyword`
* **Numeric types**: `long`, `integer`, `double`, `float`
* **Other types**: `boolean`, `date`, `object`, `nested`
:::

::::

## Parameter options

Parameters can be configured as:

* **Required**: The agent must provide a value when calling the tool
* **Optional**: The agent can omit the parameter when calling the tool. You can set [default values for optional parameters](#default-values-for-optional-parameters).

### Default values for optional parameters

Optional parameters can have default values that are automatically applied when the agent doesn't provide a value. This ensures valid query syntax and consistent behavior.

When an agent calls a tool without specifying optional parameters, it automatically uses the defaults.
When the agent provides a value, it overrides the default.

#### Set default values in UI
```{applies_to}
stack: ga 9.4
```

When creating {{esql}} tools in the Kibana UI, you must specify default values for all optional parameters. This requirement ensures that tools have sensible fallback behavior and prevents configuration errors that could cause queries to fail at runtime.


#### Set default values with API
```{applies_to}
stack: ga 9.3
```

When creating {{esql}} tools via the API, default values for optional parameters are not required. However, they are strongly recommended to prevent query syntax errors when agents don't provide values. Without defaults, optional parameters that agents don't specify will be `null`, which can cause queries to fail.

For details about the {{esql}} tools API, refer to the [API documentation]({{kib-apis}}operation/operation-post-agent-builder-tools).

## Query syntax

Use `?parameter_name` to pass a value to your query. Use `??parameter_name` to pass a field or function name. For example, `KEEP ??field` keeps only the `message` column when the agent supplies `message` for `field`. Refer to [Identifier parameters](elasticsearch://reference/query-languages/esql/esql-rest.md#esql-rest-identifier-params).

### Example

Here's an example {{esql}} tool that searches for books using full-text search. `?search_terms` is a named parameter that the agent will provide when executing the query. 

```esql
FROM books
| WHERE MATCH(title, ?search_terms)
| KEEP title, author, year
| LIMIT 10
```

You can ask the LLM to infer the parameters for the query or add them manually.

:::{image} ../images/create-esql-tool-query.png
:screenshot:
:alt: Creating an ES|QL tool with a parameterized query
:::

:::{note}
For API examples, refer to [Tools APIs](../kibana-api.md#tools-apis).
:::

:::{dropdown} Complex analytical query example
For high-stakes or complex analytical queries, pre-defining the {{esql}} logic guarantees correctness and enforces business rules.

**Tool ID**: `finance.calculate_quarterly_revenue`

**Description**: "Calculates confirmed revenue for a specific region broken down by quarter. Input requires a region code (e.g., 'US', 'EU')."

**Query**:
```esql
FROM finance-orders-*
| WHERE order_status == "completed" AND region == ?region <1>
| STATS total_revenue = SUM(amount) BY quarter
| LIMIT 5
```
1. The `?region` parameter gives agents flexibility while keeping the core calculation logic consistent and reliable
:::

## Frozen tier data [esql-tools-frozen-tier]

```{applies_to}
stack: ga 9.4.8+
```

By default, {{esql}} tools exclude data stored in the [frozen tier](/manage-data/lifecycle/data-tiers.md#frozen-tier). When some of the data that matches a query is in the frozen tier, the tool returns fewer rows than the same query run in Discover.

### Include frozen tier data [esql-tools-include-frozen]

```{applies_to}
stack: ga 9.4.9+
```

To include frozen tier data, in **Data tiers**, select **Include frozen tier data**. You can also set `include_frozen` to `true` in the tool `configuration` object in the [Tools API](../kibana-api.md#tools-apis).

This option defaults to `false`. Existing tools keep excluding frozen tier data until you change it. Searching frozen tier data is slow and can cause the tool to time out. For more information, refer to [Frozen tier data excluded by default](../limitations-known-issues.md#frozen-tier-data).

## Best practices

- **Include [`LIMIT`](elasticsearch://reference/query-languages/esql/commands/limit.md) clauses**: Prevent returning excessive results by setting reasonable limits
- **Use meaningful parameter names**: Choose names that clearly indicate what the parameter represents (for example, `start_date` instead of `date1`)
- **Define parameter types**: Ensure parameters have the correct type to avoid runtime errors
- **Provide clear descriptions**: Help agents understand when and how to use each parameter
- **Use [default values](#default-values-for-optional-parameters)** for optional parameters: Set sensible defaults for optional parameters to reduce complexity for agents and ensure consistent behavior when parameters are omitted {applies_to}`stack: ga 9.3+`

For guidance on choosing tool IDs and writing effective descriptions, refer to [Custom tools best practices](custom-tools.md#best-practices).

:::{tip}
If queries are slow or failing, you might be retrieving more data than the LLM can process. Refer to [Context length exceeded](../troubleshooting/context-length-exceeded.md) for tips on diagnosing and resolving these issues.
:::

## Limitations

{{esql}} tools are subject to the current limitations of the {{esql}} language itself. For more information, refer to [{{esql}} tool limitations](../limitations-known-issues.md#esql-limitations).

## {{esql}} documentation

To learn more about the language, refer to the [{{esql}} docs](elasticsearch://reference/query-languages/esql.md).