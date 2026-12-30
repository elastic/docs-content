---
navigation_title: "Dashboards and visualizations"
description: "Create, edit, and save Kibana dashboards and visualizations through natural language chat with Agent Builder agents."
applies_to:
  stack: preview =9.4, ga 9.5+
  serverless: ga
products:
  - id: elasticsearch
  - id: kibana
  - id: observability
  - id: security
  - id: cloud-serverless
---

# Dashboards and visualizations in {{agent-builder}} chat

Agents can create and manage [dashboards](/explore-analyze/dashboards.md) and [visualizations](/explore-analyze/visualize.md) directly in the conversation. Send a message like "create a dashboard to monitor host CPU and memory usage" and the agent builds a dashboard with {{esql}}-powered visualization panels.

This functionality is powered by the built-in [`dashboards`](builtin-skills-reference.md#agent-builder-dashboards-skill) (`dashboard-management` in 9.4 and 9.5) and [`visualization-creation`](builtin-skills-reference.md#agent-builder-visualization-creation-skill) skills, which access core or inline tools to create and edit dashboards and visualizations.

:::{tip}
For best results with {{esql}}-heavy dashboard generation, use a recent, higher-tier model such as Claude Opus or GPT-Sol.
:::

## When to use agent-generated dashboards

Building dashboards manually requires knowing which indices to query, how to write the right visualizations, and how to arrange panels. Agent-generated dashboards let you skip that process and go from a question to a working dashboard in seconds. This is particularly useful when you need to:

- **Get started with dashboards**: If you are new to {{kib}} dashboards, you can learn by asking the agent to create visualizations and exploring the results. This lowers the barrier to entry and helps you understand dashboard capabilities without needing to learn the editor first.
- **Investigate ad hoc**: During an incident, ask the agent to build a dashboard showing the relevant metrics so you can triage without leaving the conversation.
- **Explore unfamiliar data**: When you are working with a new data source, ask the agent to visualize key fields so you can understand what is available before building something more permanent.
- **Prototype and iterate**: Describe the dashboard you want in plain language, refine it through conversation, and save it only when you are satisfied with the result.

## Where to start [where-to-start]

You can open the full-screen chat, or open the chat beside the page you are on.

- Find **Agents** in the navigation menu or by using the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md) to open the [full-screen chat](standalone-and-flyout-modes.md#standalone-mode). You have more room to preview dashboards and read the agent's replies.
- Select **AI Agent** in the header to keep the page you are on open, with the [chat beside it](standalone-and-flyout-modes.md#sidebar-mode).
- {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` While you edit a dashboard, select **Create with chat** to open that chat beside it with the dashboard attached. On an empty dashboard, the card includes pre-populated examples, and a blank **Open chat** option. When the dashboard already has panels, select **Add** → **Create with chat**.
- {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` To improve a dashboard you already built, select **Enhance** while you edit it. The chat opens in the sidebar with the dashboard attached, and the agent tidies its text, layout, and chart styling. Refer to [](/explore-analyze/dashboards/enhance-dashboard-with-ai.md).
- To get answers about one dashboard panel, or to change only that panel, point the agent to it from the dashboard. Refer to [Ask about or change a dashboard panel](#add-panel-to-chat).

## How dashboards appear in chat

When an agent creates a dashboard, it describes the contents in the conversation and attaches the dashboard to the message. Dashboards are both inputs and outputs: the agent can reason about the panels in an attached dashboard when answering follow-up questions. If you open a new conversation while viewing a dashboard, that dashboard is attached automatically as context, so you can ask about it right away.

The following example walks through creating a dashboard from a natural language request.

:::::{stepper}
::::{step} Ask the agent to create a dashboard

Describe what you want to visualize. The agent creates the dashboard and responds with a description of the contents and a **Preview** button.

:::{image} images/agent-builder-dashboard-chat-response.png
:screenshot:
:alt: Agent chat showing a natural language request to create a web traffic dashboard and the agent's response describing the skills it loaded, the data it used, and a breakdown of the dashboard structure
:::
::::
::::{step} Preview the dashboard

Select **Preview** to open the dashboard in a canvas alongside the conversation.

:::{image} images/agent-builder-dashboard-canvas-preview.png
:screenshot:
:alt: Full-screen chat showing the conversation next to a dashboard canvas preview with metrics, charts, and trend panels
:::

In the canvas, you can explore the data before you save the dashboard: enter a KQL query, add filter pills, adjust the time range, and select chart elements or legend values to filter the results. To work with an individual panel, hover over it to reveal its actions, such as maximizing or inspecting it.

:::{tip}
:applies_to: {"stack": "preview 9.5", "serverless": "preview"}
Select the {icon}`bolt` **Fast mode** option to get faster, estimated results from {{esql}} visualizations, {{esql}}-based Discover sessions, [custom panels](/explore-analyze/visualize/custom-panels.md) that have an {{esql}} query, and {{esql}}-powered [Vega and Vega-Lite panels](/explore-analyze/visualize/custom-visualizations-with-vega.md#vega-esql-queries) that use one `STATS` command. {{es}} still returns exact results when sampling would not speed up the query. Refer to [Use Fast mode](/explore-analyze/query-filter/languages/esql-kibana.md#esql-kibana-fast-mode-toggle).
:::
::::
::::{step} Save or refine

From here, you can use the buttons in the canvas toolbar:

:::{image} images/agent-builder-dashboard-save-or-edit-buttons.png
:screenshot:
:alt: Edit in Dashboards and Save buttons in the dashboard canvas toolbar
:width: 250px
:::

Select **Save** to [save the dashboard](#save-a-dashboard) as a {{kib}} saved object. Select **Edit in Dashboards** to open the dashboard in the [Dashboards app](/explore-analyze/dashboards.md) for further editing.

You can also continue chatting to refine the dashboard. For example, ask the agent to add panels, change chart types, update metrics, or rearrange the layout.
::::
:::::

## How single visualizations appear in chat

If you ask for a single chart, metric, or panel instead of a whole dashboard, the agent shows it inline in the conversation. Visualizations that can appear inline include:

- [{{esql}} visualizations](/explore-analyze/visualize/esorql.md), such as charts, tables, and metrics
- {applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+` [Vega-Lite visualizations](/explore-analyze/visualize/custom-visualizations-with-vega.md)
- {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` [Custom panels](/explore-analyze/visualize/custom-panels.md)
- {applies_to}`serverless: experimental` {applies_to}`stack: experimental 9.6+` [Discover tables](agent-builder-discover-tables.md), which show the matching documents instead of a chart. Unless you start from **Discover**, you need the `agentBuilder:experimentalFeatures` [advanced setting](get-started.md#enable-experimental-features-optional) turned on. To save a table to a dashboard, refer to [Save the table to a dashboard](agent-builder-discover-tables.md#save-the-table-to-a-dashboard).

To change the time range that an inline visualization covers, use its time filter. On {{esql}} charts, you can also select a range directly on the chart to zoom in. A custom panel shows the time filter only when it has an {{esql}} query.

:::{image} images/agent-builder-inline-visualization.png
:screenshot:
:alt: An area chart of average temperature over time displayed inline in an Agent Builder conversation, with a time filter and the View configuration and Save to dashboard actions
:::

Editing and saving inline visualizations requires the **All** privilege for **Dashboard**. To edit the settings of an {{esql}} visualization, select **View configuration**. To save any inline visualization to a dashboard:

1. Select **Save to dashboard**.
2. In **Add to dashboard**, select an existing dashboard or create a new one.
3. Select **Save and go to dashboard**. The dashboard opens in edit mode with the visualization added.
4. Save the dashboard to keep the visualization.

## Ask about or change a dashboard panel [add-panel-to-chat]

If you have a question about one dashboard panel or want to change it, you can have the agent focus on that panel. You need [access to {{agent-builder}}](permissions.md) and a configured [model](models.md).

If you plan to ask for a change and have unsaved edits, save the dashboard first. That way, you can discard the agent's changes later without losing your own work.

:::::{applies-switch}

::::{applies-item} { "serverless": "ga", "stack": "ga 9.7+" }
With **Add to chat**, you send the panel to the agent instead of describing it. The agent takes into account the time range, filters, and controls that apply to the panel.

You can add any type of panel to the chat and ask about it, except controls and custom panels. If you want to change the panel, what the agent can do depends on its type:

- **{{esql}} visualizations, including Vega-Lite visualizations that use an {{esql}} query**: The agent can change the visualization.
- **Text (Markdown) and {{anomaly-detect}} panels**: The agent can change the panel only if you can edit the dashboard and have it open in the **Dashboards** app.
- **Other panels, such as maps, Discover sessions, and visualizations that use a {{data-source}}, and any panel saved to the [Visualize library](/explore-analyze/visualize/visualize-library.md)**: The agent can replace the panel with a new {{esql}} visualization, but it can't change the original. It asks you to confirm first.
- **Custom panels**: You can change the panel from its own chat option, [**Refine with chat**](/explore-analyze/visualize/custom-panels.md#custom-panels-refine-with-chat).

1. Open the dashboard, or another page that shows its panels, such as a service dashboard in {{product.apm}}.
2. Hover over the panel, then select {icon}`add_to_chat` **Add to chat**.

   The panel is attached to your next message. In the **Dashboards** app, its dashboard is attached too. If the chat is closed, it opens in the [sidebar](standalone-and-flyout-modes.md#sidebar-mode).

3. To include other panels in the same request, for example to merge two tables, add them in the same way.
4. In the chat, enter your question or describe the change you want. For example, `Which hosts have the most errors?` or `Show only the top 5 hosts`.

**Result:** If you asked a question, the agent answers in the chat, and your dashboard stays the same. If you asked for a change, the result depends on where you opened the dashboard and whether you can edit it:

- **You opened it in the Dashboards app and can edit it**: The dashboard switches to edit mode with the panel changed or replaced. The changes stay unsaved until you [review them and decide to keep them](#review-agent-changes-to-open-dashboard).
- **You opened it in another app, you can't edit it, or it's [managed](/explore-analyze/dashboards/duplicate-dashboards.md)**: Any change applies to a copy of the panel in the chat, and your dashboard stays the same. If your role can edit dashboards, you can [save the copy to a dashboard](#how-single-visualizations-appear-in-chat).
::::

::::{applies-item} stack: ga 9.5-9.6, preview =9.4
1. Open the dashboard, then select **AI Agent** in the header. The chat opens beside the dashboard. If it shows an earlier conversation, start a new one to attach the dashboard.
2. In the chat, name the panel by its title, then enter your question or describe the change you want. For example, `Which hosts have the most errors in the Errors by host panel?` or `In the Errors by host panel, show only the top 5 hosts`.

   If you ask to change a visualization that uses a {{data-source}}, the agent asks you to confirm before it replaces the visualization with a new {{esql}} one.

**Result:** The agent answers in the chat.

{applies_to}`stack: ga 9.5-9.6` If you asked for a change, what the dashboard shows depends on your version. Refer to [Review the agent's changes to the dashboard you have open](#review-agent-changes-to-open-dashboard).
::::

:::::

## Manage dashboards

Agent-created dashboards start as in-memory attachments in the conversation. You can save them as {{kib}} objects when you are ready, and pull in changes if the saved dashboard is edited outside the conversation.

### In-memory dashboards

Dashboards that agents create are **in-memory** by default. They exist only as conversation attachments and are not saved as {{kib}} objects until you choose to save them. This means you can iterate on a dashboard through conversation without creating unnecessary saved objects.

### Save a dashboard

To save an agent-created dashboard as a {{kib}} saved object:

1. Select **Save** on the dashboard preview.
2. Review the title and description (pre-filled by the agent), add optional tags, and configure permissions.
3. Select **Save**.

:::{image} images/agent-builder-dashboard-save-dialog.png
:screenshot:
:alt: Save as new dashboard dialog with title, description, tags, and permissions fields
:::

After saving, you can open the dashboard in the [Dashboards app](/explore-analyze/dashboards.md) for further editing using the full dashboard editor.

:::{important}
Saving a new version of the dashboard from the same conversation overwrites the existing saved dashboard.
:::

### Sync in-memory and saved dashboards

If you save a dashboard and then edit it in the Dashboards app, the conversation detects the changes. A notification appears with the message **"Some attachments are outdated"**, and you can select **Use updated versions** to pull the latest changes back into the conversation.

:::{image} images/agent-builder-dashboard-outdated-notification.png
:screenshot:
:alt: Notification showing that a dashboard attachment is outdated with options to use the updated version or dismiss
:width: 550px
:::

The agent preserves your external edits when making further updates.
You can also go back to any previously generated version of a dashboard in the conversation and save that version instead.

### Review the agent's changes to the dashboard you have open [review-agent-changes-to-open-dashboard]
```{applies_to}
serverless: ga
stack: ga 9.5+
```

When the agent in the [sidebar](standalone-and-flyout-modes.md#sidebar-mode) changes a dashboard you have open in the **Dashboards** app, what you see depends on your deployment and version.

:::::{applies-switch}

::::{applies-item} { "serverless": "ga", "stack": "ga 9.7+" }
If you can edit the dashboard, it switches to edit mode with the agent's changes applied. The changes stay unsaved until you review them and decide to keep them. To keep them, select **Save**. To discard them, select **Reset changes** from the menu next to **Save**, which returns the dashboard to its last saved version and also discards any unsaved edits of your own. If you select **Preview** on that dashboard's attachment in the chat, the dashboard gets the changes in edit mode in the same way.

In the following cases, the agent's changes don't replace what the open dashboard shows:

- **The dashboard is [managed](/explore-analyze/dashboards/duplicate-dashboards.md) or [view-only for you](/explore-analyze/dashboards/sharing.md#manage-dashboard-access)**: The open dashboard stays as it is. The changes open in a new unsaved dashboard in the **Dashboards** app, in edit mode, and a warning says **The agent's changes were opened in a new dashboard**. Save the new dashboard to keep the changes. Later changes from the same conversation go to that dashboard.
- **Your role can't edit dashboards**: Without the **All** [privilege](/deploy-manage/users-roles/cluster-or-deployment-auth/kibana-privileges.md#kibana-feature-privileges) for the **Dashboard** feature, the agent doesn't apply its changes to the open dashboard. A warning, shown once, tells you to select **Preview** on the dashboard's attachment in the chat, which shows the changes in the canvas next to the conversation.
- **The agent updates a different saved dashboard**: The open dashboard stays as it is. A notification says **The agent updated** followed by the title of that dashboard. Select **Open** in the notification to see that dashboard in edit mode, with the changes applied and unsaved.

For a panel you sent with [Add to chat](#add-panel-to-chat), the result is different when the dashboard is managed or you can't edit it: The agent changes a copy of that panel in the chat.
::::

::::{applies-item} stack: ga =9.6
If you can edit the dashboard, it switches to edit mode with the agent's changes applied. The changes stay unsaved until you review them and decide to keep them. To keep them, select **Save**. To discard them, select **Reset changes** from the menu next to **Save**, which returns the dashboard to its last saved version and also discards any unsaved edits of your own. If you select **Preview** on that dashboard's attachment in the chat, the dashboard gets the changes in edit mode in the same way.

If the dashboard is managed, or you can't edit it, the dashboard shows the changes but offers no way to save them. If the agent updates a different saved dashboard, no notification appears.
::::

::::{applies-item} stack: ga =9.5
The dashboard shows the changes and stays in view mode, with no **Save** button.
::::

:::::

## Supported panel types

Agents can create and manage the following panel types:

| Panel type | Description |
| --- | --- |
| [{{esql}} visualizations](/explore-analyze/visualize/esorql.md) | Charts, tables, and metrics powered by {{esql}}, rendered with [Lens](/explore-analyze/visualize/lens.md) by default. If a dashboard contains [data view](/explore-analyze/find-and-organize/data-views.md)-based visualizations, the agent asks to replace them with {{esql}} equivalents when making changes. |
| [Vega-Lite visualizations](/explore-analyze/visualize/custom-visualizations-with-vega.md) {applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+` | Used for chart shapes that Lens can't express, such as small multiples, layered or combination charts, scatter plots, and bubble charts, or when you ask for a Vega or custom visualization. The agent supports Vega-Lite specifications only, not raw Vega. Shapes that Vega-Lite can't express, such as Sankey, radar, or network diagrams, fall back to the closest supported chart. |
| [{{anomaly-detect-cap}} panels](/explore-analyze/machine-learning/anomaly-detection/ml-ad-view-results.md) {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` | Anomaly swim lanes, anomaly charts, and single metric viewers that show the results of your {{anomaly-jobs}}. |
| Markdown panels | Text panels for notes, headings, and other context. |
| Collapsible sections | Grouped panels that readers can expand or collapse. |
| [Filter controls](/explore-analyze/visualize/dashboard-controls.md) {applies_to}`stack: ga 9.5` | Interactive filters that appear above the dashboard and let users filter data without editing queries. The agent can add and remove **Options list**, **Range slider**, and **Time slider** controls, and can proactively add **Options list** controls for useful categorical fields such as service or host names. A dashboard can contain only one **Time slider** control. |
| [Custom panels](/explore-analyze/visualize/custom-panels.md) {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` | HTML and CSS layouts that other panel types can't express, such as status boards, KPI scorecards with colored badges, or panels that mix text with query results. The agent creates a custom panel only when no other panel type fits, or when you ask for a custom or HTML panel. To change an existing custom panel through chat, open it on the dashboard and select **Refine with chat**. |

## Related pages

- [Dashboards](/explore-analyze/dashboards.md)
- [Chat with {{agent-builder}} agents](chat.md)
- [Discover tables in chat](agent-builder-discover-tables.md)
- [Create dashboards programmatically](/explore-analyze/dashboards/create-dashboards-programmatically.md)
- [Agent Builder traces overview dashboard](agent-traces-dashboard.md): a prebuilt, managed dashboard for monitoring agent activity from trace data
