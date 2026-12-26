---
mapped_pages:
  - https://www.elastic.co/guide/en/cloud/current/ec-planning.html
applies_to:
  deployment:
    ess: ga
products:
  - id: cloud-hosted
---

# Plan for production

{{ech}} supports a wide range of configurations to accommodate different workloads and operational requirements. When planning a production deployment, consider the workloads that you intend to run on your {{es}} clusters and {{kib}} instances, as well as your availability, scalability, and security requirements.

To help you plan your deployment, consider the following questions:
* [Does your data need to be highly available?](elastic-cloud-hosted-planning.md#ec-ha)
* [Do you know when to scale?](elastic-cloud-hosted-planning.md#ec-workloads)
* [Do you need to audit security events?](elastic-cloud-hosted-planning.md#ec-audit-logging)

## Does your data need to be highly available? [ec-ha]

With {{ecloud}}, your deployment can be spread across as many as three separate availability zones, each hosted in its own, separate data center. Why this matters:

 * Data centers can have issues with availability. Internet outages, earthquakes, floods, or other events could affect the availability of a single data center. With a single availability zone, you have a single point of failure that can bring down your deployment.
 * Multiple availability zones help your deployment remain available. This includes your {{es}} cluster, provided that your cluster is sized so that it can sustain your workload on the remaining data centers and that your indices are configured to have at least one replica.
 * Multiple availability zones enable you to perform changes to resize your deployment with zero downtime.

We recommend that you use at least two availability zones for production and three for mission-critical systems. Just one zone might be sufficient, if your {{es}} cluster is mainly used for testing or development and downtime is acceptable, but should never be used for production.

:::{admonition} Make sure a single zone can serve your whole workload
Increasing the number of zones should not be used to add more resources. The concept of zones is meant for High Availability (2 zones) and Fault Tolerance (3 zones), but neither will work if the cluster relies on the resources from those zones to be operational.
:::

With multiple {{es}} nodes in multiple availability zones you have the recommended hardware. The next step is to ensure proper index replication. Each index, with the exception of searchable snapshot indices, should have one or more replicas. Use the [index settings API]({{es-apis}}operation/operation-indices-get-settings) to find any indices without replicas:

```sh
GET _all/_settings/index.number_of_replicas
```

Moreover, a high availability (HA) cluster requires at least three master-eligible nodes. For clusters that have fewer than six {{es}} nodes, any data node in the hot tier will also be a master-eligible node. You can achieve this by having hot nodes (serving as both data and master-eligible nodes) in three availability zones, or by having data nodes in two zones and a tiebreaker (will be automatically added if you choose two zones). For clusters that have six {{es}} nodes and beyond, dedicated master-eligible nodes are introduced. When your cluster grows, consider separating dedicated master-eligible nodes from dedicated data nodes. We recommend using at least 4GB RAM for dedicated master nodes.

The data in your {{es}} clusters is also backed up every 30 minutes, 4 hours, or 24 hours, depending on which snapshot interval you choose. These regular intervals provide an extra level of redundancy. We do support [snapshot and restore](/deploy-manage/tools/snapshot-and-restore.md), regardless of whether you use one, two, or three availability zones. However, with only a single availability zone and in the event of an outage, it might take a while for your cluster come back online. Using a single availability zone also leaves your cluster exposed to the risk of data loss, if the backups you need are not usable (failed or partial snapshots missing the indices to restore) or no longer available by the time that you realize that you might need the data (snapshots have a retention policy).

::::{warning}
Clusters that use only one availability zone are not highly
available and are at risk of data loss. To safeguard against data loss,
you must use at least two availability zones.

Note: Snapshots do not restore all configurations (e.g., custom repositories).
Review the full [snapshot contents](https://www.elastic.co/docs/deploy-manage/tools/snapshot-and-restore#snapshot-contents) list to understand recovery limitations.
::::


::::{warning}
Indices with no replica, except for searchable snapshot indices,
are not highly available. You should use replicas to mitigate against
possible data loss.
::::


::::{warning}
Clusters that only have one master node are not highly available and are at risk of data loss. You must have three master-eligible nodes.
::::

## Do you know when to scale? [ec-workloads]

Knowing how to scale your deployment is critical, especially when unexpected workloads hits. Don't forget to [check your performance metrics](../../monitor/access-performance-metrics-on-elastic-cloud.md) to make sure your deployments are healthy and can cope with your workloads.

Scaling with {{ecloud}} is easy: 

* Turn on [deployment autoscaling](/deploy-manage/autoscaling/autoscaling-in-ece-and-ech.md) to let {{ecloud}} manage your deployments by adjusting their available resources automatically.
* Or, if you prefer manual control, log in to the [{{ecloud}} Console](https://cloud.elastic.co?page=docs&placement=docs-body), select your deployment, select *Edit*, and either increase the number of zones or the size per zone.

The recommendation is to scale up the resources within a single zone until the cluster can take the full load (add some buffer to be prepared for a peak of requests), then scale out by adding additional zones depending on your requirements: two zones for High Availability, three zones for Fault Tolerance. 

## Do you need to audit security events? [ec-audit-logging]

Audit logs record security-related events such as authentication attempts, authorization decisions, and changes to users, roles, and indices. Audit logging is not enabled by default and only records events from the moment you enable it. Turning it on ahead of time means the detailed record is already there when you need to investigate a security event.

For production deployments, you should:

1. [Ship your deployment logs to a dedicated monitoring deployment](/deploy-manage/monitor/stack-monitoring/ece-ech-stack-monitoring.md#logging-and-monitoring-production). A single monitoring deployment can receive logs from all your deployments in the same region, so you usually need only one per region. It must run the same major version as the deployments that ship to it, and ideally the same {{stack}} version. Refer to [restrictions and limitations](/deploy-manage/monitor/stack-monitoring/ece-ech-stack-monitoring.md#restrictions-monitoring).
2. [Enable audit logging](/deploy-manage/monitor/stack-audit-logging/enabling-audit-logs.md) for both {{es}} and {{kib}}.

:::{note}
You can also ship a deployment's logs to the deployment itself. This adds indexing and storage load to your production deployment and is less secure, but it's still better than having no audit logs at all.
:::

When you plan the monitoring deployment, keep in mind:

* Shipped logs use the `elastic-cloud-logs` {{ilm-init}} policy, which has no delete phase by default. Add one that matches your retention requirements. Refer to [retention of logging and monitoring indices](/deploy-manage/monitor/stack-monitoring/ece-ech-stack-monitoring.md#logging-and-monitoring-retention).
* Audit logs can be high-volume. Size the monitoring deployment accordingly, and [configure which events are logged](/deploy-manage/monitor/stack-audit-logging/configuring-audit-logs.md) or use [ignore policies](/deploy-manage/monitor/stack-audit-logging/logfile-audit-events-ignore-policies.md) to reduce volume.

## Minimum size recommendations for production use [ec-minimum-recommendations]

To ensure optimal performance and cluster stability in your production environment, we recommend adhering to the following minimum size guidelines. Deviating from these recommendations may lead to performance issues and cluster instability. For an enhanced user experience, consider planning your deployment capacity above these minimum recommendations, and adjust sizing based on your specific use case.

* **{{es}} nodes**: You should ensure that each {{es}} node in your cluster has at least 4 GB of RAM, across all [node roles](/deploy-manage/distributed-architecture/clusters-nodes-shards/node-roles.md) and [data tiers](/manage-data/lifecycle/data-tiers.md). Below this size, features such as [logging and monitoring](/deploy-manage/monitor/stack-monitoring/ece-ech-stack-monitoring.md), [machine learning](/explore-analyze/machine-learning.md), [Watcher](/explore-analyze/alerting/watcher.md), and [ILM](/manage-data/lifecycle/index-lifecycle-management.md) can cause service interruptions.
* **Clusters with dedicated master nodes**: For clusters with [dedicated master nodes](/deploy-manage/distributed-architecture/clusters-nodes-shards/node-roles.md#master-node-role), you should use at least 4 GB of RAM for each dedicated master node. This advice does not apply to 1 GB RAM tiebreaker nodes, which auto-deploy in two-zone setups. If a tiebreaker consistently experiences [high JVM memory pressure](/troubleshoot/elasticsearch/high-jvm-memory-pressure.md), scale to three zones so the cluster uses dedicated master nodes instead of the 1 GB tiebreaker.
* **{{kib}} instances**: You should ensure that each {{kib}} instance in your cluster has at least 2 GB of RAM. Below this size, Platinum and Enterprise features such as [security detections and alerts](/solutions/security/detect-and-alert.md), [reporting](/explore-analyze/report-and-share.md), [workflows](/explore-analyze/workflows.md), and [Agent Builder](/explore-analyze/ai-features/elastic-agent-builder.md) can cause service interruptions. {{kib}} instances in {{ech}} deployments created in May 2026 or later have 2 GB of RAM by default.
* **Integrations Server instances**: You should ensure that each Integrations Server instance in your cluster has at least 1 GB of RAM. Refer to [Fleet Server scalability](/reference/fleet/fleet-server-scalability.md#scaling-recommendations) for recommendations.
