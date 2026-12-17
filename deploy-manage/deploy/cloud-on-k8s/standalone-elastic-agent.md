---
mapped_pages:
  - https://www.elastic.co/guide/en/cloud-on-k8s/current/k8s-elastic-agent.html
applies_to:
  deployment:
    eck: all
products:
  - id: cloud-kubernetes
---

# Standalone {{agent}} [k8s-elastic-agent]

This section describes how to configure and deploy {{agent}} in [standalone mode](/reference/fleet/install-standalone-elastic-agent.md) with ECK. Refer to [Stack compatibility](/deploy-manage/deploy/cloud-on-k8s.md#stack-compatibility) for supported ECK and {{agent}} version combinations. Check the [{{fleet}} section](fleet-managed-elastic-agent.md) if you want to manage your {{agents}} with [{{fleet}}](/reference/fleet/install-elastic-agents.md).

* [Quickstart](quickstart-standalone.md) — Deploy a standalone {{agent}} that collects system metrics and connects to an ECK-managed {{es}} cluster.
* [Configuration](configuration-standalone.md) — Customize the {{agent}} specification, including its outputs and how its Pods run on Kubernetes. Set up access to the Kubernetes API when needed.
* [Configuration examples](configuration-examples-standalone.md) — Explore sample manifests for the System and Kubernetes integrations, multiple outputs, and local state stored in a `hostPath` volume.

