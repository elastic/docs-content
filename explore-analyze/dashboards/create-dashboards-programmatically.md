---
navigation_title: Create programmatically
description: Use the Dashboards API and Visualizations API to create and manage Kibana dashboards and visualizations from code, CI/CD pipelines, or custom tooling.
applies_to:
  stack: ga 9.5+, preview =9.4
  serverless: ga
products:
  - id: kibana
type: overview
---

# Create dashboards programmatically [create-dashboards-programmatically]

The Dashboards API and Visualizations API let you create and manage dashboards and visualizations outside the {{product.kibana}} UI. Use them to automate deployments, manage dashboards and visualizations as code, or integrate dashboard creation into your own tooling. To use these APIs in a Git-based workflow that version-controls dashboards and deploys them across environments, refer to [Manage dashboards as code](manage-dashboards-as-code.md).

| API | When to use this | What you get |
|---|---|---|
| [Dashboards API](#dashboards-api) | Managing dashboards as code: scripted deployments, CI/CD, version control | Saved dashboard |
| [Visualizations API](#lens-visualizations-api) | Building a reusable chart library to embed by reference across multiple dashboards | Saved visualization |

::::{tip}
If you want to create dashboards from natural language without writing API requests, refer to [Create dashboards using AI](create-dashboards-using-ai.md) instead.
::::

## Dashboards API [dashboards-api]
```{applies_to}
stack: ga 9.5+, preview =9.4
serverless: ga
```

The Dashboards API gives you full read and write access to dashboards, including their panels, controls, sections, and display options. You define panels inline as JSON, so you can store dashboard definitions in version control and deploy them through automated pipelines.

Use the Dashboards API when you need to:

- Deploy dashboards across environments from a CI/CD pipeline
- Track dashboard definitions in version control alongside your other infrastructure code
- Automate dashboard creation or updates as part of your own tooling
- Create dashboards with [ES|QL](/explore-analyze/query-filter/languages/esql-kibana.md)-powered visualizations. This is the only programmatic path for ES|QL charts.

### Supported panel types [dashboards-api-panel-types]

The API supports any panel type that has a defined schema:

- Visualizations
- Discover sessions
- Markdown
- Image
- Controls: options list, range slider, time slider, and {{esql}}
- SLO panels: overview, alerts, error budget, and burn rate
- Synthetics panels: stats overview and monitors
- {applies_to}`stack: ga 9.5` Links
- {applies_to}`stack: ga 9.5` APM service map
- {applies_to}`stack: ga 9.5` Machine learning and AIOps panels: single metric viewer, anomaly swim lane, anomaly charts, log rate analysis, change point detection, pattern analysis, and field statistics table
- {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` [Custom panels](../visualize/custom-panels.md) made from an HTML template and an optional {{esql}} query
- {applies_to}`stack: ga 9.7+` Vega panels
- {applies_to}`stack: ga 9.7+` Change point charts that you add to a dashboard from Discover

Panel types without a defined schema, such as Maps, aren't supported yet and return an error on write.

### Check warnings before you update a dashboard [dashboards-api-warnings]

A `GET` response doesn't always contain the whole dashboard. It leaves out panels that the API can't return, such as Maps and other panel types without a defined schema. It also leaves out dashboard settings that fail validation, such as the time range, or resets them to their default values, such as the tags. The `warnings` field of the response lists each panel and setting that the response left out or reset.

`PUT` replaces the whole dashboard. If you use the `data` object of a `GET` response as the body of a `PUT` request, the dashboard loses the panels and settings that the response left out. The settings that the response reset are saved with their default values. Before you send that request, check the `warnings` field of the `GET` response:

- If the field lists panels, edit that dashboard in {{kib}} instead.
- If the field lists only settings, set the values you want for them in the request body.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.7+` To get the panels back after a `PUT` request removed them, restore the previous version from the dashboard's [version history](open-dashboard.md#restore-dashboard-version), if it has one.

### Panel limits [dashboards-api-limits]

Dashboard requests are subject to [panel limits](arrange-panels.md#dashboard-panel-limits): up to 1,000 top-level items (panels and sections combined), 1,000 panels per section, and 100 pinned controls. The total number of panels, sections, and pinned controls across the dashboard also can't exceed 1,000. Requests that exceed these limits are rejected with a validation error.

### Set which panels a control filters [dashboards-api-controls]

Where you put a control in the request decides which panels it filters. A control in `pinned_panels` filters the whole dashboard. A control inside a [collapsible section](arrange-panels.md#collapsible-sections) filters only the panels in that section. For how each kind of control behaves, refer to [Pinned and unpinned controls](../visualize/dashboard-controls.md#pinned-unpinned-controls).

### Next steps [dashboards-api-next-steps]

- To change a dashboard that you built in {{kib}}, export its JSON, edit it, and save it back with the API. For the steps, refer to [Edit a dashboard with the Dashboards API](edit-dashboard-with-api.md).
- For the full request schema, panel types, and authentication requirements, refer to the [Dashboards API reference](https://www.elastic.co/docs/api/kibana/group/endpoint-dashboards).
- For panel sizing and layout guidance when specifying grid coordinates by hand, refer to [Organize dashboard panels](arrange-panels.md#dashboard-grid-layout). The [layout examples](dashboard-design-best-practices.md#dashboard-layout-examples) give the column and row sizes of common arrangements, such as a row of metrics above charts and a full-width table.

## Visualizations API [lens-visualizations-api]
```{applies_to}
stack: ga 9.5+, preview =9.4
serverless: ga
```

The Visualizations API lets you create and manage visualizations as standalone saved objects in the {{product.kibana}} Visualizations library. Embed them in dashboards by referencing their ID, so a single update propagates to every dashboard that uses them.

Use the Visualizations API when you need to:

- Maintain a library of reusable charts and metrics across multiple dashboards
- Update a visualization once and have the change reflected everywhere it appears
- Manage visualization definitions independently from dashboard definitions in your automation or tooling

To embed a saved visualization in a dashboard, add a `vis` panel to your Dashboards API request with `config.ref_id` set to the visualization's ID.

Refer to the [Visualizations API reference](https://www.elastic.co/docs/api/kibana/group/endpoint-visualizations).
