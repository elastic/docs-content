---
navigation_title: Transactions UI
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/apm-transactions.html
  - https://www.elastic.co/guide/en/serverless/current/observability-apm-transactions.html
applies_to:
  stack: ga
  serverless:
    observability: ga
products:
  - id: observability
  - id: apm
  - id: cloud-serverless
---

# Transactions UI in Elastic APM [apm-transactions]

A *transaction* describes an event captured by an Elastic APM agent instrumenting a service. APM agents automatically collect performance metrics on HTTP requests, database queries, and much more.

:::{image} /solutions/images/observability-apm-transactions-overview.png
:alt: Example view of transactions table in the Applications UI
:screenshot:
:::

The **Latency**, **Throughput**, **Failed transaction rate**, **Time spent by span type**, and **Cold start rate** charts display information on all transactions associated with the selected service:

**Latency**
   Response times for the service. Options include average, 95th, and 99th percentile. If there’s a weird spike that you’d like to investigate, you can simply zoom in on the graph - this will adjust the specific time range, and all of the data on the page will update accordingly.

**Throughput**
   Visualize response codes: `2xx`, `3xx`, `4xx`, etc. Useful for determining if more responses than usual are being served with a particular response code. Like in the latency graph, you can zoom in on anomalies to further investigate them.

**Failed transaction rate**
   The failed transaction rate represents the percentage of failed transactions from the perspective of the selected service. It’s useful for visualizing unexpected increases, decreases, or irregular patterns in a service’s transactions.

    ::::{tip}
    HTTP **transactions** from the HTTP server perspective do not consider a `4xx` status code (client error) as a failure because the failure was caused by the caller, not the HTTP server. Thus, `event.outcome=success` and there will be no increase in failed transaction rate.

    HTTP **spans** from the client perspective however, are considered failures if the HTTP status code is ≥ 400. These spans will set `event.outcome=failure` and increase the failed transaction rate.

    If there is no HTTP status, both transactions and spans are considered successful unless an error is reported.

    ::::

**Time spent by span type**
   Visualize where your application is spending most of its time. For example, is your app spending time in external calls, database processing, or application code execution?

    The time a transaction took to complete is also recorded and displayed on the chart under the "app" label. "app" indicates that something was happening within the application, but we’re not sure exactly what. This could be a sign that the APM agent does not have auto-instrumentation for whatever was happening during that time.

    It’s important to note that if you have asynchronous spans, the sum of all span times might exceed the duration of the transaction.

