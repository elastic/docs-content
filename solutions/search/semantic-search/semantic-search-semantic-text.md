---
navigation_title: Semantic search with `semantic_text`
mapped_pages:
  - https://www.elastic.co/guide/en/elasticsearch/reference/current/semantic-search-semantic-text.html
applies_to:
  stack: ga
  serverless: ga
products:
  - id: elasticsearch
type: tutorial
description: Learn how to set up semantic search using the semantic_text field type, from creating an index mapping to ingesting data and running queries.
---

# Semantic search with `semantic_text` [semantic-search-semantic-text]

This tutorial walks you through setting up semantic search using the [`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md) field type. By the end, you can:

- Create an index mapping with a `semantic_text` field
- Ingest documents that are automatically chunked and converted to vector embeddings
- Query your data using semantic search with both Query DSL and {{esql}}

If you want a general search quickstart covering keyword and hybrid search, or want to manage your own vector fields and ingest pipelines instead, refer to [Related pages](#semantic-text-further-examples).

`semantic_text` is the recommended way to set up semantic search in the {{stack}}. It handles chunking and {{infer}} at ingestion time with sensible defaults, so you don't need to configure embedding models manually or build {{infer}} ingest pipelines.

## Requirements [semantic-text-requirements]

To complete this tutorial, you need a running {{es}} cluster and an {{infer}} option. Elastic {{infer-cap}} Service (EIS) is recommended for most deployments:

::::{tab-set}
:group: inference-option

:::{tab-item} EIS (recommended)
:sync: eis

[Elastic {{infer-cap}} Service (EIS)](/explore-analyze/elastic-inference/eis.md) provides managed {{infer}} without hosting models yourself, with access to [EIS-supported embedding models](/explore-analyze/elastic-inference/eis-supported-models.md), including [Jina models](/explore-analyze/machine-learning/nlp/ml-nlp-jina.md) such as `jina-embeddings-v5-text-small`:

- EIS is enabled by default on {{ech}} and {{serverless-short}}.
- EIS is available on {{ece}}, {{eck}}, and self-managed clusters through [Cloud Connect](/explore-analyze/elastic-inference/connect-self-managed-cluster-to-eis.md).
- On {{serverless-full}}, use an [{{es}} {{vectordb}} project](/solutions/vector-database.md) ([start a free 14-day trial](https://cloud.elastic.co/serverless-registration?onboarding_token=vector)).
- Check [EIS rate limits](/explore-analyze/elastic-inference/eis-rate-limits.md#eis-rate-limits-embeddings) before running large ingestion jobs.

:::

:::{tab-item} ML nodes
:sync: ml-nodes

Host models directly on [{{ml}} nodes](/deploy-manage/distributed-architecture/clusters-nodes-shards/node-roles.md#ml-node-role) when you run {{ece}}, {{eck}}, or a self-managed cluster without Cloud Connect, need {{infer}} to stay inside your cluster, or want to run a custom trained model imported with [Eland](/explore-analyze/machine-learning/nlp/ml-nlp-import-model.md):

- Preconfigured in-cluster endpoints are `.elser-2-elasticsearch` and `.multilingual-e5-small-elasticsearch`. Jina models aren't hosted on ML nodes—use EIS or the [Jina API](/explore-analyze/machine-learning/nlp/ml-nlp-jina.md#jina-external) instead.
- On {{ech}}, {{ece}}, {{eck}}, and self-managed clusters, ensure your cluster has an {{ml}} node with an [appropriate license]({{subscriptions}}).
- On {{serverless-full}}, Elastic manages ML compute automatically, and deploying custom trained models requires an [{{es}} project](/solutions/elasticsearch-solution-project.md) rather than a {{vectordb}} project.

:::

:::{tab-item} External {{infer}}
:sync: external

Connect to a third-party model provider such as OpenAI, Cohere, Amazon Bedrock, or the [Jina API](/explore-analyze/machine-learning/nlp/ml-nlp-jina.md#jina-external) for Jina models not hosted on EIS, using [External {{infer}}](/explore-analyze/elastic-inference/external.md) and the [{{infer-cap}} API](/explore-analyze/elastic-inference/inference-api.md). Create an {{infer}} endpoint first with the [Create {{infer}} API]({{es-apis}}operation/operation-inference-put), then pass its ID as `inference_id` in your `semantic_text` mapping.

:::

::::

:::{tip}
To run the `curl` examples in this tutorial, set the following environment variables:
```bash
export ELASTICSEARCH_URL="your-elasticsearch-url"
export API_KEY="your-api-key"
```
To generate API keys, search for `API keys` in the [global search bar](/explore-analyze/find-and-organize/find-apps-and-objects.md). [Learn more about finding your endpoint and credentials](/solutions/elasticsearch-solution-project/search-connection-details.md).
:::

## Create the index mapping [semantic-text-index-mapping]

Create the `semantic-embeddings` index with a [`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md) field. This field stores the vector embeddings that the {{infer}} endpoint generates from your input text:

