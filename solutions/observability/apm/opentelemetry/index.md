---
navigation_title: OpenTelemetry
description: Send OpenTelemetry data to Elastic APM with EDOT, contrib SDKs and Collectors, Elastic APM agent bridges, or the managed OTLP endpoint.
mapped_pages:
  - https://www.elastic.co/guide/en/serverless/current/observability-apm-agents-opentelemetry.html
  - https://www.elastic.co/guide/en/observability/current/apm-open-telemetry.html
applies_to:
  stack: ga
  serverless:
    observability: ga
products:
  - id: cloud-serverless
  - id: observability
---

# OpenTelemetry with Elastic APM

OpenTelemetry is a set of APIs, SDKs, tooling, and integrations that enable the capture and management of telemetry data from your services and applications. You can use OpenTelemetry to collect application performance data in Elastic APM, whether you’re running serverless, self-managed, or hybrid deployments.

:::{important}
:applies_to: {"stack": "ga 9.2", "serverless": { "observability": "ga" }}

**Install OpenTelemetry content packs to work with OpenTelemetry data**

OpenTelemetry data is stored using OpenTelemetry semantic conventions. You must install content-only packs that provide compatible dashboards to visualize your data.

In the {{kib}} Integrations UI, search for `otel` and install packs like **System OpenTelemetry Assets**. Beats-based integrations ship ECS dashboards, which don't work with OpenTelemetry semantic conventions.

