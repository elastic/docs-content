---
navigation_title: Upgrade on {{ech}}
mapped_pages:
  - https://www.elastic.co/guide/en/cloud-heroku/current/ech-upgrading-v7.html
  - https://www.elastic.co/guide/en/cloud-heroku/current/ech-upgrading-v6.html
  - https://www.elastic.co/guide/en/cloud-heroku/current/ech-upgrading-v5.html
applies_to:
  deployment:
    ess: ga
products:
  - id: cloud-hosted
  - id: elasticsearch
  - id: kibana
---

# Upgrade on {{ech}} (ECH)

When you upgrade your deployment from the {{ecloud}} console, {{ech}} upgrades the components it hosts, including {{es}}, {{kib}}, and any {{integrations-server}}, in a single plan. To also change capacity, plugins, or availability zones, you can [edit your deployment configuration](/deploy-manage/deploy/elastic-cloud/configure.md) as part of the same plan.

{{ecloud}} only supports and enables upgrades to released versions that comply with the supported [upgrade paths](/deploy-manage/upgrade.md#upgrade-paths). Release candidate builds and master snapshots are not supported.

## Before you begin

Before you upgrade your {{ech}} deployment, make sure to [plan your upgrade](/deploy-manage/upgrade/plan-upgrade.md) and follow the [preparation steps](/deploy-manage/upgrade/prepare-to-upgrade.md), with special attention to the following items:

- Review [breaking changes](/release-notes/index.md) and any relevant deprecation logs. Make any necessary changes and, when possible, [test the upgrade in a non-production environment](/deploy-manage/upgrade/plan-upgrade.md#test-in-a-non-production-environment) before upgrading production.
- [Verify that your clients are compatible](/deploy-manage/upgrade/plan-upgrade.md#compatibility-checks) with the target version.
- Make sure your cluster has a recent, successful snapshot. If it doesn't, [take a snapshot on demand](/deploy-manage/upgrade/prepare-to-upgrade.md#create-a-snapshot-for-backup) before you start the upgrade.

## Availability during upgrades

For deployments with nodes in more than one availability zone, you can perform upgrades and cluster configuration changes with no downtime. Deployments with nodes in only one zone might experience downtime during these operations.

When {{kib}} instances are upgraded, all instances are shut down simultaneously, making {{kib}} temporarily inaccessible, even if it's deployed across multiple zones.

If your indices are not highly available (configured with at least one replica), or if certain components of your deployment run in only one zone, you might experience availability issues for requests that depend on that specific data or component, while the affected nodes are being restarted.

Refer to [Plan for production](/deploy-manage/deploy/elastic-cloud/elastic-cloud-hosted-planning.md) for more information about High Availability (HA) on ECH.

## Check your {{kib}} instance size 

:::{include} /deploy-manage/upgrade/deployment-or-cluster/_snippets/kib-instance-size.md
:::

[Learn how to edit settings for existing deployments](/deploy-manage/deploy/elastic-cloud/configure.md).

:::{note}
{{kib}} instances in {{ech}} deployments created in May 2026 or later have 2 GB of RAM by default. 
Increasing the instance size above 1 GB [affects billing](/deploy-manage/cloud-organization/billing/billing-faq.md#faq-included).
:::

## Perform the upgrade [perform-cloud-upgrade]

::::{note}
The steps in this section focus on upgrading from the {{ecloud}} UI. If you want to perform the upgrade through the API, use the dedicated [Upgrade deployment endpoint]({{cloud-apis}}operation/operation-upgrade-deployment).
::::

Log in to your {{ecloud}} environment:

1. Log in to the [{{ech}} console](https://cloud.elastic.co/login).
2. Select your deployment on the home page in the {{ech}} card or go to the **Hosted deployments** page.

   Narrow your deployments by name, ID, or choose from several other filters. To customize your view, use a combination of filters, or change the format from a grid to a list.


To upgrade a deployment:

1. In the **Deployment version** section, click **Upgrade**.
2. Select the appropriate version you're upgrading to.
3. Click **Upgrade**, then **Confirm upgrade**. The new configuration takes a few minutes to create.

    ::::{note}
    If any incompatibilities are detected when you attempt to upgrade, the UI provides a link to the Upgrade Assistant, which checks for deprecated settings in your cluster and indices and helps you resolve them. If there are any issues that would prevent a successful upgrade, the upgrade is blocked. After resolving the issues, return to the **Hosted deployments** page and restart the upgrade. Also check the [release notes](/release-notes/index.md) to stay aware of changes and known issues for the version you're upgrading to.
    ::::

Snapshots
:   For major upgrades, {{ech}} automatically attempts to take a snapshot before and after the upgrade. Snapshots taken with the previous major version of {{es}} remain in the snapshot repository.

## Archived settings [archived-settings]

:::{include} _snippets/archived-settings-post.md
:::

## Next steps

Once you've successfully upgraded on {{ech}}, you can [upgrade your ingest components](/deploy-manage/upgrade/ingest-components.md), such as {{ls}}, {{agents}}, or {{beats}}, to match your deployment's new version.
