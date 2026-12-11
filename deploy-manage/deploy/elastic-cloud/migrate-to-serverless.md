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

The Serverless migration guide brings together the procedures for moving your Elastic environment to {{serverless-full}}, whether you start from {{ech}}, {{ece}}, {{eck}}, or a self-managed {{es}} cluster. It takes you from assessing your current setup to running your workloads in production.

With {{serverless-short}}, Elastic manages the underlying infrastructure, scaling, and backups. Elastic continuously updates your project, so you get new features and improvements as they become available for your project without having to schedule upgrades.

Moving an entire environment can be complex. With a representative subset of your data and configuration, you might have a working test environment in a few hours or a couple of days. Testing and validating your workflows and moving to production can take days or weeks, depending on the size and complexity of your environment.

## Migration overview [migrate-to-serverless-order]

The migration process includes these phases:

1. **[Assess your existing environment](migrate-to-serverless-assess.md):** Review your use cases to identify a candidate project type. Inventory the resources your environment depends on. Check what the destination supports and what you need to adapt.
2. **[Create the destination project](migrate-to-serverless-create-project.md):** Confirm the project type and feature tier, then set up connectivity and access.
3. **[Prepare and test the destination](migrate-to-serverless-prepare.md):** Migrate or recreate the assets you need, [transfer data](migrate-to-serverless-transfer-data.md), and [validate your workflows end to end](migrate-to-serverless-test-and-validate.md). Refine the project and retest as needed.
4. **[Switch production traffic to {{serverless-short}}](migrate-to-serverless-production.md):** Complete the final data and configuration transfer, point your applications and ingestion tools to {{serverless-short}}, and validate your production workflows before retiring the source. The proposed approach pauses source writes and configuration changes during the final transfer. If that pause doesn't fit your workload, review the [alternative migration approaches](migrate-to-serverless-production.md#migrate-to-serverless-alternatives).

:::{image} /deploy-manage/images/serverless-migration-proposed-order.svg
:alt: Four migration phases, with a loop to refine or recreate the destination and test it again before switching to production.
:::

Start with [Assess your existing environment](migrate-to-serverless-assess.md).
