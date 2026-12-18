---
navigation_title: Test and validate
description: Validate the new environment with test clients and decide whether to refine, recreate, or keep the Serverless project.
applies_to:
  serverless: ga
products:
  - id: cloud-serverless
type: how-to
---

# Test and validate the destination [migrate-to-serverless-validation]

![Serverless migration process, step 3 of 4. Assess, create project, prepare and test, and switch to production. The preparation cycle runs from Prepare to Transfer data to Test and validate and back to Prepare. Test and validate is the current procedure.](/deploy-manage/images/serverless-migration-navigation-grouped-test-and-validate.svg)

Previous: [3.1 Prepare destination](migrate-to-serverless-prepare.md) | [3.2 Transfer data](migrate-to-serverless-transfer-data.md) · Next: [4. Switch to production](migrate-to-serverless-production.md)

* * *

Test the new environment end to end before switching to production.

## Before you begin

Before testing the destination:

- [Prepare the configuration and assets](migrate-to-serverless-prepare.md) you need in the new project.
- [Transfer representative data](migrate-to-serverless-transfer-data.md) for the queries and workflows you need to test.

## Verify the destination with test clients [migrate-to-serverless-test]

The checks you ran during preparation confirm that individual resources are ready. Use test clients to verify that those resources work together.

Use the following checks as a starting point and adapt or extend them to cover your use cases.

### Client connections and permissions

Use the same types of clients you rely on to read or index data, such as Beats, {{agent}}, {{ls}}, and your own applications. Test at least one instance of each client type:

- Confirm that it connects to the destination and authenticates.
- Perform its required operations and confirm that its permissions allow them.
- Review client logs and responses for errors, including `429` responses.

Where possible, rehearse moving test clients from the source to the destination using the procedure you plan to follow during the production transition. For {{fleet}}-managed {{agent}}s, use a test agent enrolled in the source and follow the [agent migration instructions](/reference/fleet/migrate-elastic-agent.md#migrate-elastic-agent-migrated-agents) to move it to the destination. Confirm that it uses the intended policy and continues collecting and delivering data.

### Indexing and processing

Send representative documents and confirm that they reach the intended indices or data streams with the expected fields and values. Include the processing features you use:

- Exercise enrich, inference, and failure handling where applicable.
- Test any `@custom` extensions through the integration pipeline that calls them.

To investigate pipeline processing, use [the simulate pipeline API]({{es-serverless-apis}}operation/operation-ingest-simulate) with documents as they arrive before processing.

### Application queries

Run representative searches, filters, and aggregations used by your applications. Compare source and destination results for the same transferred dataset and time range, considering any intentional changes.

### Kibana experience

Open the dashboards and views your users rely on in each required space. Check that they show the expected data and that filters, links, and navigation work with the migrated resources.

### Elastic solution features

Run controlled tests of the rules, workflows, machine learning jobs, and inference features you use. Confirm the expected results and use test destinations for notifications or other external actions.

### Performance testing

Measure query latency and indexing throughput with representative workloads. Include queries over recent and historical data. If dashboards, rules, and application queries normally run together, test them together. Account for differences between test and production data volumes when interpreting the results.

Compare the results with your performance requirements. If the results fall short, review the [search capacity options for your project type](migrate-to-serverless-create-project.md#migrate-to-serverless-initial-capacity) and repeat the affected tests after making changes.

## Evaluate the results and decide how to proceed [migrate-to-serverless-reuse]

Use the test results to decide your next action:

- **Continue preparing:** If the new environment needs changes, return to the relevant [preparation steps](migrate-to-serverless-prepare.md) and repeat the affected tests.
- **Prepare for production:** If the new environment works as expected, decide whether to keep the tested project or [create a clean destination](migrate-to-serverless-create-project.md). If you keep it, identify test data and provisional copies to remove, verified copies of stable data to retain, and any configuration to update. If you create a new project, repeat preparation and validation.

Once the destination is validated, continue to [Complete the migration and switch to production](migrate-to-serverless-production.md) to plan the remaining transfers and the production transition.
