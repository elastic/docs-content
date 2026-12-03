---
navigation_title: Insights API
description: Retrieve the issues AutoOps detects in your deployments, projects, and connected clusters as structured JSON with the AutoOps Insights API. Use them in AI agents, scripts, and dashboards.
applies_to:
  stack: preview
  serverless: preview
products:
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: cloud-serverless
---

# AutoOps Insights API

% Should we call this Elastic Monitoring API everywhere to match the API ref? Insights are the endpoints

When AutoOps detects an issue, it raises an insight in the form of an [event](ec-autoops-events.md). These are detailed analyses of detected issues, including why they were triggered and the steps needed to resolve them. For a full list of what AutoOps can detect and help you resolve, refer to [AutoOps insights](autoops-insights://elasticsearch/index.md).

The [AutoOps Insights API](https://www.elastic.co/docs/api/cloud-monitoring) programmatically returns these insights as structured JSON. Use it to bring AutoOps findings into the tools where your team already works, such as scripts, internal dashboards, and AI agents, without needing to open the AutoOps UI.

The API is read-only and doesn't query your {{es}} data. It returns the insights that AutoOps has already detected in your environment, which already appear in the **Open events** and **Event history** tabs in AutoOps.

% Events don't show up for Serverless projects yet, right? So is this API applicable to serverless?

## When to use the Insights API

Here are some example use cases for the Insights API:

* **Feed insights into AI agents and skills.** An agent or agent skill can call the API when users ask questions like "What should I look at on this deployment?" or "How can I fix my red cluster?" and answer from AutoOps findings without having to access the UI.
* **Automate checks for urgent issues.** Run a script or command-line tool that requests the critical and high severity insights for each of your deployments, projects, or clusters, and act on the results.
* **Bring insights into your own systems.** Store insights alongside your other operational data in your own data store or internal dashboards.
* **Find patterns across time and resources.** Your code can combine the structured results from several deployments, projects, or clusters and group them by type to find recurring issues.

## How the Insights API works

The Insights API is a search operation for the issues AutoOps has detected. By default, it returns the insights that are currently open from the last 24 hours, but you can also include insights that opened and later closed, and add filters to answer questions like:

* Which issues are open right now?
* What happened in the last few hours or days, including issues that have since closed?
* Which high impact issues need attention?
* Are there any issues of a specific type, such as a yellow cluster status or a disk watermark?
* Which issues have a recommended action?

You can also retrieve a single insight by its ID, using the `event.id` value from a search result.

Each request covers one resource: an {{ech}} deployment, a {{serverless-short}} project, or a cluster connected through Cloud Connect. To get insights for multiple resources, send one request for each. Within a resource, an insight can be about {{es}}, {{kib}}, or {{ecloud}}. The `service.type` field in each insight identifies which one it's about.

AutoOps keeps closed insights for 10 days and keeps open insights for as long as they're open. If you search a time window older than that, the results don't include closed insights from that period. If you request insights periodically, include closed insights in your search to capture issues that opened and closed between requests.

## Before you begin

To use the Insights API, you need:

* **AutoOps monitoring the resource.** AutoOps is enabled automatically for [{{ech}} deployments](ec-autoops-how-to-access.md) in supported regions and for [{{serverless-full}} projects](autoops-for-serverless.md). For ECE, ECK, and self-managed clusters, [connect the cluster to AutoOps](cc-connect-self-managed-to-autoops.md) through Cloud Connect first.
* **An {{ecloud}} API key with access to the resource.** The key must have access to the deployment, project, or connected cluster that you want insights for. To create one, refer to [{{ecloud}} API keys](/deploy-manage/api-keys/elastic-cloud-api-keys.md). {{es}} API keys don't work with this API.
* **The resource type and ID.** The resource type is the value you use in the request path: `deployments`, `projects`, or `clusters`.

% Is there a required role? eg. "**Viewer** role for the deployment, project, or connected cluster".

## Example requests

:::{note}
The following examples use a deployment. For a {{serverless-short}} project or a connected cluster, replace `deployments` in your request paths with `projects` or `clusters` and use that resource's ID.
:::

Send requests to `https://api.elastic-cloud.com`, and authenticate with your {{ecloud}} API key in the `Authorization` header. 

Store your API key and resource ID as environment variables:

```bash
export CLOUD_API_KEY="<YOUR_API_KEY>"
export DEPLOYMENT_ID="<YOUR_DEPLOYMENT_ID>"
```
For all request parameters, response fields, and errors, refer to the [{{ecloud}} Monitoring API reference](https://www.elastic.co/docs/api/cloud-monitoring).

### Search insights

The following request returns the open insights for a deployment that have critical and high severity:

```bash
curl -s -X POST \
  "https://api.elastic-cloud.com/api/v1/monitoring/deployments/$DEPLOYMENT_ID/insights/_search" \
  -H "Authorization: ApiKey $CLOUD_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"severities":["critical","high"]}'
```

To get the default response of currently open insights from the last 24 hours, send the request without a body. If the results are longer than one page, the response contains a cursor that you can include in your next request to get the next page.

% Is the cursor part correct? Do we need more info? eg. cursor field name, where it goes in the request, etc.

### Get insight by ID

To retrieve a single insight, use the `event.id` value from a search result as the insight ID:

```bash
curl -s \
  "https://api.elastic-cloud.com/api/v1/monitoring/deployments/$DEPLOYMENT_ID/insights/<INSIGHT_ID>" \
  -H "Authorization: ApiKey $CLOUD_API_KEY"
```

## Other ways to use the Insights API

% Have these three shipped? Will delete if not

The following tools send the same search and single insight requests as the previous examples.

### Elastic CLI

The [Elastic CLI](cli://index.md) uses the {{ecloud}} API key stored in your CLI context. To set up the CLI, refer to [Connect to {{ecloud}} with the Elastic CLI](cli://cli/manage-elastic-cloud.md).

The following command searches for the open critical and high severity insights for a deployment:

```bash
elastic cloud monitoring insights search \
  --resource-type deployments \
  --resource-id $DEPLOYMENT_ID \
  --severities critical,high
```

To retrieve a single insight, use the `event.id` value from a search result as the insight ID:

```bash
elastic cloud monitoring insights get \
  --resource-type deployments \
  --resource-id $DEPLOYMENT_ID \
  --insight-id <INSIGHT_ID>
```

### Agent skill

The `cloud-get-insights` agent skill lets an AI agent answer questions about your deployments using AutoOps insights. The skill uses the [Elastic CLI](#elastic-cli) commands, so set up the CLI first. The agent answers in plain language and returns the raw JSON only if you ask for it.

The following table shows example questions and the insights the agent uses to answer them:

| Question | What the agent looks for |
| --- | --- |
| "What should I look at on deployment `<DEPLOYMENT_ID>`?" | Open critical and high severity insights, with what's wrong, why it matters, and the next action. |
| "How can I fix my red cluster?" | Open critical and high severity insights, including red cluster status, grouped by {{es}}, {{kib}}, or {{ecloud}}. |
| "What happened between 4am and 6am last Sunday?" | Insights from that time window, including issues that opened and later closed. |
| "Why is my cluster slow?" | Performance insights, such as search, indexing, and CPU issues. The answer doesn't include latency percentiles. |
| "Help me size my cluster." | Resource insights and the deployment's topology. The answer doesn't include billing or ingest rates. |
| "Which settings should I change?" | Configuration insights, including any recommended commands. Review recommended commands before you run them, because they can change cluster settings. |
| "What keeps coming back across my deployments?" | Insights from a wide time window for each deployment, grouped by insight type, with the most affected deployment first. |

### Elastic Agent integration

% STATUS: Not built yet. The design is ready. Don't publish until the integration is available, then link to its documentation.

The Elastic Agent integration requests insights on a schedule and stores them. A dashboard shows open issues by severity.

For example, you can configure the integration with an {{ecloud}} API key, an interval of 5 minutes, and no deployment IDs. Every 5 minutes, the integration lists the deployments that the key has access to, sends one search request for each deployment, and stores the insights. The same approach works for {{serverless-short}} projects and connected clusters.

The first request looks back about 10 days. Later requests only ask for insights that changed since the previous run. When an insight changes or closes, the integration updates the stored insight with the same ID instead of adding a new one.
