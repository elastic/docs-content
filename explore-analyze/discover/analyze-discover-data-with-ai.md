---
navigation_title: Analyze data with AI
applies_to:
  serverless: preview
  stack: preview 9.5
products:
  - id: kibana
type: how-to
description: Ask an AI agent to analyze the full dataset behind your Discover ES|QL query, chart the main finding, and suggest drill-down queries. You can also ask the agent about a chart.
---

# Analyze your data with AI in Discover

If you want to know what is behind your {{esql}} results without writing the aggregation queries yourself, you can ask an AI agent. An agent is an AI assistant that answers questions about your data in a chat. In **Discover**, the agent runs aggregation queries on the full data behind your results, charts the main finding, and suggests follow-up queries. If your query already aggregates the data, for example with `STATS`, the agent works from the rows shown instead and runs at most one extra query. It does this with the [`discover-data-analysis` skill](../ai-features/agent-builder/builtin-skills-reference.md#agent-builder-discover-data-analysis-skill), a built-in set of instructions and tools for this task. [{{agent-builder}}](../ai-features/elastic-agent-builder.md) provides the agents and skills.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.7+` If your question is about a chart, in {{esql}} mode or classic mode, you can [send that chart to the agent](#ask-about-chart).

## Before you begin

- To have the agent [analyze your results](#start-an-analysis), make sure **Discover** is in {{esql}} mode. Classic mode doesn't support this analysis. To switch, refer to [Switch to Discover's {{esql}} mode](switch-esql-mode.md#switch-discover-query-mode).
- Make sure {{agent-builder}} is available for your deployment or project, and that your role has [access to it](../ai-features/agent-builder/permissions.md). On {{stack}}, it requires an Enterprise [subscription](https://www.elastic.co/pricing). On {{serverless-short}}, it requires the appropriate [project feature tier](/deploy-manage/deploy/elastic-cloud/project-settings.md#project-features-add-ons). The agent needs an AI model to answer with. {{ech}} and {{serverless-short}} include preconfigured models. On other deployments, configure a model first. Refer to [Get started with {{agent-builder}}](../ai-features/agent-builder/get-started.md).
- Run a query so results are loaded in the table.

## Start an analysis

1. Select the **AI Agent** button in the {{kib}} header, or press {kbd}`cmd+;` (Mac) or {kbd}`ctrl+;` (Windows and Linux), to open the agent chat.

   The agent automatically receives your current query, columns, sample rows, and time range as context.

2. Ask the agent to analyze your data. For example, enter `analyze this data`, or ask a more specific question such as `Which hosts have the most errors?`.
3. Review the agent's findings, the inline visualization, and the suggested drill-down queries. A drill-down query narrows the analysis to one group or value. Each query comes with a copy button. To run one in a new **Discover** tab, ask the agent to open it.

**Result:** The agent answers in the chat with its findings, a chart of the main result, and suggested queries.

After the first answer, keep asking. For example, ask whether two fields are related, how this week compares with last week, or what the values in one column look like.

## How the analysis adapts to your data [context-aware-deep-analysis]

When your data matches one of the [context-aware experiences](discover-get-started.md#context-aware-discover), the agent receives guidance for that type of data, so the analysis fits it:

- **Logs**: Groups by `log.level`, `service.name`, `host.name`, and `event.dataset`. It surfaces error and warning frequency and shifts in level distribution.
- **Metrics**: Uses the {{esql}} `TS` source command for time series data streams, runs `TS_INFO` first to discover metric names, types, and dimension fields, then aggregates with the right function for each metric type (`RATE` or `SUM` for counters, `AVG`, `MAX`, `MIN`, or `PERCENTILE` for gauges, `PERCENTILE` for histograms).
- **Application performance monitoring (APM) traces**: Focuses on latency percentiles of transaction and span durations, throughput by transaction or span name, and error rate by `event.outcome`.
- **OpenTelemetry (OTel) traces**: Focuses on latency percentiles of `duration`, throughput by service and span kind, and error rate by `status.code`.

If your query doesn't match any of those experiences, the agent infers the analysis strategy from the column names and types in the results instead.

## Ask about a chart [ask-about-chart]
```{applies_to}
serverless: ga
stack: ga 9.7+
```

If a spike or a drop in a chart raises a question, you can send that chart to the agent instead of describing it. The agent gets a copy of the chart, with the query and time range behind it.

1. In **Discover**, add the chart to the chat:

   - **Chart shown with your results, in {{esql}} mode or classic mode**: Next to the chart, select {icon}`add_to_chat` **Add to chat**.
   - **Other charts in {{esql}} mode**: Hover over a [metric](/solutions/observability/infra-and-hosts/discover-metrics.md), [change point](detect-change-points.md), or [trace overview](/solutions/observability/apm/discover-traces.md#traces-overview-charts) chart, then select **Add to chat** from the chart actions. On change point and trace overview charts, select it from the panel menu.

   The chart is attached to your next message. If the chat is closed, it opens. If you don't see **Add to chat**, check the [requirements for {{agent-builder}}](#before-you-begin).

2. To ask about several charts together, add the others in the same way.
3. In the chat, enter your question. For example, `When did the traffic start to increase?` or `Are these two metrics related?`.

**Result:** The agent answers in the chat, and you can keep asking from there.

You can also ask for a different version of the chart, for example one broken down by host. If the chart comes from classic mode, the agent asks you to confirm first, because the new version uses {{esql}}. The new version appears in the chat, and the chart in **Discover** stays the same. To keep the new version, [save it to a dashboard](../ai-features/agent-builder/agent-builder-dashboards-and-visualizations.md#how-single-visualizations-appear-in-chat).

## Next steps

- {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` To see the current documents without leaving the conversation, ask the agent to show them in an interactive **Discover** table. Refer to [Discover tables in chat](../ai-features/agent-builder/agent-builder-discover-tables.md).

## Related pages

- [AI assistance in the {{esql}} editor](/explore-analyze/query-filter/languages/esql-kibana.md#esql-kibana-ai-assistance)
- [How Discover works](discover-get-started.md)
