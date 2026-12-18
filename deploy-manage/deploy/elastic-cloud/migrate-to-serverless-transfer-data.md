---
navigation_title: Transfer data
description: Choose what data to copy for testing and production, then prepare the destination, transfer data, and verify the copies in Serverless.
applies_to:
  serverless: ga
products:
  - id: cloud-serverless
type: how-to
---

# Transfer data to {{serverless-full}} [transfer-data]

![Serverless migration process, step 3 of 4. Assess, create project, prepare and test, and switch to production. The preparation cycle runs from Prepare to Transfer data to Test and validate and back to Prepare. Transfer data is the current procedure, used during preparation and production.](/deploy-manage/images/serverless-migration-navigation-grouped-transfer-data.svg)

Previous: [3.1 Prepare destination](migrate-to-serverless-prepare.md) · Next: [3.3 Test and validate](migrate-to-serverless-test-and-validate.md)

* * *

This section explains how to transfer data from your source deployment to the destination {{serverless-short}} project. It helps you decide which data to transfer at each stage of the migration and describes how to prepare the destination, transfer the selected data, and verify the results.

## Before you begin

Before transferring data:

- Use your [asset inventory](migrate-to-serverless-assess.md#migrate-to-serverless-inventory) to identify the indices and data streams you need to migrate and how your applications read and modify their data, including indexing, updates, and deletes.
- If you plan to use {{ls}} or reindex from remote, verify that the [`_source` field](elasticsearch://reference/elasticsearch/mapping-reference/mapping-source-field.md) is available for the documents you plan to copy and includes the fields you need.
- [Create the destination project and configure access](migrate-to-serverless-create-project.md).
- Set up the [templates and other resources](migrate-to-serverless-prepare.md#migrate-to-serverless-set-up) required by the data you plan to transfer.

## Decide what to transfer and when [select-the-data-to-transfer]

Selecting which indices and data streams to transfer, and when to transfer them, helps you validate the destination and reduce the work left for the production switch. The approach depends on your application's needs, the data it uses, and whether operations at the source add, update, or delete documents.

:::{important}
This procedure covers user data. Migrate feature configuration and assets through their [supported procedures](migrate-to-serverless-prepare.md). Exclude system indices and other internal indices used by Elastic features from document transfers.
:::

Use the following considerations to plan transfers throughout the migration.

- **Start with data for testing.** Copy a representative subset of historical data, recent data, or both, based on the queries and ingestion workflows you need to validate. You can copy data that continues to change at the source, treating those copies as provisional. Transfer more data as you test additional application features.
- **Choose how to transfer data streams.** Select an approach based on how you want to track copies and handle later transfers:

    - **Read individual backing indices and write to standalone destination indices, then add them to the destination data stream.** This preserves source index boundaries and gives you control over when to transfer, verify, retain, or replace each copy independently. It requires more index creation and data stream management operations.
    - **Read individual backing indices and write to the destination data stream.** This gives you control over which source backing indices to transfer and when, while letting the destination organize the documents into its own backing indices. You can track and retry transfers by source index, but cannot manage each destination copy independently.
    - **Read from the data stream and write to the destination data stream.** This requires the least transfer setup and can suit smaller data streams. The destination manages its own backing indices, so the copy does not preserve source index boundaries. For large streams or transfers that encounter failures, tracking progress and selecting which data to retry is more complicated than with separate transfers for each source backing index.

- **Track your copies.** Record the source indices and their destination names, which copies you have verified, which are provisional, and what remains pending.
- **Transfer stable data before the production switch.** If you plan to keep this project for production, transfer the remaining stable historical data before the final migration window to reduce the work left for cutover. Check for updates, deletes, and retention before treating a source index as stable, even after rollover.

## Transfer and verify the data

For the indices and data streams you plan to transfer, use the following procedure to move their data to the destination project.

:::{note}
[Time series data streams (TSDS)](/manage-data/data-store/data-streams/time-series-data-stream-tsds.md) require additional destination preparation, including determining the timestamp range of the documents to transfer so that the destination can accept them. Follow the Serverless instructions in [Reindex a TSDS](/manage-data/data-store/data-streams/reindex-tsds.md) to prepare the destination for either reindexing or {{ls}}. The data stream examples on this page use conventional data streams.
:::

:::::{stepper}

::::{step} Create destination indices and data streams
:anchor: migrate-to-serverless-prepare-destination

We recommend creating destination indices and data streams before transferring documents, because the source's current mappings and settings can differ from its templates. You can rely on automatic creation if the destination templates provide the configuration you need.

When creating indices from source definitions, retain only [settings supported in {{serverless-short}}](elasticsearch://reference/elasticsearch/index-settings/serverless.md) and omit generated metadata such as the UUID and creation date.

Create the destination resources for your selected transfer approach:

- **Regular indices.** $$$migrate-to-serverless-regular-indices$$$ Retrieve the source definition with the [get index API]({{es-apis}}operation/operation-indices-get), then [create the destination index]({{es-serverless-apis}}operation/operation-indices-create) with the source mappings and compatible settings.
- **Data streams.** $$$migrate-to-serverless-data-streams$$$

    - Check that the destination has a matching [data stream template](migrate-to-serverless-prepare.md#migrate-to-serverless-templates) with the mappings and settings you need. [Create the destination data stream]({{es-serverless-apis}}operation/operation-indices-create-data-stream) if it does not already exist. Check that its lifecycle and retention configuration is appropriate for the data you plan to transfer.
    - If you plan to transfer backing indices individually to standalone destination indices, list them with the [get data stream API]({{es-apis}}operation/operation-indices-get-data-stream) in the source deployment. The `indices` array lists them, with the current write index last. Retrieve each index's definition with the [get index API]({{es-apis}}operation/operation-indices-get), then [create the destination index]({{es-serverless-apis}}operation/operation-indices-create) with its mappings and compatible settings.

        {{serverless-short}} does not allow creating standalone indices with `.ds-*` names. Choose new names, such as `migration-logs-myapp-default-000042`, that do not match any data stream template, because those templates only allow creating data streams.

::::

::::{step} Transfer the data
:anchor: migrate-to-serverless-transfer-documents

Choose the method based on your source and where you can run the transfer. Check the [supported deployment combinations](/manage-data/migrate.md#data-migration-guides-serverless) and the method's authentication and connectivity requirements.

- **[Reindex from remote](/manage-data/migrate/migrate-data-using-reindex-api.md).** Recommended when the source is an {{ech}} deployment that the destination project can reach. Run the transfer from the destination project to copy documents directly from the source without passing them through a separate {{ls}} host.
- **[Copy with {{ls}}](/manage-data/migrate/migrate-with-logstash.md).** Run {{ls}} on a host that can reach both the source and the destination.
- **[Re-ingest from the original source](/manage-data/migrate.md#migration-options).** If the original data is available, you can re-ingest it through your ingestion tools into the destination. Confirm that the available inputs and destination pipelines can reproduce the data your application needs.

When configuring the transfer:

- Preserve document IDs when copying existing documents to regular indices or conventional data streams, so retries can identify documents already copied to the same destination index. For TSDS, let {{es}} generate the IDs. Refer to [Incremental transfer mechanisms and limitations](#migrate-to-serverless-incremental-mechanisms) for configuration details and limitations when repeating transfers.
- When writing directly to a data stream, set `dest.op_type` to `"create"` with reindex or `action` to `"create"` in the {{ls}} Elasticsearch output. Data streams require create operations when adding documents.
- $$$migrate-to-serverless-transfer-considerations$$$ If your data includes vector embeddings, preserve compatible vector mappings and include stored embeddings in the source reads. Refer to [dense vector retrieval](elasticsearch://reference/elasticsearch/mapping-reference/dense-vector.md#accessing-dense_vector-fields-in-search-responses) or [reindexing `semantic_text` while preserving embeddings](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text-search-retrieval.md#reindex-while-preserving-embeddings), which requires the same `inference_id`. To regenerate embeddings, [prepare the destination inference endpoint](migrate-to-serverless-prepare.md#migrate-to-serverless-inference-endpoints) and index the input text through [`semantic_text`](/solutions/search/semantic-search/semantic-search-semantic-text.md) or an [{{infer}} pipeline](/solutions/search/semantic-search/semantic-search-inference.md).

:::{tip}
When copying already processed documents, use `dest.pipeline: "_none"` with reindex or `pipeline => "_none"` in the {{ls}} Elasticsearch output to skip the destination's default ingest pipeline. Any configured [`index.final_pipeline`](elasticsearch://reference/elasticsearch/index-settings/index-modules.md#index-final-pipeline) still runs and could modify the documents again. Check that running it again produces the intended result.
:::

Measure the transfer rate on a representative copy to estimate how much data you can move during the final migration window. During the transfer, monitor source ingestion and query latency. Reduce the transfer rate or concurrency if production workloads are affected or the destination repeatedly returns [`429` responses](/troubleshoot/elasticsearch/rejected-requests.md). Use [reindex throttling](elasticsearch://reference/elasticsearch/rest-apis/reindex-indices.md#docs-reindex-throttle) or adjust [{{ls}} batch sizes and parallel reads](/manage-data/migrate/migrate-with-logstash.md#additional-config). Review retry behavior and record failed documents.

:::{dropdown} Example: Transfer a backing index with remote reindex

Run this request in the destination project after creating the standalone index. Replace the source {{ech}} endpoint and encoded API key with your values.

```console
POST /_reindex?wait_for_completion=false
{
  "source": {
    "remote": {
      "host": "<ECH_ELASTICSEARCH_ENDPOINT>",
      "api_key": "<ENCODED_ELASTICSEARCH_API_KEY>"
    },
    "index": ".ds-logs-myapp-default-2026.10.01-000042" <1>
  },
  "dest": {
    "index": "migration-logs-myapp-default-000042", <2>
    "pipeline": "_none"
  }
}
```

1. The source backing index to transfer, which belongs to the `logs-myapp-default` data stream.
2. The destination index.

Use the returned task ID to [monitor the reindex operation](elasticsearch://reference/elasticsearch/rest-apis/reindex-indices.md#monitor-reindex-tasks) and review its result before verifying the transfer.

:::

::::

::::{step} Verify the transfer
:anchor: migrate-to-serverless-verify-data

Review transfer failures and rejected documents. Refresh the destination indices. Compare source and destination document counts for the same data using the [count API]({{es-apis}}operation/operation-count). Check representative documents, mappings, and query results as well. If the source changed during the copy, verify the contents against the data you expected to transfer.

Record which sources and destinations you verified and which data or errors remain.

::::

::::{step} Recreate aliases and add backing indices
:anchor: migrate-to-serverless-add-backing-indices

Complete the applicable actions after verifying the transferred data:

- Recreate any [index or data stream aliases](/manage-data/data-store/aliases.md) from the source after their destination targets exist. Check filters and write targets, and query through the aliases your applications use.
- If you transferred individual backing indices to standalone destination indices, add them to the corresponding data stream with the [update data streams API]({{es-serverless-apis}}operation/operation-indices-modify-data-stream). Use the [get data stream API]({{es-serverless-apis}}operation/operation-indices-get-data-stream) to confirm that they appear in its `indices` array. Then query the data stream by name to confirm that searches return the transferred documents.

    :::{dropdown} Example: Add a copied backing index to a data stream

    ```console
    POST /_data_stream/_modify
    {
      "actions": [
        {
          "add_backing_index": {
            "data_stream": "logs-myapp-default", <1>
            "index": "migration-logs-myapp-default-000042" <2>
          }
        }
      ]
    }
    ```

    1. The destination data stream.
    2. The standalone destination index populated during [Transfer the data](#migrate-to-serverless-transfer-documents).

    :::

::::

:::::

## Incremental transfer mechanisms and limitations [migrate-to-serverless-incremental-mechanisms]

The following mechanisms and configuration options can help you design an incremental transfer process. Use them according to how your source data changes and the requirements and limitations of your destination.

- **Add only missing documents.** For a fixed standalone destination index, use `create` with preserved source IDs to add only documents whose IDs are absent. With reindex, use `dest.op_type: "create"` and `conflicts: "proceed"`. With {{ls}}, retrieve source IDs with `docinfo`, set the output's `document_id` to those values, and set `action` to `create`. Existing IDs produce conflicts. Each run still reads and sends every selected document, even if few are added.
- **Update previously transferred documents.** For a fixed standalone destination index, use `index` to overwrite documents with matching IDs. This is the default reindex operation. With {{ls}}, set the output's `action` to `index`. Documents deleted from the source are not removed automatically: rebuild the destination copy or apply deletions separately.
- **Reduce repeated reads.** If the source has a reliable arrival or modification field, use a query or [{{ls}} field tracking](/manage-data/migrate/migrate-with-logstash.md#field-tracking) to select only new or changed documents. Event time alone can miss late arrivals, and capturing updates requires a field that changes when the document is modified.
- **Handle data stream destinations.** Repeating writes through a conventional data stream's name after rollover can create duplicates in different backing indices, even with preserved IDs. This applies whether you read the whole source stream or individual backing indices. For transfers into standalone destination indices, complete repeated copies before adding the indices to the stream. Direct `create` operations against an attached backing index are rejected.

Refer to the [reindex API]({{es-apis}}operation/operation-reindex) for configuration details. Test retries, updates, and deletes relevant to your workload before relying on incremental transfer.

Return to [Prepare the destination](migrate-to-serverless-prepare.md#migrate-to-serverless-data) or [Complete the migration and switch to production](migrate-to-serverless-production.md#migrate-to-serverless-final-transfer).
