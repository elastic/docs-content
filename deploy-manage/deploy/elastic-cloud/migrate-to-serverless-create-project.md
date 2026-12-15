---
navigation_title: Create the destination project
description: Choose a project type and region for your Serverless migration, then create the project and configure access and initial search capacity.
applies_to:
  serverless: ga
products:
  - id: cloud-serverless
type: how-to
---

# Create the destination project [migrate-to-serverless-create]

![Serverless migration process, step 2 of 4. Assess, create project, prepare and test, and switch to production. The preparation cycle runs from Prepare to Transfer data to Test and validate and back to Prepare. Create project is the current phase.](/deploy-manage/images/serverless-migration-navigation-grouped-create-project.svg)

Previous: [1. Assess](migrate-to-serverless-assess.md) · Next: [3.1 Prepare destination](migrate-to-serverless-prepare.md)

* * *

Create the {{serverless-short}} project that receives your migrated data and configuration, and set up access for the tools you use during the migration.

## Before you begin [migrate-to-serverless-create-before-you-begin]

Make sure your {{ecloud}} account has permission to create {{serverless-short}} projects.

## Choose a project type

{{serverless-short}} projects are designed for specific use cases. The project type determines which features are available and how you work with them in {{kib}}. Use the [project type comparison](serverless.md#get-started) to find a fit for the use cases you plan to migrate. To check a specific capability from your assessment, refer to the table for that project type in [Compare features](differences-from-other-elasticsearch-offerings.md#elasticsearch-differences-serverless-infrastructure-management).

For {{observability}} and {{elastic-sec}} projects, select an [{{observability}} feature tier](/solutions/observability/observability-serverless-feature-tiers.md) or a [Security feature tier](/solutions/security/security-serverless-feature-tiers.md) that supports the features you need.

:::{note}
If a single project can't support all the use cases you plan to migrate, consider separate projects. Decide which workloads and assets to migrate to each project, then follow the rest of this guide for each one.
:::

## Create the project and configure access

::::::{stepper}

:::::{step} Choose a cloud provider and region

Choose a cloud provider and [region](regions.md) that meet your data residency requirements and keep the project close to your applications and ingestion tools. The region is fixed when you create the project.

If you require [private connectivity](/deploy-manage/security/private-connectivity.md), confirm that the provider and region support the connection you need.

:::::

:::::{step} Create the destination project

[Create the destination project](create-serverless-project.md) of the selected type in {{ecloud}}. Then [find the project's connection details](find-connection-details-serverless.md), including the {{es}} and {{kib}} endpoints.

:::::

:::::{step} (Optional) Configure network access

If you attach a [network security policy](/deploy-manage/security/network-security.md) to the destination, allow access from the environment where you run the migration. {{serverless-short}} projects accept public traffic by default, but after you attach a policy, traffic that does not match it is denied.

:::::

:::::{step} Create a temporary migration API key

To migrate data and configuration, create an API key with administrative access to the destination project's {{es}} and {{kib}} APIs. This key is temporary and will be revoked when the migration is complete. Store it securely.

Use either of the following options.

- [{{serverless-short}} project API key](/deploy-manage/api-keys/serverless-project-api-keys.md). Sign in to {{kib}} on the destination project with the [**Admin** role](/deploy-manage/users-roles/cloud-organization/user-roles.md#general-assign-user-roles-table) and create the key without restricting its privileges.
- [{{ecloud}} API key](/deploy-manage/api-keys/elastic-cloud-api-keys.md#project-access). Assign the **Admin** role for the destination project and set **API access** to **{{es}} and {{kib}} API**.

:::{note}
If you migrate [{{elastic-sec}} detection rules](migrate-to-serverless-prepare.md#migrate-to-serverless-security-rules) or [Elastic {{observability}} rules](migrate-to-serverless-prepare.md#migrate-to-serverless-observability-rules), plan the roles and credentials the rules need to run in the new project. Prepare that access before importing or enabling rules, as described in each procedure.
:::

:::::

::::::

## Search capacity and performance [migrate-to-serverless-initial-capacity]

Choose the initial [project settings](project-settings.md) based on your expected data volume, query latency targets, and peak search load. Review the [billing dimensions](/deploy-manage/cloud-organization/billing/serverless-project-billing-dimensions.md) for your project type when weighing capacity and cost.

- **{{es-serverless}}:** Choose [Search Power](project-settings.md#elasticsearch-manage-project-search-power-settings) for your expected search load. Consider [Minimum Search VCUs](project-settings.md#minimum-search-vcus) if you need capacity ready ahead of a planned increase in traffic. For time series data, use document `@timestamp` values to check what will fall within the [Search Boost Window](project-settings.md#elasticsearch-search-boost-window). If many documents have similar timestamps, a large volume can leave the window at once, changing search capacity and performance.
- **{{es}} {{vectordb}}:** Use [Search Power](project-settings.md#elasticsearch-manage-project-search-power-settings) to reserve search capacity for your peak query concurrency and latency requirements. Reserved capacity stays fixed as query load changes.
- **{{obs-serverless}} and {{sec-serverless}}:** Search capacity is sized according to the volume of search-ready data and does not scale automatically with query load. Review [Observability search capacity](/troubleshoot/observability/search-capacity.md) or [Security detection rule performance](/solutions/security/detect-and-alert/plan-rule-performance.md) for your workload. Contact [Elastic Support](/troubleshoot/index.md#contact-us) if you need more capacity or a wider search-ready window.

If you're unsure, start testing with the default settings. You can adjust the search settings available for your project type later based on your [performance test results](migrate-to-serverless-test-and-validate.md#performance-testing) or as part of [production validation](migrate-to-serverless-production.md#migrate-to-serverless-production-validation).

## Next step

Continue to [Prepare the destination](migrate-to-serverless-prepare.md).