::::{tab-set}
:group: client

:::{tab-item} Console
:sync: console

```console
PUT semantic-embeddings
{
  "mappings": {
    "properties": {
      "content": { <1>
        "type": "semantic_text", <2>
        "inference_id": ".jina-embeddings-v5-text-small" <3>
      }
    }
  }
}
```

1. The name of the field to contain the generated embeddings.
2. Configures `content` as a `semantic_text` field for automatic chunking and embedding generation.
3. {applies_to}`stack: ga 9.4+` {applies_to}`serverless: ga` The {{infer}} endpoint ID. This example uses [`.jina-embeddings-v5-text-small`](/explore-analyze/elastic-inference/eis.md#jina-embeddings-v5-on-eis) on EIS; refer to [Choose an {{infer}} endpoint](#semantic-text-inference-endpoint) for other options.

:::

:::{tab-item} curl
:sync: curl

```bash
curl -X PUT "${ELASTICSEARCH_URL}/semantic-embeddings" \
     -H "Content-Type: application/json" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -d '{
       "mappings": {
         "properties": {
           "content": { <1>
             "type": "semantic_text", <2>
             "inference_id": ".jina-embeddings-v5-text-small" <3>
           }
         }
       }
     }'
```

1. The name of the field to contain the generated embeddings.
2. Configures `content` as a `semantic_text` field for automatic chunking and embedding generation.
3. {applies_to}`stack: ga 9.4+` {applies_to}`serverless: ga` The {{infer}} endpoint ID. This example uses [`.jina-embeddings-v5-text-small`](/explore-analyze/elastic-inference/eis.md#jina-embeddings-v5-on-eis) on EIS; refer to [Choose an {{infer}} endpoint](#semantic-text-inference-endpoint) for other options.

:::

::::

:::{dropdown} Example response
```console-result
{
  "acknowledged": true,
  "shards_acknowledged": true,
  "index": "semantic-embeddings"
}
```
:::

### Choose an {{infer}} endpoint [semantic-text-inference-endpoint]

The example explicitly sets `inference_id` to `.jina-embeddings-v5-text-small` on EIS. Specifying `inference_id` is recommended for production because the [default {{infer}} endpoint](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text-setup-configuration.md#default-endpoints) can change across versions and deployments. Refer to [Potential issues when mixing embedding models across indices](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text-setup-configuration.md#default-endpoint-considerations).

To use a different endpoint, adjust `inference_id` for your setup:

- Omit `inference_id` to use your deployment's default endpoint, which is `.jina-embeddings-v5-text-small` on {{ech}} 9.4+ and {{serverless-short}}.
- For ELSER on EIS, use `.elser-2-elastic`.
- For {{ml}} nodes, use `.elser-2-elasticsearch` or `.multilingual-e5-small-elasticsearch`.
- For external {{infer}} or custom models, create an endpoint with the [Create {{infer}} API]({{es-apis}}operation/operation-inference-put) and use its ID here.

## Ingest data [semantic-text-load-data]

With your index mapping in place, you can add some data. When you index a document, {{es}} automatically chunks long text into smaller passages, sends them to the configured {{infer}} endpoint to generate vector embeddings, and stores the embeddings internally with the document.

Automatic chunking works out of the box using your endpoint's default settings, so no extra configuration is required for this tutorial. If your content needs custom chunk boundaries, you can override [`chunking_settings`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text-reference.md#chunking-behavior) per field in the mapping, or turn off automatic chunking with `"strategy": "none"` and [index pre-chunked arrays of strings](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text-ingestions.md#pre-chunking).
% TODO: Link to the chunking decision guide once https://github.com/elastic/docs-content-internal/issues/1769 lands.

:::{note}
If you chose the **ML nodes** option (such as `.elser-2-elasticsearch` or `.multilingual-e5-small-elasticsearch`), the first documents you index automatically download and deploy the model, which can take a few minutes. Requests can time out and fail while the model deploys (either on a client with a short timeout or at {{es}}'s default 30-second inference timeout). If that happens, the deployment continues in the background—wait and retry, or check progress with the [get trained models statistics API]({{es-apis}}operation/operation-ml-get-trained-models-stats). A shorter wait can also occur when the model scales back up after scaling down to zero allocations.
:::

Use the [`_bulk` API]({{es-apis}}operation/operation-bulk) to ingest a few sample documents:

::::{tab-set}
:group: client

:::{tab-item} Console
:sync: console

```console
POST _bulk
{ "index": { "_index": "semantic-embeddings", "_id": "1" } }
{ "content": "After running, cool down with light cardio for a few minutes to lower your heart rate and reduce muscle soreness." }
{ "index": { "_index": "semantic-embeddings", "_id": "2" } }
{ "content": "Marathon plans stress weekly mileage; carb loading before a race does not replace recovery between hard sessions." }
{ "index": { "_index": "semantic-embeddings", "_id": "3" } }
{ "content": "Tune cluster performance by monitoring thread pools and refresh interval." }
```

:::

:::{tab-item} curl
:sync: curl

```bash
curl -X POST "${ELASTICSEARCH_URL}/_bulk" \
     -H "Content-Type: application/x-ndjson" \
     -H "Authorization: ApiKey ${API_KEY}" \
     --data-binary @- << 'EOF'
{ "index": { "_index": "semantic-embeddings", "_id": "1" } }
{ "content": "After running, cool down with light cardio for a few minutes to lower your heart rate and reduce muscle soreness." }
{ "index": { "_index": "semantic-embeddings", "_id": "2" } }
{ "content": "Marathon plans stress weekly mileage; carb loading before a race does not replace recovery between hard sessions." }
{ "index": { "_index": "semantic-embeddings", "_id": "3" } }
{ "content": "Tune cluster performance by monitoring thread pools and refresh interval." }
EOF
```

:::

::::

:::{dropdown} Example response

```console-result
{
  "errors": false, <1>
  "took": 5602,
  "items": [
    {
      "index": {
        "_index": "semantic-embeddings",
        "_id": "1",
        "_version": 1,
        "result": "created", <2>
        "_shards": {
          "total": 1,
          "successful": 1,
          "failed": 0
        },
        "_seq_no": 0,
        "_primary_term": 1,
        "status": 201
      }
    },
    {
      "index": {
        "_index": "semantic-embeddings",
        "_id": "2",
        "_version": 1,
        "result": "created",
        "_shards": {
          "total": 1,
          "successful": 1,
          "failed": 0
        },
        "_seq_no": 0,
        "_primary_term": 1,
        "status": 201
      }
    },
    {
      "index": {
        "_index": "semantic-embeddings",
        "_id": "3",
        "_version": 1,
        "result": "created",
        "_shards": {
          "total": 1,
          "successful": 1,
          "failed": 0
        },
        "_seq_no": 0,
        "_primary_term": 1,
        "status": 201
      }
    }
  ]
}
```

1. `false` indicates all indexing operations completed without errors.
2. Each document was created, and the `semantic_text` field contents were sent to the configured {{infer}} endpoint for embedding generation.

:::

If you see errors, check that your index mapping and {{infer}} endpoint are configured correctly. If you ingest data with web crawlers or content crawlers instead of the Bulk API, [update the index mapping]({{es-apis}}operation/operation-indices-put-mapping) to include the `semantic_text` field and run a full crawl or sync to generate embeddings for existing documents.

## Run a semantic search query [semantic-text-semantic-search]

With your data ingested and automatically embedded, you can query it using semantic search with either [Query DSL](/explore-analyze/query-filter/languages/querydsl.md) or [{{esql}}](elasticsearch://reference/query-languages/esql.md). Both queries return the documents ranked by semantic relevance: the documents about running and muscle soreness score highest, while the document about cluster performance scores lower.

### Query DSL

Query DSL uses the [`match` query](elasticsearch://reference/query-languages/query-dsl/query-dsl-match-query.md) on the `semantic_text` field:

::::{tab-set}
:group: client

:::{tab-item} Console
:sync: console

```console
GET semantic-embeddings/_search
{
  "query": {
    "match": {
      "content": { <1>
        "query": "What causes muscle soreness after running?" <2>
      }
    }
  }
}
```

1. The `semantic_text` field to search.
2. The query text.

:::

:::{tab-item} curl
:sync: curl

```bash
curl -X GET "${ELASTICSEARCH_URL}/semantic-embeddings/_search" \
     -H "Content-Type: application/json" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -d '{
       "query": {
         "match": {
           "content": { <1>
             "query": "What causes muscle soreness after running?" <2>
           }
         }
       }
     }'
```

1. The `semantic_text` field to search.
2. The query text.

:::

::::

:::{dropdown} Example response

```console-result
{
  "took": 292,
  "timed_out": false,
  "_shards": {
    "total": 6,
    "successful": 6,
    "skipped": 0,
    "failed": 0
  },
  "hits": {
    "total": {
      "value": 3,
      "relation": "eq"
    },
    "max_score": 0.8133085,
    "hits": [
      {
        "_index": "semantic-embeddings",
        "_id": "1",
        "_score": 0.8133085, <1>
        "_source": { <2>
          "content": "After running, cool down with light cardio for a few minutes to lower your heart rate and reduce muscle soreness."
        }
      },
      {
        "_index": "semantic-embeddings",
        "_id": "2",
        "_score": 0.69976115,
        "_source": {
          "content": "Marathon plans stress weekly mileage; carb loading before a race does not replace recovery between hard sessions."
        }
      },
      {
        "_index": "semantic-embeddings",
        "_id": "3",
        "_score": 0.5577712,
        "_source": {
          "content": "Tune cluster performance by monitoring thread pools and refresh interval."
        }
      }
    ]
  }
}
```

1. Documents are ranked by `_score`. A higher score indicates stronger semantic relevance to the query. If you use a model other than [`.jina-embeddings-v5-text-small`](/explore-analyze/elastic-inference/eis.md#jina-embeddings-v5-on-eis), such as ELSER, the scores might differ from this example.
2. `_source` contains the original document text. Embeddings are stored internally and excluded from the response by default.

:::

### {{esql}}

{{esql}} uses the [match (`:`) operator](elasticsearch://reference/query-languages/esql/functions-operators/operators.md#esql-match-operator), which automatically detects the `semantic_text` field and performs semantic search on it. The query uses `METADATA _score` to sort results by descending relevance score.

::::{tab-set}
:group: client

:::{tab-item} Console
:sync: console

```console
POST /_query?format=txt
{
  "query": """
    FROM semantic-embeddings METADATA _score <1>
    | WHERE content: "What causes muscle soreness after running?" <2>
    | SORT _score DESC <3>
    | LIMIT 1000 <4>
  """
}
```

1. Uses [`METADATA _score`](../esql-for-search.md#esql-for-search-scoring) to include the relevance score of each document.
2. Uses the [match (`:`) operator](elasticsearch://reference/query-languages/esql/functions-operators/operators.md#esql-match-operator) to run semantic search on the `content` `semantic_text` field.
3. Sorts by descending score so the most relevant results appear first.
4. Limits the results to 1000 documents.

:::

:::{tab-item} curl
:sync: curl

```bash
curl -X POST "${ELASTICSEARCH_URL}/_query?format=txt" \
     -H "Content-Type: application/json" \
     -H "Authorization: ApiKey ${API_KEY}" \
     -d '{
       "query": "FROM semantic-embeddings METADATA _score | WHERE content: \"What causes muscle soreness after running?\" | SORT _score DESC | LIMIT 1000"
     }'
```

:::

::::

:::{dropdown} Example response

```txt
                                                     content                                                     |  _score
-----------------------------------------------------------------------------------------------------------------+----------
After running, cool down with light cardio for a few minutes to lower your heart rate and reduce muscle soreness.|0.8133085
Marathon plans stress weekly mileage; carb loading before a race does not replace recovery between hard sessions.|0.69976115
Tune cluster performance by monitoring thread pools and refresh interval.                                        |0.5577712
```

If you use a model other than [`.jina-embeddings-v5-text-small`](/explore-analyze/elastic-inference/eis.md#jina-embeddings-v5-on-eis), such as ELSER, the scores might differ from this example.

:::

## Next steps [semantic-text-next-steps]

To go deeper with `semantic_text`, configure custom chunking, or expand into hybrid search, explore these resources:

- [Semantic text field type](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md): Overview of `semantic_text` and an extended mapping example.
    - [Set up and configure `semantic_text` fields](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text-setup-configuration.md): Configure {{infer}} endpoints and learn about default endpoint considerations across versions.
    - [Chunking in `semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text-reference.md#chunking-behavior): Reference for `semantic_text` parameters and automatic chunking behavior.
    - [Index pre-chunked content](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text-ingestions.md#pre-chunking): Pass pre-chunked string arrays, use `copy_to`, and handle partial updates.
    - [Search and retrieve `semantic_text` fields](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text-search-retrieval.md): Supported query types, chunk retrieval, embedding inspection, and semantic highlighting.
- [](../hybrid-semantic-text.md): Combine semantic search on `semantic_text` with lexical search on a `text` field.
- [](../vector/vector-storage-for-semantic-search.md): Reduce memory usage and optimize search performance for dense vector embeddings, including quantization strategies such as [BBQ](elasticsearch://reference/elasticsearch/mapping-reference/bbq.md).
- [](../vector/knn/troubleshoot-knn-search.md): Troubleshoot kNN searches that fail or return unexpected results. `semantic_text` stores embeddings internally, so a missing vector in `_source` does not mean indexing failed.

## Related pages [semantic-text-further-examples]

If you want a different starting point or semantic search workflow, refer to these pages:

- [](../get-started/quickstarts.md): General search quickstart comparing keyword and semantic search on a sample dataset.
- [](../semantic-search.md): Compare all semantic search workflows in {{es}} (`semantic_text`, {{infer-cap}} API, and manual model deployment).
- [](semantic-search-inference.md): Manage `dense_vector` or `sparse_vector` mappings and {{infer}} ingest pipelines directly with the {{infer-cap}} API.

### Related blog posts

:::{note}
Blog posts aren't kept up to date with every release. Check the docs for the latest behavior.
:::

* [Customizing chunking & index options in Elasticsearch's semantic text field type](https://www.elastic.co/search-labs/blog/semantic-text-chunking-index-options): Worked examples of configuring chunking and `index_options` per field.
