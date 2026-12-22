---
navigation_title: Estimate search costs
description: Understand what drives full-text, vector, and hybrid search costs on Elastic Cloud. Use worked examples to estimate consumption and control spend.
applies_to:
  deployment:
    ech: ga
  serverless:
    elasticsearch: ga
  vectordb: ga
products:
  - id: elasticsearch
  - id: cloud-hosted
  - id: cloud-serverless
  - id: serverless-vector-database
---

# Estimate search costs on {{ecloud}}

A site that updates its index once a day and gets occasional searches has different costs from a catalog that indexes continuously and generates an embedding for each search. To budget for your application, start with how much data you keep, how often you write to it, and what your searches do. Use those assumptions and the [public pricing](https://www.elastic.co/pricing) for a first estimate before you deploy.

Your {{ecloud}} usage is expressed in [Elastic Consumption Units (ECUs)](/deploy-manage/cloud-organization/billing/ecu.md). A USD estimate converts at a nominal rate of one ECU per USD. The amount you pay depends on your pricing and any applicable agreement.

## What drives search costs

- **Indexing and updates.** A write-heavy catalog or frequent reindexing puts more load on ingest. Documents that pass through enrichment or embedding pipelines take additional work, and the enriched index can take more space than the source data. Include a one-time allowance for the initial load and a recurring allowance for updates.
- **Query traffic and complexity.** A read-heavy catalog puts more load on search. The same number of queries can require different amounts of compute depending on how much data they search and whether they run aggregations, retrieve vectors, or rerank results. Include peak traffic and idle time in your estimate.
- **Index layout and retained data.** Keeping many small indices takes more resources than storing the same data in fewer indices. More retained data raises storage requirements, and more data ready to search can raise the search capacity you need. Consider whether you need a separate index for each customer or content type and how long each part of the dataset needs to remain searchable.
- **Embeddings and reranking.** Budget for document embeddings when content is indexed or updated, query embeddings when semantic requests arrive, and any reranking. If you reuse an existing embedding, budget for storing and searching it. If you generate it elsewhere, include the generation cost in your application budget. For [models served through Elastic {{infer-cap}} Service](/explore-analyze/elastic-inference/eis.md), embeddings and reranking are billed per million input tokens.

## Estimate costs by deployment or project type

Use the breakdown for your deployment or project type to identify which charges to include in your estimate and which can change as your data or query traffic grows.

### {{ech}} [estimate-hosted-search-costs]
```{applies_to}
deployment:
  ech: ga
```

In {{ech}}, indexing and search affect how much capacity you need. The main charge comes from the capacity you provision, measured in GB of RAM per hour for each node type. Use the [Hosted pricing calculator](https://cloud.elastic.co/pricing) to price a deployment for your provider, region, hardware profile, and availability requirements. For applicable snapshot, data transfer, and inference charges, refer to the [Hosted billing dimensions](/deploy-manage/cloud-organization/billing/cloud-hosted-deployment-billing-dimensions.md).

For example, two 8 GB data nodes running for 30 days use `2 × 8 × 720 = 11,520 GB-hours` of data node capacity. Apply the rate for that node type, then add the rest of the deployment. If the calculator estimates $0.20 per hour for the entire configuration, 30 days of capacity cost about 144 ECUs, before usage-based charges.

Many small shards can increase the memory and compute your application needs. [Size your shards](/deploy-manage/production-guidance/optimize-performance/size-shards.md) to make better use of the capacity you pay for. [Force merge](/deploy-manage/production-guidance/optimize-performance/disk-usage.md#_force_merge) can reduce segment count on read-only indices and uses resources while it runs.

Product catalogs and similar datasets generally use the content tier. For time series data, [hot, warm, cold, and frozen tiers](/manage-data/lifecycle/data-tiers.md) let you balance storage cost with how quickly you need to search older data.

### {{es-serverless}} [estimate-elasticsearch-serverless-search-costs]
```{applies_to}
serverless:
  elasticsearch: ga
```

In {{es-serverless}} projects, compute for search and ingest is priced separately in virtual compute unit hours (VCU-hours). Search can scale up with query load. It also has a billable baseline during idle periods, when a reduced rate applies. The baseline depends on your **Search Power** setting and how much data is [ready to search](/deploy-manage/cloud-organization/billing/elasticsearch-billing-dimensions.md#elasticsearch-billing-search-ready-dataset-size). A high index count can increase ingest compute even at the same write rate. Stored data is billed separately. For a full breakdown of charges, refer to the [{{es-serverless}} billing dimensions](/deploy-manage/cloud-organization/billing/elasticsearch-billing-dimensions.md).

For an initial budget, use the [published pricing examples](https://www.elastic.co/pricing/serverless-search#how-much-will-i-pay) for an indication of scale. For a low-traffic site with 2 GB of searchable data, daily updates that take about 15 minutes, and search activity concentrated in about two hours a day, the published reference scenario is about **24–27 ECUs per month**, depending on the [**Search Power** setting](/deploy-manage/deploy/elastic-cloud/project-settings.md#elasticsearch-manage-project-search-power-settings). A larger searchable dataset, heavier queries, or a longer active period can push the estimate higher. If you have estimates for search and ingest VCU-hours, apply the respective rates and add the storage charge for the GB you expect to retain.

For intermittent traffic, consider setting **Search Power** to **On-demand** if you can accept more variable query latency. Where your data isolation and retention needs permit it, [consolidate small indices](/deploy-manage/cloud-organization/billing/elasticsearch-billing-dimensions.md#elasticsearch-billing-indexing-strategies) to reduce ingest overhead. Check the [project index limit](/deploy-manage/deploy/elastic-cloud/differences-from-other-elasticsearch-offerings.md#elasticsearch-differences-serverless-index-size) separately when planning how many indices you need.

### {{es}} {{vectordb}} [estimate-vector-database-search-costs]
```{applies_to}
vectordb: ga
```

In an {{es}} {{vectordb}} project, search charges follow the capacity you reserve through **Search Power** and the amount of active storage. Total stored GB, billable ingested GB, and the time the project exists also contribute to the bill. Higher query traffic affects the capacity you need to meet your latency target. Your search charge stays the same as long as reserved capacity and active storage stay the same. For the full cost breakdown, refer to the [{{vectordb}} billing dimensions](/deploy-manage/cloud-organization/billing/vector-database-billing-dimensions.md).

For example, a hybrid catalog that retains 24 GB and writes 6 GB of billable updates each month can use those values and **Search Power** 100 as inputs to the [{{vectordb}} pricing calculator](https://cloud.elastic.co/pricing/serverless?s=vectordb). At the same active storage, **Search Power** 200 doubles the search component. Storage, ingest, and the infrastructure fee retain their own billing rates. For projects under 16 GB of active storage, the search calculation uses a 16 GB minimum.

## Estimate vector and hybrid search costs

Vectors can change your indexing, storage, and search costs. Account for those changes using the billing model for your deployment or project, and include any separate inference charges.

### Worked example for semantic search with ELSER

With Elastic {{infer-cap}} Service, embedding charges depend on how many input tokens you send to the model. For current model rates, refer to the [{{ecloud}} pricing table](https://cloud.elastic.co/cloud-pricing-table?productType=serverless).

Suppose you use [ELSER through Elastic {{infer-cap}} Service](/explore-analyze/elastic-inference/eis.md#elser-on-eis) to search two million documents. Each document sends an average of 600 input tokens to the model across its chunks. You update 200,000 documents and run one million semantic queries per month. Each query sends an average of 10 input tokens.

Separate the initial load from recurring usage so you can budget for both the first month and a typical month.

- **Initial embeddings** use `2,000,000 × 600 = 1.2 billion input tokens`. At $0.08 per million tokens, budget about **96 ECUs** for that one-time work.
- **Recurring embeddings** use `200,000 × 600 + 1,000,000 × 10 = 130 million input tokens` per month, or about **10 ECUs per month** at the same rate. If your estimate for search, ongoing indexing, and storage is 200 ECUs per month, the combined recurring estimate is about **210 ECUs per month**. Include the initial embeddings and the resources to index the first load in your first-month budget.

Generating embeddings only when content changes keeps the recurring estimate tied to the documents you actually update. If only some requests need semantic results, route the rest to full-text search and budget for embeddings on the semantic share. If you deploy the model on {{es}} machine learning nodes, use provisioned machine learning capacity in {{ech}} or ML VCU-hours in {{es-serverless}} for that portion of your estimate.

### Estimate what hybrid search adds

Use full-text search as your starting point, then account for the parts of your query and index that change. For the same catalog and traffic, the cost drivers differ by retrieval method.

- **Full-text only** needs no embedding generation. Estimate the compute and storage for the text index and queries.
- **Full-text plus dense vectors** adds document and query embeddings when you generate them, storage for the dense vector index, and work to find similar vectors. Vector dimensions, representation, and compression affect storage. Consider [smaller vector representations](/solutions/search/vector/vector-storage-for-semantic-search.md) that meet your relevance and latency requirements.
- **Full-text plus sparse vectors** adds sparse embeddings, such as those generated by ELSER, and storage and retrieval for the weighted terms. Use the selected model's token rate when estimating managed inference.
- **Full-text plus dense and sparse vectors** adds both vector representations to the index and both retrieval paths to a query that uses them. If both models process the same input, budget for each model's token usage and rate. If you rerank the combined results, estimate reranking based on how many candidates and how much text you send.

To control the cost of expensive queries, use [filters that narrow the eligible results](/solutions/search/vector/knn/filtered-knn-search.md) and limit how many candidates you rerank while meeting your relevance target. For long-running requests, [async search](/solutions/search/async-search-api.md) lets your application retrieve results later. Budget for the underlying query work in either case.

## Refine an estimate with usage you already have

If you have a similar deployment or project, use its [{{ecloud}} usage breakdown](/deploy-manage/cloud-organization/billing/monitor-analyze-usage.md) to refine your assumptions. In {{es-serverless}} projects, the [Search VCUs](/deploy-manage/monitor/autoops/search-tier-view-autoops-serverless.md#project-level-insights) and [Ingest VCUs](/deploy-manage/monitor/autoops/indexing-tier-view-autoops-serverless.md#project-level-insights) charts in AutoOps show how compute usage changes as you write, search, or leave the project idle. Update your estimate when your data volume, query mix, or deployment choices change.
