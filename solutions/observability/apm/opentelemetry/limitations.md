---
navigation_title: Limitations
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/apm-open-telemetry-known-limitations.html
  - https://www.elastic.co/guide/en/serverless/current/observability-apm-agents-opentelemetry-limitations.html
applies_to:
  stack: ga
  serverless: ga
products:
  - id: observability
  - id: apm
  - id: cloud-serverless
---

# OpenTelemetry limitations in Elastic APM [apm-open-telemetry-known-limitations]

Using OpenTelemetry with {{product.apm}} has limitations that depend on how you send data and which signals you collect. These limitations affect how data is stored and displayed, and which protocols, SDKs, collectors, and sampling setups you can use.

## Data format and compatibility with the `.apm` OTLP intake [apm-open-telemetry-data-format]

The {{apm-server-or-mis}} OTLP intake (the `.apm` endpoint) is a legacy ingest path. When you send OTLP data to it, your data is translated to ECS format before storage. This differs from the {{motlp}} and {{agent}} configured as an OTel Collector, which store data in OTel-native format. For new users, Elastic recommends those paths instead.

Consequences of the ECS translation:

* Unmapped span and transaction attributes are stored under `labels.*` (strings) or `numeric_labels.*` (numbers), with dots replaced by underscores. For example, `order.id` becomes `labels.order_id`. On OTel-native paths, they are stored under `attributes.order.id`, with dots preserved.
* OpenTelemetry content packages, which provide OTel-compatible dashboards, are not applicable to ECS-translated data. Use prebuilt ECS-based integrations and dashboards, or the classic {{product.apm}} UI.
* ECS-translated data passes through {{es}} ingest pipelines in the usual way. OTel-native data bypasses ingest pipelines.
* EDOT SDKs are not supported with the {{apm-server-or-mis}} OTLP intake. Use the {{motlp}} or {{agent}} configured as an OTel Collector instead.