**Cold start rate**
   Only applicable to serverless transactions, this chart displays the percentage of requests that trigger a cold start of a serverless function. See [Cold starts](/solutions/observability/apm/observe-lambda-functions.md#apm-lambda-cold-start-info) for more information.

## Transactions table [transactions-table]

The **Transactions** table displays a list of *transaction groups* for the selected service. In other words, this view groups all transactions of the same name together, and only displays one entry for each group.

:::{image} /solutions/images/observability-apm-transactions-table.png
:alt: Example view of the transactions table in the Applications UI in Kibana
:screenshot:
:::

By default, transaction groups are sorted by *Impact*. Impact helps show the most used and slowest endpoints in your service - in other words, it’s the collective amount of pain a specific endpoint is causing your users. If there’s a particular endpoint you’re worried about, you can click on it to view the [transaction details](/solutions/observability/apm/transactions-ui.md#transaction-details).

{applies_to}`stack: ga 9.4+` {applies_to}`serverless: { observability: ga }` Each row in the Transactions table has an **Actions** menu. Use it to act on a specific transaction group. For example, you can create an alert rule, create an SLO, or select **Open traces in Discover** to explore the underlying trace data.

::::{important}
If you only see one route in the Transactions table, or if you have transactions named "unknown route", it could be a symptom that the APM agent either wasn’t installed correctly or doesn’t support your framework.

For further details, including troubleshooting and custom implementation instructions, refer to the documentation for each [APM Agent](/reference/apm-agents/index.md) you’ve implemented.

::::

% Stateful only for RUM

## RUM Transaction overview [rum-transaction-overview]

The transaction overview page is customized for the JavaScript RUM agent. Specifically, the page highlights **page load times** for your service:

:::{image} /solutions/images/observability-apm-geo-ui.png
:alt: average page load duration distribution
:screenshot:
:::

Additional RUM goodies, like core vitals, and visitor breakdown by browser, location, and device, are available in the Observability User Experience tab.

## Transaction details [transaction-details]

Selecting a transaction group will bring you to the **transaction** details. This page is visually similar to the transaction overview, but it shows data from all transactions within the selected transaction group.

:::{image} /solutions/images/observability-apm-transactions-overview.png
:alt: Example view of response time distribution
:screenshot:
:::

### Service map [transaction-details-service-map]
```{applies_to}
stack: ga 9.6+
serverless:
  observability: ga
```

The **Service map** panel shows the service’s upstream and downstream connections. Click **Explore in Service map** to open the full map with the service selected. The link preserves the time range, environment, and KQL query, and adds filters for the transaction name and type.

For licensing requirements and map controls, refer to [](/solutions/observability/apm/service-map.md).

:::{image} /solutions/images/observability-transaction-details-contextual-map.jpg
:alt: Service map panel beside the failed transaction rate chart in transaction details
:screenshot:
:::

### Latency distribution [transaction-duration-distribution]

The latency distribution shows a plot of all transaction durations for the given time period. The following screenshot shows a typical distribution and indicates most of our requests were served quickly — awesome! The requests on the right are taking longer than average; we probably need to focus on them.

:::{image} /solutions/images/observability-apm-transaction-duration-dist.png
:alt: Example view of latency distribution graph
:screenshot:
:::

Click and drag to select a latency duration *bucket* to display up to 500 trace samples.

### Trace samples [transaction-trace-sample]

Trace samples are based on the *bucket* selection in the **Latency distribution** chart; update the samples by selecting a new *bucket*. The number of requests per bucket is displayed when hovering over the graph, and the selected bucket is highlighted to stand out.

Each bucket presents up to ten trace samples in a **timeline**, trace sample **metadata**, and any related **logs**.

**Trace sample timeline**

Each sample has a trace timeline waterfall that shows how a typical request in that bucket executed. This waterfall is useful for understanding the parent/child hierarchy of transactions and spans, and ultimately determining *why* a request was slow. For large waterfalls, expand problematic transactions and collapse well-performing ones for easier problem isolation and troubleshooting.

:::{image} /solutions/images/observability-apm-transaction-sample.png
:alt: Example view of transactions sample
:screenshot:
:::

::::{note}
More information on timeline waterfalls is available in [spans](/solutions/observability/apm/trace-sample-timeline.md).

::::

**Trace sample metadata**

Learn more about a trace sample in the **Metadata** tab:

* Labels: Custom labels added by APM agents
* HTTP request/response information
* Host information
* Container information
* Service: The service/application runtime, APM agent, name, etc..
* Process: The process id that served up the request.
* APM agent information
* URL
* User: Requires additional configuration, but allows you to see which user experienced the current transaction.
* FaaS information, like cold start, AWS request ID, trigger type, and trigger request ID

::::{tip}
All of this data is stored in documents in {{es}}. Depending on your version, click **Open full trace in Discover** or **Actions** → **View transaction in Discover** to see the raw {{es}} document for this trace sample.

::::

{applies_to}`stack: ga 9.5+` {applies_to}`serverless: { observability: ga }` Click **View full trace** to open a flyout showing the complete trace timeline (all spans and transactions from the same distributed trace) without leaving the {{product.apm}} UI.

:::{tip}
:applies_to: { stack: ga 9.6+, serverless: { observability: ga } }

You can also open transaction details and the full trace from a service flyout in **Discover** or the **Service map**. Follow the [investigation flyout workflow](/solutions/observability/apm/discover-traces.md#investigate-with-flyouts) to inspect individual spans or errors.
:::

**Trace sample logs**

The **Logs** tab displays logs related to the sampled trace.

Logs provide detailed information about specific events, and are crucial to successfully debugging slow or erroneous transactions.

If you’ve correlated your application’s logs and traces, you never have to search for relevant data; it’s already available to you. Viewing log and trace data together allows you to quickly diagnose and solve problems.

To learn how to correlate your logs with your instrumented services, see [Stream application logs](/solutions/observability/logs/stream-application-logs.md)

:::{image} /solutions/images/observability-apm-logs-tab.png
:alt: APM logs tab
:screenshot:
:::

### Correlations [transaction-latency-correlations]

Correlations surface attributes of your data that are potentially correlated with high-latency or erroneous transactions. To learn more, see [Find transaction latency and failure correlations](/solutions/observability/apm/find-transaction-latency-failure-correlations.md).

:::{image} /solutions/images/observability-correlations-hover.png
:alt: APM latency correlations
:screenshot:
:::