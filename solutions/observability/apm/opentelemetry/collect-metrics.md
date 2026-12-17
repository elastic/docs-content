---
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/apm-open-telemetry-collect-metrics.html
  - https://www.elastic.co/guide/en/serverless/current/observability-apm-agents-opentelemetry-collect-metrics.html
applies_to:
  stack: ga
  serverless: ga
products:
  - id: observability
  - id: apm
  - id: cloud-serverless
---

# Collect metrics [apm-open-telemetry-collect-metrics]

::::{important}
When collecting metrics, note that the [`DoubleValueRecorder`](https://www.javadoc.io/doc/io.opentelemetry/opentelemetry-api/latest/io/opentelemetry/api/metrics/DoubleValueRecorder.html) and [`LongValueRecorder`](https://www.javadoc.io/doc/io.opentelemetry/opentelemetry-api/latest/io/opentelemetry/api/metrics/LongValueObserver.html) metrics are not yet supported.
::::

Here’s an example of how to capture business metrics from a Java application.

```java
// initialize metric
Meter meter = GlobalMetricsProvider.getMeter("my-frontend");
DoubleCounter orderValueCounter = meter.doubleCounterBuilder("order_value").build();

public void createOrder(HttpServletRequest request) {

   // create order in the database
   ...
   // increment business metrics for monitoring
   orderValueCounter.add(orderPrice);
}
```

See the [Open Telemetry Metrics API](https://github.com/open-telemetry/opentelemetry-specification/blob/main/specification/metrics/api.md) for more information.

## Verify OpenTelemetry metrics data [apm-open-telemetry-verify-metrics]

Use **Discover** to validate that metrics are successfully reported to {{kib}}.

1. Open your Observability instance.
2. Find **Discover** in the main menu or use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).
3. Show only the documents that contain metrics:

   - In [{{esql}} mode](/explore-analyze/discover/switch-esql-mode.md#switch-discover-query-mode), enter `FROM metrics-apm*,metrics-*.otel-*`.
   - In [classic mode](/explore-analyze/discover/switch-esql-mode.md#revert-to-classic-mode), open the data view menu and select **APM**. If **APM** isn't listed, [create a data view](/explore-analyze/find-and-organize/data-views/create-data-view.md) with `metrics-apm*,metrics-*.otel-*` in the **Index pattern** field. This index pattern makes the data view read the APM and OpenTelemetry metrics data streams. With the data view selected, enter `data_stream.type : "metrics"` in the search bar to show only metrics.
4. Narrow your search with a known OpenTelemetry field. For example, if you have an `order_value` field, you can return only the OpenTelemetry metrics documents that contain it:

   - In {{esql}} mode, enter `FROM metrics-apm*,metrics-*.otel-* | WHERE order_value IS NOT NULL`.
   - In classic mode, replace your search with `data_stream.type: "metrics" AND order_value: *`.

   If documents appear, your metric reached {{kib}}. If you get no documents, or an `Unknown column` error in {{esql}} mode, check the metric name and the time range.

## Visualize your metrics[apm-open-telemetry-visualize]

Use **Lens** to create visualizations for OpenTelemetry metrics. Lens enables you to build visualizations by dragging and dropping data fields. It makes smart visualization suggestions for your data, allowing you to switch between visualization types.

To get started with a new Lens visualization:

1. Go to **Visualizations**.
2. Click **Create new visualization**.
3. Select **Lens**.

For more information on using Lens, refer to the [Lens documentation](/explore-analyze/visualize/lens.md).