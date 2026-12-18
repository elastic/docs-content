---
navigation_title: Complete the migration and switch to production
description: Complete the final transfer, switch clients to Serverless, validate production, and retire the source.
applies_to:
  serverless: ga
products:
  - id: cloud-serverless
type: how-to
---

# Complete the migration and switch to production [migrate-to-serverless-production]

![Serverless migration process, step 4 of 4. Assess, create project, prepare and test, and switch to production. The preparation cycle runs from Prepare to Transfer data to Test and validate and back to Prepare. Switch to production is the current phase.](/deploy-manage/images/serverless-migration-navigation-grouped-production.svg)

Previous: [3.3 Test and validate](migrate-to-serverless-test-and-validate.md)

* * *

After validating the destination, complete the remaining data and configuration transfer and switch production clients to your {{serverless-short}} project.

The proposed cutover approach requires pausing all source writes and configuration changes during the final transfer. If this pause is unsuitable for your workload, evaluate the [alternative migration approaches](#migrate-to-serverless-alternatives).

:::::{stepper}

::::{step} Prepare the production transition
:anchor: migrate-to-serverless-cutover-plan

Schedule the migration window. Identify the data and configuration still to transfer, including changes made in the source since preparation, and prepare the client connection changes.

To shorten the final pause in source writes, you can [transfer and verify any remaining stable historical data](migrate-to-serverless-transfer-data.md) while the source is still active. Keep the record of completed copies up to date. Identify provisional copies and plan how to account for subsequent changes to the source data.

:::{tip}
Consider [manually rolling over](/manage-data/data-store/data-streams/use-data-stream.md#manually-roll-over-a-data-stream) high-volume data streams in the source to include their former write indices in the historical transfer. This can reduce the data left to copy during the final pause. For [TSDS](/manage-data/data-store/data-streams/time-bound-tsds.md), wait until incoming data with current timestamps starts reaching the new backing index before copying the previous one. Rollover alone does not make those indices immutable.
:::

Define the validation criteria and rollback procedure before starting the transition. Include when to return to the source and how to handle any data written to the destination before returning.

::::

::::{step} Pause source writes and configuration changes
:anchor: migrate-to-serverless-offline

Pause ingestion and other processes that create, update, or delete source data, including automated retention that could remove data selected for transfer. Pause edits to the configuration being transferred. Keep the source available for the reads needed by the final transfer.

If you cannot pause writes while keeping the source available for reads, consider [switching to production before completing the historical transfer](#migrate-to-serverless-switch-before-history).

::::

::::{step} Complete the final transfer
:anchor: migrate-to-serverless-final-transfer

Before switching production clients, the destination must contain a complete, up-to-date copy of the data you plan to migrate. Use the methods you tested during preparation to complete and verify the transfer.

1. Refresh the source inventory and compare it with your record of verified copies. Include new indices, backing indices created by rollovers since preparation, and each data stream's last write index.
2. [Transfer the remaining data](migrate-to-serverless-transfer-data.md#migrate-to-serverless-transfer-documents) and account for source changes since you made any provisional copies. You can retain verified copies whose source data has remained unchanged. For provisional copies, you can use an incremental transfer method you tested during preparation or, when applicable, replace them with complete copies from the paused source.

   :::{note}
   If you replace a provisional copy that you attached to a destination data stream as a backing index, use `remove_backing_index` to detach the provisional index before adding its verified replacement. If both remain attached, searches can return both copies. Refer to [the update data streams API]({{es-serverless-apis}}operation/operation-indices-modify-data-stream).
   :::

3. Confirm that the destination meets the criteria you defined for switching production clients.

::::

::::{step} Switch production clients and ingestion
:anchor: migrate-to-serverless-production-clients

:::{important}
Before switching clients, make sure the destination project uses the [search capacity and performance settings](migrate-to-serverless-create-project.md#migrate-to-serverless-initial-capacity) you validated for production.
:::

Update applications and ingestion tools to use the destination endpoints and credentials. For {{fleet}}-managed {{agent}}s, follow the [agent migration instructions](/reference/fleet/migrate-elastic-agent.md#migrate-elastic-agent-migrated-agents) using the destination policies and enrollment settings prepared earlier.

Resume production activity against the destination.

::::

::::{step} Validate the new environment in production
:anchor: migrate-to-serverless-production-validation

Confirm that production reads and writes go to the new project. Check that your applications, ingestion tools, and migrated Elastic features meet the validation criteria.

Check application errors, ingestion rates, query latency, and resource consumption through representative production workload cycles, including quiet periods and peaks.

:::{important}
In {{es-serverless}} projects, [autoscaling](/deploy-manage/monitor/autoops/search-tier-view-autoops-serverless.md#factors-affecting-search-vcu-consumption) can temporarily increase search resources during migration and validation. Lower activity after cutover can cause those resources to scale down, so initial performance might not reflect ongoing production behavior. If the workload exceeds available capacity, requests can slow down, time out, or be [rejected with `429` responses](/troubleshoot/elasticsearch/rejected-requests.md).

Contact [Elastic Support](/troubleshoot/index.md#contact-us) promptly if performance remains severely degraded, requests fail persistently, or {{kib}} becomes inaccessible.
:::

Use [AutoOps for Serverless](/deploy-manage/monitor/autoops/autoops-for-serverless.md), where available, to review performance and resource usage. If search performance falls short of your targets, review the [search capacity options for your project type](migrate-to-serverless-create-project.md#migrate-to-serverless-initial-capacity).

::::

::::{step} Retire the source
:anchor: migrate-to-serverless-close

Keep the source available for the agreed rollback period. If production validation fails and the transition cannot continue, follow the rollback procedure prepared before the switch. Retire the source only after the destination meets your validation criteria and any requirements to retain source data or state have been met.

Before revoking the temporary migration API key, confirm that any active migrated rules use their intended credentials and run successfully in the new project. Revoke the key when the migration is complete. Then check that each active migrated rule succeeds on its next scheduled run.

::::

:::::

% TODO: Keep this procedure at the coordination level; refer to asset-specific procedures for transfer details.

## Appendix: Alternative migration approaches [migrate-to-serverless-alternatives]

The appropriate migration approach depends on your workload and what interruption, data loss, duplicates, or temporary gaps your application can tolerate. Some logging workloads can accept a brief interruption or incomplete historical data while copying continues. Transactional applications might require coordinated changes to ingestion and application behavior to preserve consistency.

The following alternatives describe approaches to consider, rather than complete synchronization procedures. Design and test your chosen approach against your requirements before switching production traffic.

### Shorten the cutover pause with incremental transfers [migrate-to-serverless-incremental]

Design an incremental transfer process that can update the destination with new data and changes since the previous transfer. This reduces the data left to transfer and verify during the final pause before switching production clients.

- **When to consider it:** You need a shorter cutover pause and can run repeated transfers while the source continues serving production traffic.
- **Considerations:** For append-only data, identify the documents added since the previous transfer. If existing documents can be updated or deleted, define how to detect and apply those changes or use a different migration approach for those indices.

For the available mechanisms and their limitations, refer to [Incremental transfer mechanisms and limitations](migrate-to-serverless-transfer-data.md#migrate-to-serverless-incremental-mechanisms).

### Switch to production before completing the historical transfer [migrate-to-serverless-switch-before-history]

Switch production clients and ingestion to the destination before transferring all historical data. New data goes to the destination, and the remaining data is copied from the source afterward.

- **When to consider it:** Only use this approach if your workloads can operate temporarily with an incomplete dataset. This can work for some time series workloads, but is generally unsuitable for critical search applications that require complete, current data.
- **Considerations:** Keep the source data selected for transfer stable. Define how applications behave with incomplete history and handle any interruption during the switch. Prevent historical copies from overwriting newer destination data or restoring deleted documents.

### Parallel ingestion [migrate-to-serverless-parallel]

Design and test a way to send writes to both environments in parallel during preparation. Production continues using the source while the destination receives live data for testing and validation, reducing the work required for the final switch.

- **When to consider it:** You want to validate the destination with live data while production continues using the source, and your clients or pipelines can support delivery to both environments.
- **Considerations:** Define how to handle writes that succeed in only one environment and retry failures without creating duplicates. Include updates and deletes where required, and coordinate historical transfers with live ingestion to avoid gaps or duplicate data.

### Phased migration [migrate-to-serverless-phased]

Identify workloads or applications that can migrate independently. Prepare, transfer, switch, and validate one part at a time while the remaining workloads continue running in the source.

- **When to consider it:** You can switch individual workloads while keeping the rest of the environment running in the source.
- **Considerations:** Identify shared data, queries, and dependencies that span migrated and unmigrated workloads. Define which environment receives each workload's writes and how clients access its data during the transition.
