---
applies_to:
  stack: ga
products:
  - id: kibana
  - id: cloud-enterprise
  - id: cloud-hosted
  - id: cloud-kubernetes
  - id: elasticsearch
---
# Plan your upgrade

Use this guide to choose a target {{stack}} version, check which components need to change, and decide the order in which to upgrade them. It covers {{ech}}, {{ece}}, {{eck}}, and self-managed clusters. Once you have a plan, follow the [preparation steps](./prepare-to-upgrade.md) to get your {{es}} deployment or cluster ready for the upgrade.

* Plan for an appropriate amount of time to complete the upgrade. Depending on your configuration and the size of your cluster, the process might take a few minutes or several hours. In more complex environments, the process can take up to a few weeks or more to complete.
* Consider opening a [support case](https://support.elastic.co/) with Elastic to alert our Elastic Support team of your system change. If you need additional assistance, [Elastic Consulting Services](https://www.elastic.co/consulting) provides the technical expertise and step-by-step approach for upgrading your environment.
* Schedule a system maintenance window within your organization.
* When possible, test the upgrade in a non-production environment first.

## Compatibility checks

Verify that the components that interact with your deployment or cluster are compatible with your target version of {{es}}.

### Checks for all deployment types

**{{es}} upgrade path**
:   Check the [supported upgrade paths](../upgrade.md#upgrade-paths) to determine whether you can upgrade directly to your target version. Include any required intermediate versions in your plan.

**Ingest component compatibility**
:   Confirm that your ingest components, such as {{beats}}, {{ls}}, or {{agent}}, are compatible with the target {{es}} version. If they’re not, upgrade them first. Refer to [conduct a component inventory](#conduct-a-component-inventory) for guidance.

    For ingest tools you install directly on a host, check the [operating system support matrix](https://www.elastic.co/support/matrix#matrix_os) for the version you plan to run.

**Client and REST API compatibility**
:   If you use custom-developed applications or clients, ensure the [{{es}} client libraries](/reference/elasticsearch-clients/index.md) are compatible with the target version. If your applications use deprecated or removed APIs, then you might need to update the client code first.

    :::{note}
    By default, 8.x {{es}} clients are compatible with 9.x and use [REST API compatibility](elasticsearch://reference/elasticsearch/rest-apis/compatibility.md) to maintain compatibility with the 9.x {{es}} cluster.
    REST API compatibility is a per-request opt-in feature that can help REST clients mitigate non-compatible (breaking) changes to the REST API.
    :::

**Index compatibility for major upgrades**
:   When you plan a major upgrade, check which version of {{es}} created your indices. For an upgrade from 8.x to 9.x, set aside time to resolve incompatibilities for indices created in 7.x or earlier. Follow the [preparation steps for upgrades from 8.x](./prepare-to-upgrade.md#prepare-upgrade-from-8.x) to identify and resolve incompatible indices with the Upgrade Assistant.

### Checks by deployment type

#### {{ech}}

In the {{ecloud}} console, you can select only target versions that support a direct upgrade from your deployment's current version. A version that requires an intermediate upgrade can appear as an unavailable option.

#### {{ece}}

Check that your ECE version [supports the target {{stack}} version](/deploy-manage/deploy/cloud-enterprise/manage-elastic-stack-versions.md#ece_most_recent_elastic_stack_packs). If the target requires a later ECE version, [upgrade ECE first](/deploy-manage/upgrade/orchestrator/upgrade-cloud-enterprise.md).

#### {{eck}}

Check that your ECK operator version [supports the target {{stack}} version](/deploy-manage/deploy/cloud-on-k8s.md#stack-compatibility). If the target requires a later operator version, [upgrade ECK first](/deploy-manage/upgrade/orchestrator/upgrade-cloud-on-k8s.md).

#### Self-managed clusters

* **Operating system support.** Verify that the target versions of {{es}} and {{kib}} support the operating systems you run them on. Refer to the [Product and Operating System support matrix](https://www.elastic.co/support/matrix#matrix_os).
* **OpenJDK compatibility.** We strongly recommend using the OpenJDK Java Virtual Machine (JVM) bundled with {{es}}. If you use your own JVM, check the [Product and JVM support matrix](https://www.elastic.co/support/matrix#matrix_jvm) to verify that your JVM is supported by the target {{es}} version.
* **FIPS compliance.** If you run {{es}} in FIPS mode, verify that your JDK and FIPS-certified Java security provider are supported by the target version. Review the [FIPS requirements](/deploy-manage/security/fips.md) and [upgrade considerations](/deploy-manage/security/fips-es.md#fips-upgrade-considerations) for configuration changes you might need to make.


## Conduct a component inventory

When you plan to upgrade your deployment, it is very important to map all the components that are being used in the {{stack}}, and check if they are compatible with the {{es}} version you plan to upgrade to by reviewing the [Product compatibility support matrix](https://www.elastic.co/support/matrix#matrix_compatibility).

::::{note}
If any of your ingest components does not support the {{es}} version you plan to upgrade to, you need to upgrade that component to a version that supports the desired {{es}} version before upgrading {{es}}.
::::

As part of the upgrade plan, you will also have to determine if you want to upgrade the ingest components to the same version as {{es}}, after the upgrade of {{es}} and {{kib}}.

While not comprehensive, here’s a list of the components you should check:

* {{es}}
* {{es}} Hadoop
* {{es}} plugins
* {{es}} clients
* {{ls}}
* {{ls}} plugins
* {{beats}}
* {{beats}} modules
* {{apm-agent}}
* APM server
* {{agent}}
* {{fleet}}
* Security
* Browsers
* External services (Kafka, etc.)

:::{tip}
When you do your inventory, you can [enable audit logging](/deploy-manage/monitor/stack-audit-logging/enabling-audit-logs.md) to evaluate resources accessing your deployment.
:::

## Test in a non-production environment

We highly recommend testing the upgrade process in a non-production environment before applying changes to your production environment. To ensure meaningful results, your test and production environments should be configured as similarly as possible. Consider validating the following areas:

* Enrichment information
* Plugins
* Mapping
* Index lifecycle management (ILM)
* Snapshot lifecycle management (SLM)
* Index templates
* {{ml-cap}} jobs
* Inbound sample data
* Live data
* Performance
* Outbound integrations
* Dashboards
* Alerts
* Authentication

During your upgrade tests, pay particular attention to the following aspects:

**Cluster stability**
:    Does the new version of {{es}} form a stable healthy cluster?

**Indexing and search performance**
:    Does the new version of {{es}} perform the same (or better) than the current one on your specific workload and data?

**Snapshots**
:    Do all of your snapshot repositories work correctly and pass [repository analysis]({{es-apis}}operation/operation-snapshot-repository-analyze)?

## Upgrade order

When upgrading the {{stack}}, the process begins with {{es}}, followed by {{kib}}, which must always be aligned in terms of versioning. Other components can remain on earlier versions as long as they are compatible with the target {{es}} version, though we recommend upgrading them as well to benefit from the latest features and fixes.

In general, you should upgrade the components of your {{stack}} in the following order:

1. {{es}}
2. {{kib}} (must be kept aligned with the {{es}} version)
3. {{fleet-server}} and Elastic APM (if used)
4. Ingest tools ({{beats}}, {{agent}}, {{ls}}, etc.) and {{es}} client libraries

If your deployment runs on {{ech}} or {{ece}}, the platform upgrades the components it hosts in the required order as part of a single plan. This includes {{fleet-server}} and APM when they run as part of the Integrations Server. Plan upgrades for any external components separately, based on their compatibility with the target {{es}} version.

::::{note}
If you use a separate [monitoring cluster](/deploy-manage/monitor/stack-monitoring.md#production-architecture), upgrade the monitoring cluster before the production cluster.

The monitoring cluster should be running the same version, or a newer one, than the clusters being monitored. It cannot monitor clusters running a newer version of the {{stack}}. If necessary, the monitoring cluster can monitor clusters running the latest release of the previous major version.
::::

## Example of an upgrade plan

Let's assume you are running all {{stack}} components in version 8.14 and your main goal is to upgrade {{es}} and {{kib}} to the latest {{version.stack}}, without requiring to upgrade the ingest components ({{beats}}, {{agent}}, and {{ls}}) except when required by the [upgrade paths](../upgrade.md#upgrade-paths).

The minimum steps your plan should include are:

1. Upgrade {{es}} and {{kib}} to the latest 8.19 version, as a requirement for the major upgrade to {{version.stack}}.
2. Upgrade all ingest components to the latest 8.19 version, as otherwise they won't be compatible with {{es}} running {{version.stack}}.
3. Follow all [preparation steps](./prepare-to-upgrade.md) and use the upgrade assistant to ensure the cluster is ready for a major upgrade.
4. Upgrade {{es}} and {{kib}} to {{version.stack}}.

## Next steps

After you’ve planned your upgrade and defined a clear upgrade path for all the components, you can proceed to the [upgrade preparations](/deploy-manage/upgrade/prepare-to-upgrade.md).