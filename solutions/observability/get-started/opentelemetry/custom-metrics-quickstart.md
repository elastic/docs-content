---
navigation_title: Ingest custom metrics with {{edot}}
description: Learn how to send custom metrics to Elastic using Elastic OpenTelemetry and OTLP. This lightweight quickstart covers the minimal setup to ingest and validate metrics in Elastic Observability.
applies_to:
  stack:
  serverless:
    observability:
  product:
    edot_collector: ga
products:
  - id: cloud-serverless
  - id: cloud-hosted
  - id: observability
  - id: edot-collector
---

# Quickstart: Ingest custom metrics with {{edot}} [quickstart-ingest-custom-metrics-with-edot]

Use this quickstart to send custom metrics to Elastic using the {{agent}}.

You’ll install a lightweight {{agent}}, configure a minimal OpenTelemetry Protocol (OTLP) metrics pipeline, and verify the data in {{product.observability}}.

## Prerequisites

- An Elastic deployment ({{serverless-short}}, {{ech}}, or self-managed)
- An {{observability}} project or {{kib}} instance
- Permissions to create API keys
- A system to run the {{agent}} (Docker, host, or VM)
- Optional: An application that emits OpenTelemetry metrics

:::::::{stepper}

::::::{step} Create an Elastic API key

In your {{product.observability}} deployment:

1. Go to **{{manage-app}}** → **{{stack-manage-app}}** → **API keys**.
2. Create a new API key and copy the value.
3. Note your deployment's OTLP ingest endpoint.
::::::

::::::{step} Run the {{agent}} with a minimal metrics pipeline

Create a `collector-config.yaml` file with the following Collector configuration to receive OTLP metrics and export them to Elastic:

```yaml
receivers:
  otlp:
    protocols:
      http:
      grpc:

processors:
  batch: {}

exporters:
 otlphttp:
   endpoint: "<OTLP_ENDPOINT>"
   headers:
     Authorization: "ApiKey <YOUR_API_KEY>"

service:
 pipelines:
   metrics:
     receivers: [otlp]
     processors: [batch]
     exporters: [otlphttp]
```

Run the configuration, for example with Docker:

```bash subs=true
docker run --rm \
  -e ELASTIC_AGENT_OTEL=true \
  -v $(pwd)/collector-config.yaml:/etc/otel/config.yaml \
  -p 4317:4317 -p 4318:4318 \
  elastic/elastic-agent:{{version.edot_collector}} \
  --config /etc/otel/config.yaml
```
::::::

::::::{step} Optional: Port conflict handling

If you encounter a port conflict error like:

```bash
bind: address already in use
```

Add the following to the `service` section:

```yaml
service:
 telemetry:
   metrics:
     address: localhost:8889  # Using different port if 8888 is already in use
```

You can also verify if the Collector is listening on the correct ports:

```bash
lsof -i :4318 -i :4317
```
::::::

::::::{step} Send a custom metric

In this Python example, you use an application that emits OTLP metrics. For other languages, refer to the [contrib OpenTelemetry documentation](https://opentelemetry.io/docs/getting-started/dev/).

```python
from opentelemetry import metrics
from opentelemetry.exporter.otlp.proto.http.metric_exporter import OTLPMetricExporter
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader

exporter = OTLPMetricExporter(endpoint="http://localhost:4318/v1/metrics")
reader = PeriodicExportingMetricReader(exporter)
provider = MeterProvider(metric_readers=[reader])
metrics.set_meter_provider(provider)

meter = metrics.get_meter("custom-app")

temperature = meter.create_observable_gauge(
    "custom.temperature",
    callbacks=[lambda options: [metrics.Observation(26.7)]],
)

input("Sending metrics periodically... press Enter to stop")
```
::::::

::::::{step} Verify metrics in {{product.observability}}

In {{kib}}:

:::::{applies-switch}

::::{applies-item} { stack: ga 9.4+, serverless: { observability: ga } }
1. Find **Discover** in the navigation menu or use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).
2. Select {icon}`code` **{{esql}}** to switch to {{esql}} mode, then run a `TS` query to select your metrics data:

    ```esql
    TS metrics-*
    ```

3. Search the chart grid for `custom.temperature`, then break the metric down by dimension or add its chart to a dashboard.

To learn how to explore metrics in **Discover**, refer to [Explore metrics data with Discover in {{kib}}](/solutions/observability/infra-and-hosts/discover-metrics.md).
::::

::::{applies-item} stack: deprecated 9.4+, ga 9.0-9.3
1. Find **Infrastructure** in the navigation menu or use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md), then open **Metrics Explorer**.
2. Search for `custom.temperature`.
3. Visualize or aggregate the metric data.

For the Metrics Explorer workflow, refer to [Explore infrastructure metrics over time](/solutions/observability/infra-and-hosts/explore-infrastructure-metrics-over-time.md).
::::

:::::
::::::

:::::::

## Explore your metrics

You've successfully set up a minimal OTLP metrics pipeline with the {{agent}}. Your custom metrics are flowing into {{product.observability}} and can be visualized in {{kib}}.

Now you can:

- Build dashboards from your custom metrics
- Set up alerts based on your custom metrics
- Aggregate and analyze metric trends over time

## Extend your setup

You can expand your metrics collection setup in several ways:

- Add more receivers to collect additional metrics
- Configure the same Collector to send logs and traces alongside metrics

To learn more, refer to the [{{agent}} documentation](elastic-agent://reference/edot-collector/index.md).