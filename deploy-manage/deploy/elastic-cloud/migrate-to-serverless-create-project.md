---
navigation_title: Create the destination project
description: Create a Serverless destination project and configure connectivity and access for migration.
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

Confirm the project type you selected during assessment. For {{observability}} and {{elastic-sec}} projects, select an [{{observability}} feature tier](/solutions/observability/observability-serverless-feature-tiers.md) or a [Security feature tier](/solutions/security/security-serverless-feature-tiers.md) that supports the features you need.

% TODO: Expand this page to cover decisions readers need to make when creating the project or before the first data transfer.
% Cover three checks when choosing a cloud provider and region.
% - Match data residency requirements and consider latency from clients and data sources.
% - If private connectivity is required, confirm support for the provider, region, and feature tier.
% - If using reindex from remote, verify that the new project can reach a supported source endpoint. Link to Transfer data for the procedure.
% Cover initial capacity, cost, and performance by project type. Link to the relevant [project settings](project-settings.md), the [performance and capacity guidance](migrate-to-serverless-production.md#migrate-to-serverless-production-validation), and the [later validation checks](migrate-to-serverless-test-and-validate.md#migrate-to-serverless-test) for query latency and indexing throughput.
% Review the performance guidance across Create project, Test and validate, and Production together. Explain where readers choose initial settings, test them with representative workloads, and confirm them with production traffic. Check for overlap and link to shared details.
% Once the scope is clear, decide whether sequential tasks warrant a stepper or whether the decisions are easier to consult in subsections.

1. [Create the destination project](create-serverless-project.md) of the selected type in {{ecloud}}. Use an account with permission to create {{serverless-short}} projects. Then [find the project's connection details](find-connection-details-serverless.md), including the {{es}} and {{kib}} endpoints.
2. If you attach a [network security policy](/deploy-manage/security/network-security.md) to the destination, allow access from the environment where you run the migration. {{serverless-short}} projects accept public traffic by default, but after you attach a policy, traffic that does not match it is denied.
3. While signed in with the [Admin role](/deploy-manage/users-roles/cloud-organization/user-roles.md#general-assign-user-roles-table) on the destination project, create a temporary [{{serverless-short}} project API key](/deploy-manage/api-keys/serverless-project-api-keys.md) to migrate data and configuration. Do not restrict its security privileges so it can access the {{es}} and {{kib}} resources required by the migration procedures in this guide. Store it securely.

:::{note}
If you migrate [{{elastic-sec}} detection rules](migrate-to-serverless-prepare.md#migrate-to-serverless-security-rules) or [Elastic {{observability}} rules](migrate-to-serverless-prepare.md#migrate-to-serverless-observability-rules), plan the roles and credentials the rules need to run in the new project. Prepare that access before importing or enabling rules, as described in each procedure.
:::

## Next step

Continue to [Prepare the destination](migrate-to-serverless-prepare.md).
