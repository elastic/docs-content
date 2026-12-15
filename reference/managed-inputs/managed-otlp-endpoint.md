---
navigation_title: Managed OTLP Endpoint
description: Reference documentation for the Elastic Cloud Managed OTLP Endpoint.
applies_to:
  serverless:
    elasticsearch: ga
    observability: ga
    security: ga
  deployment:
    ech: ga
products:
  - id: cloud-serverless
  - id: cloud-hosted
  - id: elasticsearch
  - id: observability
  - id: security
  - id: edot-collector
---

# Elastic Cloud Managed OTLP Endpoint (mOTLP)

The {{motlp}} allows you to send OpenTelemetry data directly to {{ecloud}} using the OTLP protocol. 

The endpoint provides a resilient ingestion layer that integrates with serverless autoscaling and offloads ingestion processing from {{ech}} clusters.

The {{motlp}} has its own ingestion host, separate from the {{es}} endpoint of your deployment or project. It isn't the [{{es}} OTLP/HTTP endpoint](/manage-data/ingest/otlp-endpoint.md), which accepts OTLP requests on the `/_otlp` path of the {{es}} host itself. The two differ in what they do with your data as well as in where you send it: the {{motlp}} enriches traces and produces pre-aggregated {{product.apm}} metrics, while `/_otlp` is a native ingest API that stores records as it receives them.

:::{important}
The {{motlp}} isn't available for [self-managed](/deploy-manage/deploy/self-managed.md), [{{ece}}](/deploy-manage/deploy/cloud-enterprise.md), or [{{eck}}](/deploy-manage/deploy/cloud-on-k8s.md) clusters. To send OTLP data to any of these cluster types, deploy and expose an OTLP-compatible endpoint using the [{{agent}} as a gateway](elastic-agent://reference/edot-collector/modes.md#edot-collector-as-gateway). The gateway runs the `elasticapm` processor and connector, then writes to {{es}} through the bulk API or `/_otlp`.
:::

## Prerequisites

To use the {{ecloud}} {{motlp}} you need the following:

- An {{serverless-full}} {{es}}, Observability, or Security project, or an {{ech}} (ECH) deployment.
- An OTLP-compliant shipper capable of forwarding logs, metrics, or traces in OTLP format. This can include:
  - [OpenTelemetry Collector](elastic-agent://reference/edot-collector/index.md) ({{edot}}, Contrib, or other distributions)
  - [OpenTelemetry SDKs](opentelemetry://reference/edot-sdks/index.md) ({{edot}}, upstream, or other distributions)
  - [{{edot-cf}}](opentelemetry://reference/edot-cloud-forwarder/index.md)
  - Any other forwarder that supports the OTLP protocol.

You don't need APM Server when ingesting data through the Managed OTLP Endpoint. The APM integration (`.apm` endpoint) is a legacy ingest path that translates OTLP telemetry to ECS, whereas {{motlp}} natively ingests OTLP data.

## Send data to the Managed OTLP Endpoint

To send data to Elastic through the {{motlp}}, follow the [Send data to the Elastic Cloud Managed OTLP Endpoint](/solutions/observability/get-started/quickstart-elastic-cloud-otel-endpoint.md) quickstart.

### Find your {{motlp}}

To retrieve your {{motlp}} endpoint and generate an API key to authenticate your OTLP shipper, follow the steps for your environment.

:::::{applies-switch}
::::{applies-item} serverless:
**Find your endpoint**

1. Log in to the {{ecloud}} Console.
2. Find your project and select **Manage**.
3. In the **Application endpoints** section, select **OpenTelemetry**.
4. Copy the **Direct endpoint** value.

:::{tip}
:applies_to: {"serverless": {"observability": "ga"}}
Alternatively, from within your Observability project, go to **Add data**, select **Applications**, then **OpenTelemetry**, and copy the endpoint value. The Add data wizard also generates a pre-configured API key for authentication with the {{motlp}}.
:::
::::

::::{applies-item} ech:
**Find your endpoint**

1. Log in to the {{ecloud}} Console.
2. From the home page, find your deployment in **Hosted deployments**, and select **Manage**. Or, on the **Hosted deployments** page, select your deployment.
3. In the **Application endpoints, cluster and component IDs** section, select **Managed OTLP**.
4. Copy the **Direct endpoint** value.
::::
:::::

### Configure SDKs to send data directly

To configure OpenTelemetry SDKs to send data directly to the {{motlp}}, set the `OTEL_EXPORTER_OTLP_ENDPOINT` and `OTEL_EXPORTER_OTLP_HEADERS` environment variables.

For example:

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT="https://<motlp-endpoint>"
export OTEL_EXPORTER_OTLP_HEADERS="Authorization=ApiKey <key>"
```

## Data routing

By default, the {{motlp}} routes each signal to a data stream based on its signal type. To route telemetry to dedicated datasets or namespaces, or to a specific index, refer to [Data routing with the Managed OTLP Endpoint](data-routing.md).

## Authentication

Managed inputs use a shared authentication model. Refer to [Authentication](authentication-delivery-and-failure-handling.md#authentication) for the required API key format and generation steps.

:::{note}
Index-level privilege scoping is not supported for managed inputs. Through the {{motlp}}, the API key can write to any data stream with a `logs-`, `metrics-`, or `traces-` prefix, and any client that holds the key can route data to any of them using the [routing attributes](data-routing.md). Take this into consideration when you decide how to distribute the key.
:::

## OTLP client configuration

When using OpenTelemetry collectors to send data to the {{motlp}}, configure the OTLP exporter with an explicit timeout, an in-memory queue, and batching. Use the following configuration as a starting point to improve throughput and allow requests to complete during temporary increases in ingestion latency.

```yaml
exporters:
  otlp/elastic:
    endpoint: "${MOTLP_ENDPOINT}"
    timeout: 30s
    headers:
      Authorization: "ApiKey <key>"
    sending_queue:
      enabled: true
      sizer: bytes
      queue_size: 50_000_000
      block_on_overflow: true
      batch:
        flush_timeout: 1s
        min_size: 1_000_000
        max_size: 4_000_000
```

The key settings are:

* **`timeout`**: Sets the timeout for each export attempt to 30 seconds. The upstream Collector default of 5 seconds can cancel requests during temporary increases in ingestion latency. This timeout is separate from the batching flush timeout and the retry budget. It does not make successful requests wait for 30 seconds.
* **`sending_queue`**: Enables an in-memory queue with byte-based sizing (`sizer: bytes`) and a 50 MB capacity. `block_on_overflow: true` applies backpressure by waiting for space when the queue is full. Enqueueing can still fail if the caller's request times out before space becomes available. Queued data does not survive a Collector crash or forced termination.
* **`batch`**: Controls how queued data is batched before export. A `flush_timeout` of 1 second ensures low latency, while `min_size` (1 MB) and `max_size` (4 MB) keep payloads within the {{motlp}} limits. Refer to the [Payload too large](troubleshooting.md#error-payload-too-large) troubleshooting section for details on payload size limits.

The upstream Collector enables retries for retryable export failures by default, with a retry budget (`retry_on_failure.max_elapsed_time`) of 5 minutes. These retries are separate from the timeout for each attempt. Increasing the attempt timeout allows slower requests to complete instead of repeatedly cancelling them at the same short deadline. For details, refer to the [OpenTelemetry Collector exporter helper configuration](https://github.com/open-telemetry/opentelemetry-collector/tree/main/exporter/exporterhelper#configuration).

Tune the timeout and queue capacity for your workload. Monitor export failures and queue utilization during traffic spikes to check whether the configuration provides enough headroom.

## Reference architecture

This diagram shows data ingest using {{edot}} and the {{motlp}}:

:::{image} images/motlp-reference-architecture.png
:alt: mOTLP Reference architecture
:width: 100%
:::

Telemetry is stored in Elastic in OTLP format, preserving resource attributes and original semantic conventions. If no specific dataset or namespace is provided, telemetry is routed to the generic data streams: `traces-generic.otel-default`, `metrics-generic.otel-default`, and `logs-generic.otel-default`.

For a detailed comparison of how OTel data streams differ from classic Elastic APM data streams, refer to [OTel data streams compared to classic APM](opentelemetry://reference/compatibility/data-streams.md).

## Metrics ingestion on {{ech}}

On {{ech}}, the {{motlp}} routes metrics based on the deployment's {{stack}} version. The route determines which metric temporality is supported:

* **{{stack}} 9.5.3 or later:** metrics go to the native {{es}} OTLP endpoint, which supports both `delta` and `cumulative` temporality.
* **{{stack}} 9.0 through 9.5.2:** metrics go through the {{es}} bulk API compatibility path. Send histograms with `delta` temporality and counters with `cumulative` temporality, which all versions support.

This routing is internal to {{ecloud}} and is automatic: you still send data to the {{motlp}} host, and no client-side configuration changes are required. For temporality support across all ingestion paths and deployment types, refer to [Histogram and counter temporality](opentelemetry://reference/compatibility/limitations.md#histogram-and-counter-temporality).

## Indexing errors and the failure store

A successful response from the {{motlp}} means your data was durably accepted for processing, not that {{es}} has indexed it. For what happens when indexing fails and how to verify your data was indexed, refer to [Indexing errors and the failure store](authentication-delivery-and-failure-handling.md#failure-store).

## Limitations

The following limitations apply when using the {{motlp}}:

* Universal Profiling is not available.
* The endpoint only writes to data streams with `logs-`, `metrics-`, or `traces-` prefixes. Data routed to other prefixes is silently dropped and will not appear in {{es}}.
* For supported metric temporality for histograms and counters, refer to [Histogram and counter temporality](opentelemetry://reference/compatibility/limitations.md#histogram-and-counter-temporality).
* Latency distributions based on histogram values have limited precision due to the fixed boundaries of explicit bucket histograms.
* Tail-based sampling (TBS) is not available. The {{motlp}} does not provide centralized hosted sampling. If you need tail-based sampling, configure it on the edge using the [Tail Sampling Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/tailsamplingprocessor) in your {{edot}} or OpenTelemetry Collector before sending data to the endpoint.
* For how IP filters and private connectivity apply to all managed inputs, refer to [Network security](authentication-delivery-and-failure-handling.md#network-security).

## Billing

For more information on billing, refer to [Elastic Cloud pricing](https://www.elastic.co/pricing/serverless-observability).
