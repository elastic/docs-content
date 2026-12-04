---
navigation_title: Migrate to Serverless
description: Assess your existing solution, prepare and test a Serverless project, and plan the move to production.
applies_to:
  serverless: ga
products:
  - id: cloud-serverless
type: overview
---

# Migrate to {{serverless-full}}

Moving to {{serverless-full}} involves creating a project and adapting your existing solution to it. You can transfer supported user data and export some configuration, while other components require manual setup or redesign. The work involved depends on the features and integrations your solution uses.

You can test the workflows you rely on with a subset of your data before switching production traffic.

## Migration overview [migrate-to-serverless-order]

The migration process includes these phases:

1. **[Assess your existing solution](migrate-to-serverless-assess.md):** Review your use cases to identify a candidate project type. Inventory the resources and dependencies your solution uses. Check what the destination supports and what you need to adapt.
2. **[Create the destination project](migrate-to-serverless-create-project.md):** Confirm the project type and feature tier, then set up connectivity and access.
3. **[Prepare and test the destination](migrate-to-serverless-prepare.md):** Migrate or recreate the assets you need, [transfer data](migrate-to-serverless-transfer-data.md), and [validate the solution end to end](migrate-to-serverless-test-and-validate.md). Refine the project and retest as needed.
4. **[Switch to production](migrate-to-serverless-production.md):** Finish transferring data and configuration, switch production traffic, and validate the destination before retiring the source. The proposed approach pauses source writes and configuration changes during the final transfer. If that pause doesn't fit your workload, review the [alternative migration approaches](migrate-to-serverless-production.md#migrate-to-serverless-alternatives).

:::{image} /deploy-manage/images/serverless-migration-proposed-order.svg
:alt: Four migration phases, with a loop to refine or recreate the destination and test it again before switching to production.
:::

Start with [Assess your existing solution](migrate-to-serverless-assess.md).
