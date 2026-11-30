---
navigation_title: Self-managed
description: Before following the quickstart guides to set up your Elastic OpenTelemetry deployment, make sure to install your self-managed Elastic Stack.
applies_to:
  stack:
    version: <9.0+, unavailable serverless
    deployment: self
products:
  - id: observability
  - id: edot-collector
---

# Quickstart with a self-managed Elastic Stack

Select the quickstart guide for your environment from the following list:

- [Kubernetes on self-managed](k8s.md)
- [Docker on self-managed](docker.md)
- [Hosts or VMs on self-managed](hosts_vms.md)

Before following the quickstart guides to set up your {{edot}} deployment, make sure to [install your self-managed Elastic Stack](/deploy-manage/deploy/self-managed.md).

:::{note}
:applies_to: stack: ga 9.5+
In previous versions, the **EDOT Collector** was a standalone product. From this version onwards, this OpenTelemetry collector capability is built into **{{agent}}**.
:::

## Troubleshooting

Having issues with {{edot}}? Refer to the [Troubleshooting common issues with the {{agent}}](/troubleshoot/ingest/opentelemetry/edot-collector/index.md) and [Troubleshooting the EDOT SDKs](/troubleshoot/ingest/opentelemetry/edot-sdks/index.md) for help.