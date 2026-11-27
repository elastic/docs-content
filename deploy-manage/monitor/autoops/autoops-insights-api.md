---
navigation_title: Insights API
description: Use the AutoOps insights API to retrieve the issues AutoOps detects in your deployments, projects, and connected clusters, and use them in scripts, tickets, dashboards, and AI agents.
applies_to:
  deployment:
    ech: preview
    ece: preview
    eck: preview
    self: preview
  serverless: preview
products:
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: cloud-serverless
---

% TODO before publishing:
% - Confirm the lifecycle (preview or GA) and update applies_to.
% - Confirm the published URL of the Cloud Monitoring API reference. The docset.yml entry is `cloud-monitoring` (spec `autoops.yaml` in elastic/autoops-services), but the briefing names `cloud-monitoring.json`. Consider adding a `cloud-monitoring-apis` substitution to docset.yml.
% - Confirm the minimum Elastic Cloud API key role and API access level, then update "Before you begin".
% - Confirm whether Serverless shows insights as events in the AutoOps UI.

# AutoOps insights API

The AutoOps insights API returns the issues that AutoOps has detected in your {{es}} deployment, {{serverless-short}} project, or connected cluster as structured JSON. Use it to bring AutoOps findings into the tools where your team already works, such as scripts, ticketing systems, internal dashboards, and AI agents, without opening the AutoOps UI.

The AutoOps UI calls these findings _events_, and the API calls them _insights_. They're the same thing. This page uses _insights_.