For a detailed comparison and guidance on choosing your ingest path, refer to [How your ingest path determines the data format](opentelemetry://reference/compatibility/data-streams.md#ingest-path-data-format).

## OpenTelemetry traces [apm-open-telemetry-traces-limitations]

* Traces of applications using `messaging` semantics might be wrongly displayed as `transactions` in the Applications UI, while they should be considered `spans` (see issue [#7001](https://github.com/elastic/apm-server/issues/7001)).
* Inability to see Stack traces in spans.
* Inability in APM views to view the "Time Spent by Span Type"  (see issue [#5747](https://github.com/elastic/apm-server/issues/5747)).

## OpenTelemetry logs [apm-open-telemetry-logs-intake]

* The OpenTelemetry logs intake through the [APM Server](/solutions/observability/apm/opentelemetry/upstream-opentelemetry-collectors-language-sdks.md#apm-open-telemetry-proxy-apm) is in technical preview. {applies_to}`product: preview`
* The application logs data stream (`app_logs`) has dynamic mapping disabled. This means the automatic detection and mapping of new fields is disabled (see issue [#9093](https://github.com/elastic/apm-server/issues/9093)).

::::{note}
Logs ingest through [{{agent}}](elastic-agent://reference/edot-collector/index.md) is fully supported.
::::

## OpenTelemetry Line Protocol (OTLP) [apm-open-telemetry-otlp-limitations]

Elastic supports both the  [OTLP/gRPC](https://opentelemetry.io/docs/specs/otlp/#otlpgrpc) and [OTLP/HTTP](https://opentelemetry.io/docs/specs/otlp/#otlphttp) protocol with ProtoBuf payload. Elastic does not yet support JSON Encoding for OTLP/HTTP.

## EDOT SDKs with APM Server OTel intake [apm-open-telemetry-edot-sdk-limitations]

EDOT SDKs are tested and supported only with [{{agent}} Gateway](elastic-agent://reference/edot-collector/modes.md#edot-collector-as-gateway) or [Managed OTel intake](/reference/managed-inputs/managed-otlp-endpoint.md). Using EDOT SDKs directly with {{apm-server}}'s OTel intake is not supported.

## OpenTelemetry Collector exporter for Elastic [apm-open-telemetry-collector-exporter]

The [OpenTelemetry Collector exporter for Elastic](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.57.2/exporter/elasticexporter) has been deprecated and replaced by the native support of the OpenTelemetry Line Protocol in Elastic Observability (OTLP).

The [`elasticsearch` exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/exporter/elasticsearchexporter) is a different component from that legacy exporter. On self-managed, {{ece}}, and {{eck}} deployments, [{{agent}} configured as an OTel Collector gateway](elastic-agent://reference/edot-collector/modes.md#edot-collector-as-gateway) uses it to write to {{es}}:

* {applies_to}`edot_collector: ga 9.6+` The gateway uses the `elasticsearch` exporter for traces and logs, and the OTLP/HTTP exporter for metrics.
* {applies_to}`edot_collector: ga 9.0-9.5` The gateway uses the `elasticsearch` exporter for every signal.

Refer to [Choose an exporter for the gateway](/manage-data/ingest/otlp-endpoint.md#gateway-exporter) for how the two compare.

The `elasticsearch` exporter doesn't enrich traces or produce the aggregated metrics that the {{product.apm}} UIs depend on. The [`elasticapm` processor](elastic-agent://reference/edot-collector/components/elasticapmprocessor.md) and [`elasticapm` connector](elastic-agent://reference/edot-collector/components/elasticapmconnector.md) do that, so a Collector that writes application traces to {{es}} needs both. {{agent}} configured as an OTel Collector includes them, and its default configurations use them wherever application traces are written to {{es}}: in the gateway, and in an edge collector that [ingests directly into {{es}}](elastic-agent://reference/edot-collector/config/default-config-standalone.md#direct-ingestion-into-elasticsearch).

The contrib distribution of the Collector doesn't include these components. Don't use the `elasticsearch` exporter in a contrib Collector that receives application data. Send that data over OTLP instead:

* On self-managed, {{ece}}, and {{eck}} deployments, send it to the gateway. For an end-to-end example on a self-managed deployment, refer to [Send data from an upstream OpenTelemetry Collector](/solutions/observability/get-started/opentelemetry/use-cases/upstream-collector/index.md).
* On {{ech}} and {{serverless-full}}, send it to the [{{motlp}}](/reference/managed-inputs/managed-otlp-endpoint.md).

For the OTLP exporter configuration in a contrib Collector, refer to [Send data from a contrib OpenTelemetry Collector](/solutions/observability/apm/opentelemetry/upstream-opentelemetry-collectors-language-sdks.md#apm-connect-open-telemetry-collector).

% Statefull only for tail-based sampling?

## OpenTelemetry’s tail-based sampling [apm-open-telemetry-tbs]
```{applies_to}
stack: all
```

Tail-based sampling allows to make sampling decisions after all spans of a trace have been completed. This allows for more powerful and informed sampling rules.

When using OpenTelemetry with Elastic APM, there are two different implementations available for tail-based sampling:

* Tail-based sampling using the [tailsamplingprocessor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/tailsamplingprocessor) in the OpenTelemetry Collector
* Native [tail-based sampling in the Elastic APM backend](/solutions/observability/apm/transaction-sampling.md#apm-tail-based-sampling)

Using the [tailsamplingprocessor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/tailsamplingprocessor) in the OpenTelemetry Collector comes with an important limitation when used with APM Server. Elastic’s APM backend calculates span and transaction metrics based on the incoming span events. These metrics are accurate for 100% sampling scenarios. In scenarios with probabilistic sampling, Elastic’s APM backend is being informed about the sampling rate of spans and can extrapolate throughput metrics based on the incoming, partial data. However, with tail-based sampling there’s no clear probability for sampling decisions as the rules can be more complex and the OpenTelemetry Collector does not provide sampling probability information to the Elastic backend that could be used for extrapolation of data. Therefore, there’s no way for APM Server to properly extrapolate throughput and count metrics that are derived from span events that have been tail-based sampled in the OpenTelemetry Collector. In these scenarios, derived throughput and count metrics are likely to be inaccurate.

Use [{{agent}} tail-based sampling](elastic-agent://reference/edot-collector/config/tail-based-sampling.md) instead of sending data directly to APM Server. {{agent}} provides native support for tail-based sampling that properly handles metric extrapolation.
