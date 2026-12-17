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
* [Configuration](configuration-standalone.md) — Explore configuration scenarios for {{agent}} on ECK, such as sending data to multiple {{es}} clusters and running the Agent as a non-root user.
* [Configuration examples](configuration-examples-standalone.md) — Sample manifests for the System and Kubernetes integrations and for configuring multiple outputs, plus guidance on managing local state.