The API is read-only. It returns the insights that AutoOps already detected. It isn't a metrics API, and it doesn't query your {{es}} data. For the full list of what AutoOps can detect, refer to [AutoOps insights](autoops-insights://elasticsearch/index.md).

## Use cases [autoops-insights-api-use-cases]

Use the insights API when you want to:

* **Answer questions in AI agents.** An agent can call the API when a user asks a question such as "What should I look at on this deployment?" or "Why is my cluster slow?".
* **Check for issues from scripts and command-line tools.** A script can request the open critical and high severity insights for each of your deployments and act on the result, without anyone opening the AutoOps UI.
* **Bring insights into your own systems.** Store insights in your own data store or internal dashboards, alongside your other operational data.
* **Find patterns across time and resources.** Search a wide time window for each deployment, project, or cluster, then group the results by insight type to find the issues that keep coming back.

## How the insights API works [autoops-insights-api-how-it-works]

The insights API has two operations:

* **Search insights** returns the insights that were open at any point during a time window. By default, it returns the insights that are currently open, from the last 24 hours, newest first. You can also include insights that opened and later closed, and filter by severity, insight type, theme (such as performance), and whether AutoOps recommends a fix. Large result sets are returned in pages.
* **Get an insight** returns a single insight by its ID.

Each request covers one resource: an {{ech}} deployment, a {{serverless-short}} project, or a cluster connected through Cloud Connect. To cover several resources, send one request per resource.

An insight can concern {{es}}, {{kib}}, or {{ecloud}}. For example, a plan change on a deployment is an {{ecloud}} insight.

### What an insight contains [autoops-insights-api-content]

An insight contains the same information as an event in the AutoOps UI, including its severity, what was detected, why it matters, recommended next steps in the order AutoOps suggests, and when it opened and closed. For a description of each part, refer to [Event details](ec-autoops-events.md#event-details).

Each insight also includes a stable ID, a link to the event in AutoOps, and the cluster it applies to. When relevant, it also includes the affected nodes or indices. For field names and values, refer to the [Cloud Monitoring API reference](https://www.elastic.co/docs/api/doc/cloud-monitoring/).

A closed insight doesn't necessarily mean that the issue is resolved, only that AutoOps no longer detects it.

### How the API relates to the AutoOps UI [autoops-insights-api-ui]

The API returns the same insights that appear in the **Open events** and **Event history** tabs in AutoOps. Everything else stays in the UI:

* Charts, event timelines, and other views.
* [Dismissing events](ec-autoops-events.md#ec-autoops-dismiss). Dismissing an event in the UI is unrelated to calling the API.
* [Event settings](ec-autoops-event-settings.md), which control when AutoOps opens and closes events.
* [Notification settings](ec-autoops-notifications-settings.md).

## Before you begin [autoops-insights-api-prerequisites]

To use the insights API, you need:

* **AutoOps monitoring the resource.** AutoOps is enabled automatically for [{{ech}} deployments](ec-autoops-how-to-access.md) in supported regions and for [{{serverless-full}} projects](autoops-for-serverless.md). For ECE, ECK, and self-managed clusters, [connect the cluster to AutoOps](cc-connect-self-managed-to-autoops.md) through Cloud Connect first.
* **An {{ecloud}} API key.** [Create an {{ecloud}} API key](/deploy-manage/api-keys/elastic-cloud-api-keys.md) with access to the deployment, project, or connected cluster. {{es}} API keys don't work with this API.
* **The resource type and ID.** The resource type is `deployments`, `projects`, or `clusters`. You can't search all resources in a single request.

% TODO: Replace the API key bullet with the minimum role and API access level once confirmed, for example "with the **Viewer** role for the deployment, project, or connected cluster". Check whether keys with only Elasticsearch and Kibana API access can call this API.

AutoOps keeps closed insights for about 10 days and keeps open insights for as long as they're open. If you search a time window older than that, the results don't include closed insights from that period.

## Get started [autoops-insights-api-get-started]

Send requests to `https://api.elastic-cloud.com`, and authenticate with your {{ecloud}} API key in the `Authorization` header. The following examples use a deployment. For a {{serverless-short}} project or a connected cluster, replace `deployments` with `projects` or `clusters` and use that resource's ID.

Store your API key and resource ID as environment variables:

```bash
export CLOUD_API_KEY="<YOUR_API_KEY>"
export DEPLOYMENT_ID="<YOUR_DEPLOYMENT_ID>"
```

### Search insights [autoops-insights-api-search]

The following request returns the open critical and high severity insights for a deployment:

```bash
curl -s -X POST \
  "https://api.elastic-cloud.com/api/v1/monitoring/deployments/$DEPLOYMENT_ID/insights/_search" \
  -H "Authorization: ApiKey $CLOUD_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"severities":["critical","high"]}'
```

To use the defaults, send the request without a body. The response contains a list of insights. When there are more results than fit in one page, the response also contains a cursor that you can pass in the next request.

### Get an insight [autoops-insights-api-get]

To retrieve a single insight, use the `event.id` value from a search result as the insight ID:

```bash
curl -s \
  "https://api.elastic-cloud.com/api/v1/monitoring/deployments/$DEPLOYMENT_ID/insights/<INSIGHT_ID>" \
  -H "Authorization: ApiKey $CLOUD_API_KEY"
```

For all request parameters, response fields, and errors, refer to the [Cloud Monitoring API reference](https://www.elastic.co/docs/api/doc/cloud-monitoring/).

% TODO: When the Elastic CLI ships `elastic cloud monitoring insights`, add a tip linking to the CLI docs (cli://) with one search example. When the cloud-get-insights agent skill is public, add an {agent-skill} directive. When the Elastic Cloud integration adds the insights stream, add one sentence and a link to the integration docs.

## Common searches [autoops-insights-api-common-searches]

Use the search filters to answer questions such as:

* Which issues are open right now?
* What happened in the last few hours or days, including issues that have since closed?
* Which high impact issues need attention?
* Are there any issues of a specific type, such as a yellow cluster status or a disk watermark?
* Which issues have a recommended action?

For the filter that matches each question, refer to the [search insights operation](https://www.elastic.co/docs/api/doc/cloud-monitoring/) in the API reference.

## Limitations [autoops-insights-api-limitations]

Keep the following in mind when you use the insights API:

* AutoOps detects issues mainly from the metrics it collects, not from {{es}} or {{kib}} logs or full query profiles. For example, an insight about slow queries usually doesn't include the query text unless it appears in the insight's description.
* You can't search more than one resource in a single request.
* Closed insights are only available for about 10 days.

::::{warning}
Some recommendations include example commands. These commands are templates that can change cluster settings. Review and adapt them before you run them.
::::

For what AutoOps monitors, how long it keeps data, and how it compares to {{stack-monitor-app}}, refer to [AutoOps](/deploy-manage/monitor/autoops.md) and [](/deploy-manage/monitor/autoops-vs-stack-monitoring.md).

## Related pages [autoops-insights-api-related]

* [AutoOps events](ec-autoops-events.md)
* [AutoOps insights](autoops-insights://elasticsearch/index.md)
* [Connect your ECE, ECK, or self-managed cluster to AutoOps](cc-connect-self-managed-to-autoops.md)
* [{{ecloud}} API keys](/deploy-manage/api-keys/elastic-cloud-api-keys.md)
* [Cloud Monitoring API reference](https://www.elastic.co/docs/api/doc/cloud-monitoring/)