Elastic adds new OpenTelemetry content packs regularly. If one you need is missing, [open an issue](https://github.com/elastic/integrations/issues).
:::

Elastic offers several [{{edot}}](opentelemetry://reference/index.md) distributions. Each is a customized version of an OpenTelemetry language SDK and the OpenTelemetry Collector, ready to send data to the [{{motlp}}](/reference/managed-inputs/managed-otlp-endpoint.md), {{apm-server-or-mis}}, or directly to {{es}}. However, the destination you choose affects the format your data is stored in. For details, refer to [How your ingest path determines the data format](opentelemetry://reference/compatibility/data-streams.md#ingest-path-data-format).

If you currently use classic Elastic {{product.apm}} agents or {{beats}} and want to move to OpenTelemetry, refer to [Switch to OpenTelemetry](/solutions/observability/get-started/opentelemetry/switch-to-otel.md).

:::{include} /solutions/_snippets/edot-reference-arch.md
:::

## Integration options [otel-integration-options]

There are several ways to send OpenTelemetry data to Elastic. The right choice depends on your infrastructure, the technologies you're instrumenting, and whether you want Elastic to manage the pipeline.

### Instrument your applications

* **EDOT language SDKs** (recommended): Elastic's customized OpenTelemetry SDKs, with opinionated defaults and preselected instrumentations for zero-code setup and full Elastic support. Refer to [Why use the Elastic Distributions of OpenTelemetry?](#why-use-the-elastic-distributions-of-opentelemetry) for more information.
* **Contrib OpenTelemetry SDKs**: Community SDKs for languages without an EDOT SDK, such as Go or C++. They work with Elastic over OTLP but are community-supported. Refer to [Contrib OpenTelemetry Collector and SDKs](#apm-otel-upstream) for more information.
* **Elastic {{product.apm}} agents with the OpenTelemetry bridge**: Instrument with the vendor-neutral OpenTelemetry API while the Elastic {{apm-agent}} collects and exports the data. Good for reusing existing manual instrumentation, but some OpenTelemetry API features aren't supported. Refer to [Contrib OpenTelemetry with Elastic {{apm-agent}}](#apm-otel-api-sdk-elastic-agent) for more information.

### Collect, process, and export data

* **OTel Collector in {{agent}}** {applies_to}`stack: ga 9.2+`: The OTel Collector runs embedded inside {{agent}}, sharing a single `elastic-agent.yml` configuration file. No separate Collector installation is needed. Refer to [{{agent}} as an OpenTelemetry Collector](/reference/fleet/elastic-agent-as-otel-collector.md) for more information.
* **{{agent}} configured as an OTel Collector**: Run {{agent}} as a separate OTel Collector process, configured exclusively for OTel data collection. Data is stored in OTel-native format by default. Refer to [{{agent}}](elastic-agent://reference/edot-collector/index.md) for more information.
* **Upstream `otelcol-contrib` Collector**: Use the community-built Collector to forward data to {{agent}} or directly to {{apm-server-or-mis}} using OTLP. Useful for a vendor-neutral pipeline or fanning out to multiple observability backends, but it's community-supported only. Refer to [Contrib OpenTelemetry Collectors and language SDKs](/solutions/observability/apm/opentelemetry/upstream-opentelemetry-collectors-language-sdks.md) for more information.

### Send data directly

* **{{motlp}}** ({{serverless-short}} and {{ech}}): Send OpenTelemetry data directly to the [{{motlp}}](/reference/managed-inputs/managed-otlp-endpoint.md) without managing your own Collector. Data is stored in OTel-native format.
* **{{apm-server}} OTLP intake** (legacy): Send OTLP data directly to {{apm-server}} using its built-in OTLP endpoint. Data is translated to ECS format before storage. This path is not recommended for new users, and EDOT SDKs are not supported here. For details on the format difference, refer to [How your ingest path determines the data format](opentelemetry://reference/compatibility/data-streams.md#ingest-path-data-format).

## Why use the Elastic Distributions of OpenTelemetry?

With an [Elastic Distribution of OpenTelemetry language SDK](opentelemetry://reference/edot-sdks/index.md) you have access to all the features of the OpenTelemetry SDK that it customizes, plus:

* You can get access to SDK improvements and bug fixes contributed by the Elastic team before the changes are available in the OpenTelemetry repositories.
* The distribution configures the collection of tracing and metrics signals, applying opinionated defaults, such as which sources are collected by default.
* By sending data through [{{agent}}](elastic-agent://reference/edot-collector/index.md), you make sure to onboard infrastructure logs and metrics.

To set up OpenTelemetry with Elastic, refer to these guides for each SDK:

* [**Elastic Distribution of OpenTelemetry Java**](elastic-otel-java://reference/edot-java/index.md)
* [**Elastic Distribution of OpenTelemetry .NET**](elastic-otel-dotnet://reference/edot-dotnet/index.md)
* [**Elastic Distribution of OpenTelemetry Node.js**](elastic-otel-node://reference/edot-node/index.md)
* [**Elastic Distribution of OpenTelemetry Python**](elastic-otel-python://reference/edot-python/index.md)
* [**Elastic Distribution of OpenTelemetry PHP**](elastic-otel-php://reference/edot-php/index.md)
* [**Elastic Distribution of OpenTelemetry Browser**](elastic-otel-rum-js://reference/edot-browser/index.md)
* [**Elastic Distribution of OpenTelemetry Android**](apm-agent-android://reference/edot-android/index.md)
* [**Elastic Distribution of OpenTelemetry iOS**](apm-agent-ios://reference/edot-ios/index.md)
* [**Elastic Distribution of OpenTelemetry React Native**](elastic-otel-react-native://reference/edot-react-native/index.md)

::::{important}
For a complete overview of OpenTelemetry and Elastic, explore [**{{edot}}**](opentelemetry://reference/index.md).
::::

## Contrib OpenTelemetry Collector and SDKs [apm-otel-upstream]

The {{stack}} natively supports the OpenTelemetry protocol (OTLP). This means trace data and metrics collected from your applications and infrastructure by an OpenTelemetry Collector or OpenTelemetry language SDK can be sent to Elastic.

You can set up an OpenTelemetry Collector based on contrib OpenTelemetry, instrument your application with an OpenTelemetry language SDK that sends data to the Collector, and use the Collector to process and export the data to either the [Managed OTLP endpoint](/reference/managed-inputs/managed-otlp-endpoint.md) or {{apm-server-or-mis}}.

This approach works well when you need to instrument a technology that Elastic doesn’t provide a solution for. For example, if you want to instrument C or C++ you can use the [OpenTelemetry C++ client](https://github.com/open-telemetry/opentelemetry-cpp). However, there are some limitations when using contrib OpenTelemetry collectors and language SDKs, including:

* Elastic can’t provide implementation support on how to use contrib OpenTelemetry tools.
* You won’t have access to Elastic enterprise {{product.apm}} features.
* You might experience problems with performance efficiency.
* Data ingested through a contrib Collector won't trigger automatic installation of OpenTelemetry content-pack assets, such as dashboards. Only data ingested through {{agent}} does.

For more on the limitations associated with using contrib OpenTelemetry tools, refer to [Limitations](/solutions/observability/apm/opentelemetry/limitations.md).

[**Get started with contrib OpenTelemetry Collectors and language SDKs →**](/solutions/observability/apm/opentelemetry/upstream-opentelemetry-collectors-language-sdks.md)

:::{note}
To understand the differences between {{edot}} and contrib OpenTelemetry, refer to [{{edot}} compared to contrib OpenTelemetry](opentelemetry://reference/compatibility/edot-vs-upstream.md).
:::

## Contrib OpenTelemetry with Elastic APM agent [apm-otel-api-sdk-elastic-agent]

You can use the OpenTelemetry API/SDKs with [Elastic APM agents](/solutions/observability/apm/apm-server/fleet-managed.md#_step_3_install_apm_agents) to translate OpenTelemetry API calls to Elastic APM API calls. This allows you to reuse your existing OpenTelemetry instrumentation to create Elastic APM transactions and spans, avoiding vendor lock-in and having to redo manual instrumentation.

However, not all features of the OpenTelemetry API are supported when using this approach, and not all Elastic APM agents support this approach.

Find more details about how to use an OpenTelemetry API or SDK with an Elastic APM agent and which OpenTelemetry API features are supported in the APM agent documentation:

* [**APM Java agent**](apm-agent-java://reference/opentelemetry-bridge.md)
* [**APM .NET agent**](apm-agent-dotnet://reference/opentelemetry-bridge.md)
* [**APM Node.js agent**](apm-agent-nodejs://reference/opentelemetry-bridge.md)
* [**APM Python agent**](apm-agent-python://reference/opentelemetry-api-bridge.md)

## AWS Lambda Collector Exporter [apm-otel-lambda]

AWS Lambda functions can be instrumented with OpenTelemetry and monitored with Elastic {{observability}} or {{obs-serverless}}.

To get started, follow the official AWS Distribution for OpenTelemetry Lambda documentation, and [configure {{agent}} as an OTel Collector gateway](elastic-agent://reference/edot-collector/config/default-config-standalone.md#gateway-mode) to send traces and metrics to your Elastic cluster:

[**Get started with the AWS Distro for OpenTelemetry Lambda**](https://aws-otel.github.io/docs/getting-started/lambda)
