---
navigation_title: Migrate to Serverless
description: Assess your existing environment, prepare and test a Serverless project, and plan the move to production.
applies_to:
  serverless: ga
products:
  - id: cloud-serverless
type: overview
---

# Migrate to {{serverless-full}}

With {{serverless-short}}, Elastic manages the underlying infrastructure, scaling, and backups. Elastic continuously updates your project, so you get new features and improvements as they become available for your project without having to schedule upgrades.

Use this guide to move your Elastic environment to {{serverless-full}} from {{ech}}, {{ece}}, {{eck}}, or a self-managed {{es}} cluster. It takes you from assessing your current setup to running your workloads in production.

## Source versions [migrate-to-serverless-source-version]

There is no minimum {{stack}} version required to migrate to {{serverless-full}}. You can [transfer data](migrate-to-serverless-transfer-data.md) from older releases, including 7.x and 8.x, using {{ls}} or reindex from remote. Both methods require access to the `_source` field of the documents you copy.

However, your source version can affect which methods you can use to transfer {{kib}} content and other {{stack}} configuration. Some APIs might be unavailable in older releases, and some export and import APIs have explicit version requirements. For example, check the [version compatibility rules for {{kib}} saved objects](/explore-analyze/find-and-organize/saved-objects.md#_compatibility_across_versions) before using saved object export and import to transfer resources such as dashboards, Lens and other saved visualizations, saved queries, and data views.

Migrating configuration from older releases can require more manual work. If a transfer method is unavailable for your source version, you can still migrate supported resources by using other APIs with adjusted request bodies or by configuring them manually from scratch in the destination project.

When feasible, we recommend upgrading your source deployment to the latest supported {{stack}} release before migrating.

## Migration overview [migrate-to-serverless-order]

Moving an entire environment can be complex. With a representative subset of your data and configuration, you might have a working test environment in a few hours or a couple of days. Testing and validating your workflows and moving to production can take days or weeks, depending on the size and complexity of your environment.

The migration process includes these phases:

1. **[Assess your existing environment](migrate-to-serverless-assess.md):** Identify your use cases and inventory the resources your environment depends on. Check what {{serverless-short}} supports and what you need to adapt.
2. **[Create the destination project](migrate-to-serverless-create-project.md):** Choose a project type and region, then create the project and set up connectivity and access.
3. **[Prepare and test the destination](migrate-to-serverless-prepare.md):** Migrate or recreate the assets you need, [transfer data](migrate-to-serverless-transfer-data.md), and [validate your workflows end to end](migrate-to-serverless-test-and-validate.md). Refine the project and retest as needed.
4. **[Switch production traffic to {{serverless-short}}](migrate-to-serverless-production.md):** Complete the final data and configuration transfer, point your applications and ingestion tools to {{serverless-short}}, and validate your production workflows before retiring the source. The proposed approach pauses source writes and configuration changes during the final transfer. If that pause doesn't fit your workload, review the [alternative migration approaches](migrate-to-serverless-production.md#migrate-to-serverless-alternatives).

:::{image} /deploy-manage/images/serverless-migration-proposed-order.svg
:alt: Four migration phases, with a loop to refine or recreate the destination and test it again before switching to production.
:::

Start with [Assess your existing environment](migrate-to-serverless-assess.md).
