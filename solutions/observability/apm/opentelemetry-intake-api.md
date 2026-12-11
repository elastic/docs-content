---
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/apm-api-otlp.html
applies_to:
  stack: ga
products:
  - id: observability
  - id: apm
---

# OpenTelemetry intake API [apm-api-otlp]

{{apm-server}} supports receiving traces, metrics, and logs over the [OpenTelemetry Protocol (OTLP)](https://opentelemetry.io/docs/specs/otlp/). OTLP is the default transfer protocol for OpenTelemetry and is supported natively by {{apm-server}}.

{{apm-server}} supports two OTLP communication protocols on the same port:

* OTLP/HTTP (protobuf)
* OTLP/gRPC

{applies_to}`stack: ga 9.4+` {{apm-server}} accepts OTLP requests of up to 64 MiB, after decompression when applicable, as recommended in the [OpenTelemetry Protocol (OTLP) specification](https://opentelemetry.io/docs/specs/otlp/). This limit was added in 9.4.9 and 9.5.6, and is in place from 9.6.0.

The OTLP endpoint on {{apm-server}} is not recommended for new users; use [{{agent}}](elastic-agent://reference/edot-collector/index.md) or [Managed OTLP](/reference/managed-inputs/managed-otlp-endpoint.md) instead. EDOT SDKs are only supported with [{{agent}} Gateway](elastic-agent://reference/edot-collector/modes.md#edot-collector-as-gateway) or [Managed OTel intake](/reference/managed-inputs/managed-otlp-endpoint.md), and using them with this intake is not supported.

## OTLP/gRPC paths [_otlpgrpc_paths]

| Name | Endpoint |
| --- | --- |
| OTLP metrics intake | `/opentelemetry.proto.collector.metrics.v1.MetricsService/Export` |
| OTLP trace intake | `/opentelemetry.proto.collector.trace.v1.TraceService/Export` |
| OTLP logs intake | `/opentelemetry.proto.collector.logs.v1.LogsService/Export` |

## OTLP/HTTP paths [_otlphttp_paths]

| Name | Endpoint |
| --- | --- |
| OTLP metrics intake | `/v1/metrics` |
| OTLP trace intake | `/v1/traces` |
| OTLP logs intake | `/v1/logs` |