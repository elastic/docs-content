---
navigation_title: API quick reference
mapped_pages:
  - https://www.elastic.co/guide/en/machine-learning/current/ml-api-quickref.html
applies_to:
  stack: ga
  serverless:
    elasticsearch: ga
    observability: ga
    security: ga
products:
  - id: machine-learning
---

# Anomaly detection API quick reference [ml-api-quickref]

All {{ml}} {{anomaly-detect}} endpoints have the following base:

```js
/_ml/
```

The main resources can be accessed with a variety of endpoints:

* [`/anomaly_detectors/`]({{es-apis}}operation/operation-ml-close-job): Create and manage {{anomaly-jobs}}
* [`/calendars/`]({{es-apis}}operation/operation-ml-get-calendars-2): Create and manage calendars and scheduled events
* [`/datafeeds/`]({{es-apis}}operation/operation-ml-get-datafeeds): Select data from {{es}} to be analyzed
* [`/filters/`]({{es-apis}}operation/operation-ml-get-filters-1): Create and manage filters for custom rules
* [`/results/`]({{es-apis}}operation/operation-ml-get-buckets): Access the results of an {{anomaly-job}}
* {applies_to}`stack: ga` {applies_to}`serverless: unavailable` [`/model_snapshots/`]({{es-apis}}operation/operation-ml-get-model-snapshots): Manage model snapshots

On {{serverless-short}}, the `/model_snapshots/` endpoints aren't available, and neither are the `/results/` endpoints except [get overall buckets]({{es-apis}}operation/operation-ml-get-overall-buckets). Requests to them return a `410` error. To read the results of an {{anomaly-job}} there, use the **Anomaly Explorer** or the **Single Metric Viewer** in {{kib}}, or [query the results with {{esql}}](/explore-analyze/machine-learning/anomaly-detection/ml-ad-view-results.md#ml-ad-view-results-esql). To manage model snapshots, use the **Model snapshots** tab of the job in {{kib}}.

For a full list, see [{{ml-cap}} {{anomaly-detect}} APIs]({{es-apis}}group/endpoint-ml-anomaly).
