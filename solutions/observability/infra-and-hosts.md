---
navigation_title: Infrastructure and hosts
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/infrastructure-and-host-monitoring-intro.html
  - https://www.elastic.co/guide/en/serverless/current/infrastructure-and-host-monitoring-intro.html
applies_to:
  stack: ga
  serverless:
products:
  - id: observability
  - id: cloud-serverless
---

# Infrastructure and host monitoring [infrastructure-and-host-monitoring-intro]

% Stateful only for Tutorials, Metrics reference.

Explore the topics in this section to learn how to observe and monitor hosts and other systems running in your environment.

To work with metrics from any source, including Prometheus and custom application metrics, refer to [Metrics](/solutions/observability/metrics.md).

{applies_to}`observability: ga` Infrastructure and host monitoring is available in {{obs-serverless}} projects with the [Complete feature tier](/solutions/observability/observability-serverless-feature-tiers.md#obs-subscription-features). Logs Essentials projects don't include it.

:::{tip}
We recommend using the [{{edot}} quickstarts](/solutions/observability/get-started/opentelemetry/quickstart/index.md) to collect infrastructure metrics and logs. You can also use the [Elastic Agent](/solutions/observability/infra-and-hosts/get-started-with-system-metrics.md) with integrations for infrastructure monitoring.
:::

|     |     |
| --- | --- |
| [Analyze infrastructure and host metrics](/solutions/observability/infra-and-hosts/analyze-infrastructure-host-metrics.md) | Visualize infrastructure metrics to help diagnose problematic spikes, identify high resource utilization, automatically discover and track pods, and unify your metrics with other observability data. |
| [Profiling](/solutions/observability/infra-and-hosts/profiling.md) | Profile all the code running on a machine, including application code, kernel, and third-party libraries, with OpenTelemetry profiling (recommended) or Universal Profiling. |
| [Tutorial: Observe your Kubernetes deployments](/solutions/observability/infra-and-hosts/tutorial-observe-kubernetes-deployments.md) | Observe all layers of your application, including the orchestration software itself. |
| [Tutorial: Observe your nginx instances](/solutions/observability/infra-and-hosts/tutorial-observe-nginx-instances.md) | Collect valuable metrics and logs from your nginx instances. |
| [Troubleshooting](/troubleshoot/observability/troubleshooting-infrastructure-monitoring.md) | Troubleshoot common issues on your own or ask for help. |
| [Metrics reference](/reference/observability/metrics-reference.md) | Learn about the key metrics displayed in the Infrastructure UI and how they are calculated. |