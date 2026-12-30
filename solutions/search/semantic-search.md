---
navigation_title: Semantic search for text
mapped_pages:
  - https://www.elastic.co/guide/en/elasticsearch/reference/current/semantic-search.html
  - https://www.elastic.co/guide/en/serverless/current/elasticsearch-reference-semantic-search.html
applies_to:
  stack: ga
  serverless: ga
products:
  - id: elasticsearch
  - id: cloud-serverless
description: Set up semantic search for text in Elasticsearch using managed embeddings with semantic_text, automatic or custom chunking, or bring-your-own vector fields.
---

# Semantic search for text in {{es}} [semantic-search]

Semantic search represents text as vector embeddings so {{es}} can retrieve documents by meaning and intent, even when a query doesn't share exact words with the indexed text. Use this guide to choose between managed embeddings with `semantic_text` and bring-your-own vector fields, decide how to chunk long documents, and start with the right index mapping.

Semantic search is available across {{serverless-full}} (using an [{{es}} {{vectordb}} project](/solutions/vector-database.md) with a [free 14-day trial](https://cloud.elastic.co/serverless-registration?onboarding_token=vector)), {{ech}}, and self-managed deployments ([compare deployment options](/get-started/deployment-options.md#quick-start-options)). To explore the {{infer}} infrastructure and broader AI capabilities behind semantic search, refer to [Elastic {{infer-cap}}](/explore-analyze/elastic-inference.md) and [AI-powered features](/explore-analyze/ai-features.md).

:::{note}
For multimodal search across text, images, audio, video, and documents, refer to [Multimodal search](multimodal-search.md). For lower-level vector search concepts and indexing details, refer to [Vector search in {{es}}](vector.md).
:::

## Choose an approach [using-nlp-models]

Two key upfront decisions determine the right approach for your use case: whether {{es}} generates the embeddings for you, and how long documents are split into chunks.

| Approach | Field type | Chunking | Best for |
| --- | --- | --- | --- |
| [**Managed vectors + automatic chunking**](#_semantic_text_workflow) (recommended) | [`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md) | Automatic ([`sentence`, `word`, or `recursive`](/explore-analyze/elastic-inference/inference-api.md#infer-chunking-config); `recursive` {applies_to}`stack: ga 9.1+` {applies_to}`serverless: ga`) | Most text search and RAG workloads with zero pipeline setup |
| [**Managed vectors + pre-chunked or no chunking**](#_semantic_text_workflow) | [`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md) | [`strategy: "none"`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text-ingestions.md#pre-chunking) {applies_to}`stack: ga 9.1+` {applies_to}`serverless: ga` (string array or single string) | Custom splitting (heading breadcrumbs, code ASTs, PDFs) or whole-field embeddings |
| [**Unmanaged vectors (one vector per document)**](#semantic-search-unmanaged-vectors) | [`dense_vector`](elasticsearch://reference/elasticsearch/mapping-reference/dense-vector.md) or [`sparse_vector`](elasticsearch://reference/elasticsearch/mapping-reference/sparse-vector.md) | External ([bring your own vectors](vector/bring-own-vectors.md)) | Pre-computed embeddings or short text embedded outside {{es}} |
| [**Unmanaged vectors + manual chunking**](#semantic-search-unmanaged-vectors) | [`nested`](elasticsearch://reference/elasticsearch/mapping-reference/nested.md) + [`dense_vector`](elasticsearch://reference/elasticsearch/mapping-reference/dense-vector.md) | External ([nested kNN search](vector/knn/nested-knn-search.md)) | Per-chunk metadata filters, adjacent-chunk retrieval, or custom embedding pipelines |

### Managed vectors with `semantic_text` (recommended) [_semantic_text_workflow]

[`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md) is the recommended field type for most semantic search workloads. {{es}} manages embedding generation through an {{infer}} endpoint (such as [Elastic {{infer-cap}} Service (EIS)](/explore-analyze/elastic-inference/eis.md), an ML-node endpoint, or an [external {{infer}}](/explore-analyze/elastic-inference/external.md) provider) and handles chunking, storage, and query-time embedding automatically.

::::{tab-set}
:group: semantic-text-chunking

:::{tab-item} Automatic chunking
:sync: auto-chunking

By default, `semantic_text` splits long text automatically using the endpoint's default chunking configuration (`sentence` strategy, up to 250 words per chunk, 1 sentence overlap). You can override `chunking_settings` per field, for example using `recursive` chunking for structured Markdown:

```console
PUT my-semantic-index
{
  "mappings": {
    "properties": {
      "content": {
        "type": "semantic_text",
        "inference_id": ".jina-embeddings-v5-text-small", <1>
        "chunking_settings": { <2>
          "strategy": "recursive",
          "separator_group": "markdown",
          "max_chunk_size": 250
        }
      }
    }
  }
}
```

1. Uses the preconfigured [`.jina-embeddings-v5-text-small`](/explore-analyze/elastic-inference/eis.md#jina-embeddings-v5-on-eis) endpoint on EIS ({applies_to}`stack: ga 9.4+` {applies_to}`serverless: ga`). Omit `inference_id` to use your deployment's default endpoint, or pass any custom {{infer}} endpoint ID.
2. Optional. Omit `chunking_settings` to use the endpoint's default chunking behavior. The `recursive` strategy requires Stack 9.1 or later ({applies_to}`stack: ga 9.1+` {applies_to}`serverless: ga`).

:::

:::{tab-item} Pre-chunked or no chunking
:sync: pre-chunked

{applies_to}`stack: ga 9.1+` {applies_to}`serverless: ga` Set `chunking_settings.strategy` to `none` when you want a single embedding per field without splitting, or when your ingestion pipeline splits documents ahead of time (for example, to split on custom boundaries or prepend heading context). Pass an array of strings and {{es}} embeds each element as a separate chunk without further splitting:

```console
PUT my-prechunked-index
{
  "mappings": {
    "properties": {
      "passages": {
        "type": "semantic_text",
        "inference_id": ".jina-embeddings-v5-text-small",
        "chunking_settings": {
          "strategy": "none"
        }
      }
    }
  }
}
```

```console
POST my-prechunked-index/_doc/1
{
  "passages": [
    "Overview > First self-contained passage.",
    "Overview > Second self-contained passage."
  ]
}
```

:::

::::

% TODO: Link to the "Choosing a chunking strategy" decision guide once published.

To get started with `semantic_text`:

- Follow the end-to-end [Semantic search with `semantic_text`](semantic-search/semantic-search-semantic-text.md) tutorial.
- Review [Configuring chunking](/explore-analyze/elastic-inference/inference-api.md#infer-chunking-config) for `sentence`, `word`, `recursive`, `none`, and external Jina [late chunking](/explore-analyze/elastic-inference/inference-api.md#infer-late-chunking).
- Learn about [searching and retrieving `semantic_text` fields](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text-search-retrieval.md) and [pre-chunked ingestion](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text-ingestions.md#pre-chunking).

### Unmanaged vectors (bring your own embeddings) [semantic-search-unmanaged-vectors]

If you generate embeddings outside {{es}}, or need per-chunk metadata filtering or custom chunk retrieval, map [`dense_vector`](elasticsearch://reference/elasticsearch/mapping-reference/dense-vector.md) or [`sparse_vector`](elasticsearch://reference/elasticsearch/mapping-reference/sparse-vector.md) fields directly.

::::{tab-set}
:group: unmanaged-vectors

:::{tab-item} Single vector per document
:sync: single-vector

Store one pre-computed embedding per document when your text fits within the model's context window or you already embed full records upstream:

```console
PUT my-vectors-index
{
  "mappings": {
    "properties": {
      "content": {
        "type": "text"
      },
      "content_embedding": {
        "type": "dense_vector",
        "dims": 1024, <1>
        "index": true,
        "similarity": "cosine"
      }
    }
  }
}
```

1. Must match the dimensionality produced by your embedding model.

:::

:::{tab-item} Chunked passages (nested)
:sync: nested-vectors

Store one vector per chunk inside a [`nested`](elasticsearch://reference/elasticsearch/mapping-reference/nested.md) field when you chunk long documents externally and need passage-level retrieval, `inner_hits`, or per-chunk metadata filters:

```console
PUT my-chunked-vectors-index
{
  "mappings": {
    "properties": {
      "title": {
        "type": "text"
      },
      "chunks": {
        "type": "nested",
        "properties": {
          "text": {
            "type": "text",
            "index": false
          },
          "embedding": {
            "type": "dense_vector",
            "dims": 1024,
            "index": true,
            "similarity": "cosine"
          },
          "section": {
            "type": "keyword"
          }
        }
      }
    }
  }
}
```

:::

::::

To get started with unmanaged vectors:

- Follow [Bring your own dense vectors](vector/bring-own-vectors.md) for single-vector ingestion and `knn` search.
- Follow [Nested approximate kNN search](vector/knn/nested-knn-search.md) for manually chunked passages, per-chunk filters, and `inner_hits`.
- Refer to [Sparse vectors](vector/sparse-vector.md) for learned sparse representations and [Semantic search and vector search](vector.md#semantic-search-vs-vector-search) to compare managed and unmanaged approaches.

## Ingest-pipeline workflows [semantic-search-ingest-pipelines]

You can also pair `dense_vector` or `sparse_vector` mappings with {{infer}} ingest pipelines or models deployed directly via Eland. For most new projects, [`semantic_text`](semantic-search/semantic-search-semantic-text.md) or [bringing your own vectors](vector/bring-own-vectors.md) is simpler to set up and maintain.

If you use or maintain an ingest-pipeline workflow, refer to:

- [Semantic search with the {{infer}} API](semantic-search/semantic-search-inference.md)
- [Semantic search with ELSER (ingest pipelines)](semantic-search/semantic-search-elser-ingest-pipelines.md)
- [Tutorial: Dense and sparse workflows using ingest pipelines](semantic-search/dense-versus-sparse-ingest-pipelines.md)
- [Using Cohere with {{es}}](semantic-search/cohere-es.md)

## Next steps [semantic-search-read-more]

- [Hybrid search](hybrid-search.md) and [Semantic reranking](ranking/semantic-reranking.md): Combine keyword and semantic retrieval and rerank top candidates.
- [Optimizing vector storage](vector/vector-storage-for-semantic-search.md): Reduce the memory footprint of dense vector embeddings with quantization.
- [Using OpenAI compatible models](semantic-search/using-openai-compatible-models.md): Connect local or OpenAI-compatible model servers through the {{infer}} API.
- [Interactive `semantic_text` notebook](https://github.com/elastic/elasticsearch-labs/blob/main/notebooks/search/09-semantic-text.ipynb): Run an executable Python example from [`elasticsearch-labs`](https://github.com/elastic/elasticsearch-labs).
