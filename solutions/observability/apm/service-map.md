---
description: Visualize service dependencies with Elastic APM service maps. Explore distributed trace connections, performance metrics, anomalies, alerts, and SLO status.
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/apm-service-maps.html
  - https://www.elastic.co/guide/en/serverless/current/observability-apm-service-map.html
applies_to:
  stack: ga
  serverless:
    observability: ga
products:
  - id: observability
  - id: apm
  - id: cloud-serverless
---

# Service map in Elastic APM [apm-service-maps]

A service map is a real-time visual representation of the instrumented services in your application’s architecture. It shows you how these services are connected, along with high-level metrics like average transaction duration, requests per minute, and errors per minute. If enabled, service maps also integrate with {{ml}}—displaying real-time anomaly indicators based on {{anomaly-detect}} scores. All of these features can help you quickly and visually assess your services’ status.

You can view all your instrumented services and the connections between them, or focus on the services that interest you most.

## Requirements [service-map-requirements]

Service maps access is dependent on your subscription level. For more information, refer to:

* **Elastic Stack**:  [Subscriptions](https://www.elastic.co/subscriptions).
* **{{obs-serverless}}**: The [Observability Serverless feature tier](/solutions/observability/observability-serverless-feature-tiers.md#obs-subscription-features).

## How do service maps work? [service-maps-how]

Service Maps rely on distributed traces to draw connections between services. As [distributed tracing](/solutions/observability/apm/traces.md) is enabled out-of-the-box for supported technologies, so are service maps. However, if a service isn’t instrumented, or a `traceparent` header isn’t being propagated to it, distributed tracing will not work, and the connection will not be drawn on the map.

## Visualize your architecture [visualize-your-architecture]

Select the **Service Map** tab to get started. By default, all instrumented services and connections are shown. Whether you’re onboarding a new engineer, or just trying to grasp the big picture, drag services around, zoom in and out, and begin to visualize how your services are connected.

Customize what the service map displays using either the query bar or the environment selector. The query bar enables you to use [advanced queries](/solutions/observability/apm/advanced-queries.md) to customize the service map based on your needs. The environment selector allows you to narrow displayed results to a specific environment. This can be useful if you have two or more services, in separate environments, but with the same name. Use the environment drop-down to only see the data you’re interested in, like `dev` or `production`.

:::{tip}
If you’re using {{edot}} or contrib OpenTelemetry, set the `deployment.environment` resource attribute on your instrumented services. This attribute maps to the `service.environment` field that populates the environment selector. Without it, services appear under an "unset" environment, meaning you can’t distinguish between production, staging, or other environments using the selector. Refer to [Attributes and labels](/solutions/observability/apm/opentelemetry/attributes.md) for configuration examples.
:::

### Focus on specific services [service-map-focus]

:::::{applies-switch}
::::{applies-item} { stack: ga 9.6+, serverless: { observability: ga } }

To focus on one or more services, select them in the **Service name** filter. The map highlights the selected services and their connections.

Service maps are also embedded where you’re already working: a service’s **Overview** tab and its transaction details include a **Service map** panel. The panel centers on the service and shows its upstream and downstream connections. To view the panel for a transaction group, open the service’s **Transactions** tab and select a group from the **Transactions** table.

The [mobile service overview](/solutions/observability/apm/mobile-service-overview.md#mobile-service-map) includes the same panel.

Use **Hops** to adjust how many connections to follow from the service, and **Max visible** to limit the number of nodes shown.

To open the full service map from an embedded panel, click **Explore in Service map**. The map preserves the time range, environment, and KQL query, and selects the service in the **Service name** filter. From transaction details, it also adds filters for the transaction name and type. Selected services stay highlighted.

::::
::::{applies-item} stack: ga 9.0-9.5

To open a map that’s focused on a single service, select the **Service Map** tab on that service’s detail page. From there, you can use the tabs at the top of the page to jump to the **Transactions**, **Errors**, or **Metrics** overview for that service.

{applies_to}`stack: ga 9.0-9.4` If there’s a specific service that interests you, select that service on the map to highlight its connections, then click **Focus map** to refocus the map on the selected service and lock the connection highlighting.

::::
:::::

### Map controls [service-map-controls]

```{applies_to}
stack: ga 9.5+
serverless:
  observability: ga
```

Use the map controls to adjust the layout, filter what’s displayed, and navigate large maps:

* **Presentation**: Switch between **Horizontal** and **Vertical** layout to best fit your architecture.
* **Find in page**: Search for a specific service by name to locate and highlight it on the map.
* **Filters**: Use the **Dependencies**, **Alert status**, **SLO status**, and **Anomaly severity** drop-downs to focus the map on specific services.

To save the current service map view to a {{kib}} dashboard, click the **Copy to dashboard** icon located in the upper-right corner of the map.

When you select an instrumented service node (circle shape), a **service flyout** panel opens with a summary of the service’s RED metrics and infrastructure usage. Use the footer menu to open traces, logs, alerts, or SLOs for the service without leaving the map. Dependency nodes (diamond shape) and connections still use a compact popover.

:::{image} /solutions/images/observability-apm-service-map-service-flyout.png
:alt: Service flyout panel open alongside the service map, showing RED metrics and a transactions list for the selected service
:screenshot:
:::

{applies_to}`stack: ga 9.4+` {applies_to}`serverless: { observability: ga }` A **minimap** in the corner of the map lets you see where you are in a large architecture and quickly navigate to a different area.

:::{image} /solutions/images/observability-apm-service-map.png
:alt: Service map showing the controls panel with filters and presentation toggle, the map canvas with circle and diamond nodes, and the minimap in the bottom-right corner
:screenshot:
:::

### Investigate transactions and traces [service-map-investigate-traces]
```{applies_to}
stack: ga 9.6+
serverless:
  observability: ga
```

Click a service node to open its flyout. On the service flyout's **Overview** tab, scroll to **Transactions** and click a transaction name to open the transaction details in another flyout.

In the transaction flyout, under **Trace sample**, click a span or transaction in the timeline to open the full trace waterfall. You can also use **View full trace** when the button is available. From the full trace, inspect individual spans and errors, then use **Back** to return to the previous flyout without leaving the map.

The transaction flyout follows the service flyout's environment, transaction type, and time range. If the transaction no longer matches those filters, it displays the previous data with a warning. For the full workflow and filter behavior, refer to [Investigate a service with flyouts](/solutions/observability/apm/discover-traces.md#investigate-with-flyouts).

### Move between dashboards and the service map [service-map-dashboard-context]
```{applies_to}
stack: ga 9.6+
serverless:
  observability: ga
```

When you copy the map to a dashboard, the panel preserves the environment, KQL query, selected services, map orientation, and the **Dependencies**, **Alert status**, **SLO status**, and **Anomaly severity** filters. Selecting multiple services in **Service name** also preserves their highlights. The destination dashboard opens with the map’s time range.

Field-value and field-existence filters are included in the panel’s KQL query. Range and custom filters aren’t copied.

By default, the copied panel uses its own filters. To also apply the dashboard’s query and filters, edit the panel and turn on **Sync with dashboard filters**.

From a dashboard panel, click **View in Service map** to continue investigating on the full map. The link preserves the panel’s time range, environment, KQL query, selected services, map orientation, and map filters. Dashboard queries and filters applied through **Sync with dashboard filters** aren’t included in this link.

## Investigate the service map with AI [service-map-ai-investigation]
```{applies_to}
stack: ga 9.6+
serverless:
  observability: ga
```

Use {{agent-builder}} to identify problem services and understand how they connect. Before you start, refer to [Investigate an alert or the service map](/solutions/observability/ai/agent-builder-observability.md#observability-agent-investigation-requirements) for requirements.

On the full **Service map** page, set the time range and filters for your investigation, then click **Investigate map** in the toolbar in the upper-right corner of the map. {{agent-builder}} opens a new conversation with a **Service map context** attachment and automatically sends an investigation request. The button is not available on maps embedded in alert detail pages or dashboards.

The agent prioritizes findings by severity, including active alerts, violated or degrading SLOs, {{ml}} anomalies, unusual error rates or latency, and isolated services. It explains the service connections and links to affected services and their alerts.

The attachment includes the time range, environment, KQL query, service group, and highlighted services. Some settings do not restrict every part of the investigation. Refer to [Service map context](/solutions/observability/ai/agent-builder-observability.md#observability-agent-service-map-context) for the scope and limitations.

## Anomaly detection with machine learning [service-map-anomaly-detection]

You can create {{ml}} jobs to detect anomalous {{product.apm}} transaction metrics for services in an environment. When these jobs are active, service maps display a color-coded anomaly indicator on each service node based on the detected anomaly score.

To learn how to create a {{ml}} job, refer to [Integrate with {{ml}}](/solutions/observability/apm/machine-learning.md).

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: { observability: ga }` Low transaction count anomalies also contribute to service-node anomaly scores. The environment's job must include the [low-count detector](/solutions/observability/apm/machine-learning.md#apm-ml-low-transaction-count).

### Investigate anomalies [service-map-anomaly-investigate]

:::::{applies-switch}
::::{applies-item} { stack: ga 9.5+, serverless: { observability: ga } }

To investigate a detected anomaly, select the affected service node to open the service flyout. The flyout header shows a badge with the anomaly severity and score. Select the badge to open the service **Overview**, filtered to the environment where the anomaly was detected.

For a description of what each color means, refer to [Anomaly score colors](#service-maps-legend-anomaly-colors).

::::
::::{applies-item} stack: ga 9.0-9.4

Node borders are color-coded based on the maximum anomaly score:

|  |  |
| --- | --- |
| ![Healthy service node icon](/solutions/images/observability-green-service.png "") | Max anomaly score **≤25**. Service is healthy. |
| ![Degraded service node icon](/solutions/images/observability-yellow-service.png "") | Max anomaly score **26-74**. Anomalous activity detected. Service might be degraded. |
| ![Unhealthy service node icon](/solutions/images/observability-red-service.png "") | Max anomaly score **≥75**. Anomalous activity detected. Service is unhealthy. |

If an anomaly has been detected, click **View anomalies** to view the {{anomaly-detect}} metric viewer. This time series analysis displays additional details on the severity and time of the detected anomalies.

:::{image} /solutions/images/observability-apm-service-map-anomaly.png
:alt: Anomaly score and View anomalies link in the service map popover
:screenshot:
:::

::::
:::::

## Legend [service-maps-legend]

```{applies_to}
stack: ga 9.5+
serverless:
  observability: ga
```

An interactive legend is available directly on the map. Click the {icon}`question` **Legend** button to expand it and see an explanation of node shapes, connections, and anomaly score colors.

### Nodes [service-maps-legend-nodes]

Nodes appear on the map in one of three shapes:

* **Circle**: Instrumented services. Interior icons are based on the language of the {{apm-agent}} used.
* **Diamond**: Databases, external, and messaging. Interior icons represent the generic type, with specific icons for known entities, like {{es}}. Type and subtype are based on `span.type`, and `span.subtype`.
* **Grouped resources**: Groups of related external resources or dependencies, such as those sharing a namespace or label.

### Connections [service-maps-legend-connections]

Connections between nodes represent observed communication between services based on distributed trace data:

* **One-way**: Traffic flows in a single direction between services. The arrow indicates the direction of the request.
* **Two-way**: Traffic flows in both directions between services.

### Anomaly score colors [service-maps-legend-anomaly-colors]

When {{anomaly-detect}} is enabled, node borders are color-coded based on the maximum anomaly score detected for that service:

| Score range | Severity | Node color |
| --- | --- | --- |
| No score | No anomaly data available | Gray |
| 0–3 | Low | Pale blue |
| 3–25 | Warning | Blue |
| 25–50 | Minor | Yellow |
| 50–75 | Major | Orange |
| 75–100 | Critical | Red |

## Supported APM agents [service-maps-supported]

Service Maps are supported for the following APM agent versions:

|  |  |
| --- | --- |
| Go agent | ≥ v1.7.0 |
| Java agent | ≥ v1.13.0 |
| .NET agent | ≥ v1.3.0 |
| Node.js agent | ≥ v3.6.0 |
| PHP agent | ≥ v1.2.0 |
| Python agent | ≥ v5.5.0 |
| Ruby agent | ≥ v3.6.0 |
| Real User Monitoring (RUM) agent (**Elastic Stack only**)| ≥ v4.7.0 |