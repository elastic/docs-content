---
navigation_title: Test and validate
description: Test the migrated solution with representative clients and decide whether to refine, recreate, or keep the Serverless destination.
applies_to:
  serverless: ga
products:
  - id: cloud-serverless
type: how-to
---

# Test and validate the destination [migrate-to-serverless-validation]

**Serverless migration process**

:::{image} /deploy-manage/images/serverless-migration-navigation-grouped-test-and-validate.svg
:alt: Assess, create project, prepare and test, and switch to production. The preparation cycle runs from Prepare to Transfer data to Test and validate and back to Prepare. Test and validate is the current procedure.
:::

Previous: [Prepare destination](migrate-to-serverless-prepare.md) · Next: [Switch to production](migrate-to-serverless-production.md)

At this stage of the migration, test your solution end to end in {{serverless-short}} to validate that it works as expected before switching to production.

## Before you begin

Before testing the destination:

- [Prepare the configuration and assets](migrate-to-serverless-prepare.md) your solution uses.
- [Transfer representative data](migrate-to-serverless-transfer-data.md) for the queries and workflows you need to test.

## Verify the solution with test clients [migrate-to-serverless-test]

The checks for each asset during preparation confirm that individual resources are ready. Use test clients to verify that they work together as a solution before changing production connections.

Use the following areas as a reference, and adapt or extend the checks to cover your solution's workflows.

**Client connections and permissions**

Test clients include any tools or applications your solution uses to read or index data, such as Beats, {{agent}}, {{ls}}, and your own applications. Test at least one instance of each client type:

- Confirm that it connects to the destination and authenticates.
- Perform its required operations and confirm that its permissions allow them.
- Review client logs and responses for errors, including `429` responses.

**Indexing and processing**

Send representative documents and confirm that they reach the intended indices or data streams with the expected fields and values. Include the processing features your solution uses:

- Exercise enrich, inference, and failure handling where applicable.
- Test any `@custom` extensions through the integration pipeline that calls them.

To investigate pipeline processing, use [the simulate pipeline API]({{es-serverless-apis}}operation/operation-ingest-simulate) with documents as they arrive before processing.

**Application queries**

Run representative searches, filters, and aggregations used by your applications. Compare source and destination results for the same transferred dataset and time range, considering any intentional changes.

**Kibana experience**

Open the dashboards and views your users rely on in each required space. Check that they show the expected data and that filters, links, and navigation work with the migrated resources.

**Solution features**

Run controlled tests of the rules, workflows, machine learning jobs, and inference features you use. Confirm the expected results and use test destinations for notifications or other external actions.

**Performance testing (optional)**

If performance is critical to your migration decision, consider additional load testing based on your requirements and testing resources. Include queries over recent and historical data.

For {{es}} projects, test with the intended [Search Power and Search Boost Window settings](project-settings.md#elasticsearch-manage-project-search-ai-lake-settings), which affect search resources and the volume of data kept search-ready.

## Evaluate the results and decide how to proceed [migrate-to-serverless-reuse]

Use the test results to decide your next action:

- **Continue preparing:** If the solution needs changes, return to the relevant [preparation steps](migrate-to-serverless-prepare.md) and repeat the affected tests. If you need a clean destination, you can [create a new project](migrate-to-serverless-create-project.md) and repeat preparation.
- **Keep the tested project:** If you intend to use it for production, identify test data and provisional copies to remove, verified copies of stable data to retain, and any configuration to update.

Once the destination is validated and you have identified the data and configuration still to transfer, continue to [Complete the migration and switch to production](migrate-to-serverless-production.md).
