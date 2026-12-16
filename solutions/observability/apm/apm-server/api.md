---
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/apm-api.html
applies_to:
  stack: ga
  observability: ga
products:
  - id: observability
  - id: apm
---

# {{apm-server}} API [apm-api]

{{apm-server}} exposes endpoints for:

* {applies_to}`stack: ga` {applies_to}`observability: unavailable` [{{apm-server}} information API](/solutions/observability/apm/apm-server/information-api.md)
* [Elastic {{product.apm}} events intake API](/solutions/observability/apm/elastic-apm-events-intake-api.md)
* {applies_to}`stack: ga` {applies_to}`observability: unavailable` [Elastic {{apm-agent}} configuration API](/solutions/observability/apm/elastic-apm-agent-configuration-api.md)
* [OpenTelemetry intake API](/solutions/observability/apm/opentelemetry-intake-api.md)
* {applies_to}`stack: ga` {applies_to}`observability: unavailable` [Jaeger event intake](/solutions/observability/apm/jaeger-event-intake.md)

:::{note}
For new users, Elastic recommends using the OpenTelemetry path through [{{agent}}](elastic-agent://reference/edot-collector/index.md) or [Managed OTLP](/reference/managed-inputs/managed-otlp-endpoint.md) rather than sending data directly to the {{apm-server}}.
:::

