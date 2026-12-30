---
mapped_pages:
  - https://www.elastic.co/guide/en/elasticsearch/reference/8.18/esql-for-search.html
applies_to:
  stack:
  serverless:
products:
  - id: elasticsearch
---

% ℹ️ 8.x version of this doc lives in elasticsearch repo
% https://github.com/elastic/elasticsearch/blob/8.x/docs/reference/esql/esql-for-search.asciidoc

# {{esql}} for search [esql-for-search]

This page provides an overview of how to use {{esql}} for search use cases.

::::{tip}
For a hands-on tutorial check out [Search and filter with {{esql}}](elasticsearch://reference/query-languages/esql/esql-search-tutorial.md).
::::

## {{esql}} search quick reference

The following table summarizes the key search features available in [{{esql}}](elasticsearch://reference/query-languages/esql.md) and when they were introduced, organized chronologically by their stack version availability.

:::{note}
Features are usually available on {{serverless-full}} before stack-versioned deployments.
:::

% Source of truth: https://github.com/elastic/elasticsearch/blob/main/docs/reference/query-languages/esql/_snippets/lists/search-functions.md?plain=1

| Feature | Description | Available since |
|---------|-------------|----------------|
| [Match function/operator](#match-function-and-operator) | Perform basic text searches with `MATCH` function or match operator (`:`) | 8.17 |
| [Query string function](#qstr-function) | Execute complex queries with `QSTR` using Query String syntax | 8.17 |
| [Relevance scoring](#esql-for-search-scoring) | Calculate and sort by relevance with `METADATA _score` | 8.18/9.0 |
| [Semantic search](#semantic-search) | Perform semantic searches on `semantic_text` field types | 8.18/9.0 |
| [Hybrid search](#hybrid-search) | Combine lexical and semantic search approaches with custom weights | 8.18/9.0 |
| [Kibana Query Language](#kql-function) | Use Kibana Query Language with the `KQL` function | 8.18/9.0 |
| [Match phrase function](#match_phrase-function) | Perform phrase matching with `MATCH_PHRASE` function | 8.19/9.1 |
| [FORK command](#fork-and-fuse) | Create multiple execution branches to operate on the same input data | 8.19/9.1 |
| [FUSE command](#fork-and-fuse) | Combine and score results from multiple queries for hybrid search | 9.2 |
| [KNN function](#knn-function) | Find k nearest vectors using approximate search on indexed fields | 9.2 |
| [RERANK command](#semantic-reranking-with-rerank) | Re-score search results using inference models for improved relevance | 9.2 |
| [COMPLETION command](#text-generation-with-completion) | Perform arbitrary text generation tasks by calling LLMs | 9.2 |
| [TEXT_EMBEDDING function](#text_embedding-function) | Generate dense vector embeddings using inference endpoints | 9.3 |
| [DECAY function](#decay-function) | Calculate a relevance score that decays based on the distance of a field value from a target origin | 9.3 |
| [SCORE function](#score-function) | Score an expression using full-text functions; returns scores for all resulting documents | 9.3 |
| [TOP_SNIPPETS function](#top_snippets-function) | Extract the best snippets for a given query string from a text field | 9.3 |
| [MMR command](#result-diversification-with-mmr) | Reduce redundancy in results using Maximum Marginal Relevance diversification | 9.4 (preview) |
| [EMBEDDING function](#embedding-function) | Generate dense vector embeddings from multimodal input using inference endpoints | 9.5 (preview) |
| [MATCH on expressions](#match-on-expressions) | Search computed columns and other non-indexed values with `MATCH` | 9.5 (preview) |
| [MATCH_PHRASE on expressions](#match-on-expressions) | Search computed columns and other non-indexed values with `MATCH_PHRASE` | 9.6 |
| [KNN on expressions](#match-on-expressions) | Find nearest vectors in computed `dense_vector` columns using exact search | 9.6 (preview) |
| [DENSE_VECTOR command](#dense_vector-command) | Generate embeddings for each row while the query runs, without indexing them | 9.6 (preview) |

## How search works in {{esql}}

{{esql}} provides two distinct approaches for finding documents: filtering and searching. Understanding the difference is crucial for building effective queries and choosing the right approach for your use case.

**Filtering** removes documents that don't meet your criteria. It's a binary yes/no decision - documents either match your conditions or they don't. Filtering is faster because it doesn't calculate relevance scores and leverages efficient index structures for exact matches, ranges, and boolean logic.

**Searching** both filters documents and ranks them by relevance. It calculates a score for each matching document based on how well the content matches your query, allowing you to sort results from most relevant to least relevant. Search functions use advanced text analysis including stemming, synonyms, and fuzzy matching.

**When to choose filtering:**
- Exact category matches (`category.keyword == "Electronics"`)
- Date ranges (`date >= "2023-01-01"`)
- Numerical comparisons (`price < 100`)
- Any scenario where you want all matching results without ranking

**When to choose searching:**
- Text queries where some results are more relevant than others
- Finding documents similar to a search phrase
- Any scenario where you want the "best" matches first
- You want to use [analyzers](elasticsearch://reference/elasticsearch/mapping-reference/analyzer.md) or [synonyms](/solutions/search/full-text/search-with-synonyms.md) 

{{esql}}'s search functions address several key limitations that existed for text filtering: they work directly on multivalued fields, leverage analyzers for proper text analysis, and use optimized Lucene index structures for better performance.

### Relevance scoring [esql-for-search-scoring]

To get relevance-ranked results, you must explicitly request scoring with `METADATA _score` and sort by the score. Without this, even search functions like `MATCH` will only filter documents without ranking them.

**Without `METADATA _score`**: All operations are filtering-only, even `MATCH`, `QSTR`, and `KQL` functions. Documents either match or don't match - no ranking occurs.

**With `METADATA _score`**: [Search functions](elasticsearch://reference/query-languages/esql/functions-operators/search-functions.md) contribute to relevance scores, while filtering operations (range conditions, exact matches) don't affect scoring. You must explicitly use `SORT _score DESC` to see the most relevant results first.

This gives you full control over when to use fast filtering versus slower but more powerful relevance-based searching.

## Search functions

The following functions provide text-based search capabilities in {{esql}} with different levels of precision and control.

### `MATCH` function and operator

{{esql}} offers two syntax options for match, which replicate the functionality of [match](elasticsearch://reference/query-languages/query-dsl/query-dsl-match-query.md) queries in Query DSL.

- Use the compact [operator syntax (:)](elasticsearch://reference/query-languages/esql/functions-operators/operators.md#esql-match-operator) for simple text matching with default parameters.
- Use the [MATCH function syntax](elasticsearch://reference/query-languages/esql/functions-operators/search-functions/match.md) for more control over the query, such as specifying analyzers, fuzziness, and other parameters.

Refer to the [tutorial](elasticsearch://reference/query-languages/esql/esql-search-tutorial.md#step-3-basic-search-operations) for examples of both syntaxes.

### `MATCH_PHRASE` function

Use the [`MATCH_PHRASE` function](elasticsearch://reference/query-languages/esql/functions-operators/search-functions/match_phrase.md) to perform a `match_phrase` query on the specified field. This is equivalent to using the [match_phrase query](elasticsearch://reference/query-languages/query-dsl/query-dsl-match-query-phrase.md) in Query DSL.

For exact phrase matching rather than individual word matching, use `MATCH_PHRASE`.

### Runtime search on expressions [match-on-expressions]

```{applies_to}
stack: preview =9.5, ga 9.6+
serverless: ga
```

`MATCH`, the match operator (`:`), and `MATCH_PHRASE` can search expressions that are not backed by an index, such as columns produced by `EVAL` or `STATS`. This is called runtime search: values are analyzed and matched row by row instead of using the inverted index, which is usually slower than searching an indexed field.

A full-text runtime search can appear anywhere in the query, and supports the same options as a search on an indexed field when it searches `text`. With `METADATA _score`, it contributes to the relevance score, but not with BM25, because an expression has no index statistics.

{applies_to}`stack: preview 9.6+` {applies_to}`serverless: preview` `KNN` also uses runtime search on `dense_vector` expressions, such as the embeddings that the [`DENSE_VECTOR` command](elasticsearch://reference/query-languages/esql/commands/dense-vector.md) generates. It runs an exact search that compares the query vector with the vector in every row, instead of an approximate search in a vector index. Unlike a full-text runtime search, `KNN` can't appear just anywhere in the query: it needs a `LIMIT` after it.

{applies_to}`stack: preview =9.5` In 9.5, only `MATCH` and the match operator support runtime search, with the same placement restrictions as a search on an indexed field. They don't support options and don't contribute to `_score`.

For details, refer to [Runtime search](elasticsearch://reference/query-languages/esql/esql-runtime-search.md) and [`KNN` on `dense_vector` expressions](elasticsearch://reference/query-languages/esql/esql-runtime-search.md#esql-runtime-search-knn).

### `QSTR` function

The [`QSTR` function](elasticsearch://reference/query-languages/esql/functions-operators/search-functions/qstr.md) provides the same functionality as the Query DSL's `query_string` query. This enables advanced search patterns with wildcards, boolean logic, and multi-field searches.

For complete details, refer to the [Query DSL `query_string` docs](elasticsearch://reference/query-languages/query-dsl/query-dsl-query-string-query.md).

### `KQL` function

Use the [KQL function](elasticsearch://reference/query-languages/esql/functions-operators/search-functions/kql.md) to use the [Kibana Query Language](/explore-analyze/query-filter/languages/kql.md) in your {{esql}} queries.

For migrating queries from other Kibana interfaces, the `KQL` function preserves existing query syntax and allows gradual migration to {{esql}} without rewriting existing Kibana queries.

### `KNN` function

The [`KNN` function](elasticsearch://reference/query-languages/esql/functions-operators/dense-vector-functions/knn.md) finds the k nearest vectors to a query vector, as measured by a similarity metric. It performs approximate search on indexed `dense_vector` or `semantic_text` fields.

{applies_to}`stack: preview 9.6+` {applies_to}`serverless: preview` On `dense_vector` expressions that are not backed by an index, `KNN` runs an exact search instead. Refer to [Runtime search on expressions](#match-on-expressions).

Use `KNN` for vector similarity search use cases, such as finding semantically similar documents or implementing recommendation systems based on vector embeddings.

### `TEXT_EMBEDDING` function

The [`TEXT_EMBEDDING` function](elasticsearch://reference/query-languages/esql/functions-operators/dense-vector-functions/text_embedding.md) generates dense vector embeddings from text input using a specified inference endpoint.

Use `TEXT_EMBEDDING` to generate query vectors for KNN searches against your vectorized data or for other dense vector based operations.

### `EMBEDDING` function

The [`EMBEDDING` function](elasticsearch://reference/query-languages/esql/functions-operators/dense-vector-functions/embedding.md) generates dense vector embeddings from multimodal input (text, images) using a specified inference endpoint with the `embedding` task type.

Use `EMBEDDING` when you need to generate query vectors from non-text inputs, such as base64-encoded images, for multimodal search use cases.

### `DENSE_VECTOR` command [dense_vector-command]
```{applies_to}
stack: preview 9.6+
serverless: preview
```

The [`DENSE_VECTOR` command](elasticsearch://reference/query-languages/esql/commands/dense-vector.md) generates an embedding for each row while the query runs and adds it as a `dense_vector` column. It can embed any `text` or `keyword` column, including indexed fields, columns you build with `EVAL`, and columns read from [external data sources](elasticsearch://reference/query-languages/esql/esql-data-federation.md). It can also embed base64-encoded images through a multimodal endpoint.

`TEXT_EMBEDDING` and `EMBEDDING` embed a single value, such as the query text. `DENSE_VECTOR` embeds a value that differs on every row. Search the generated column with [`KNN`](#match-on-expressions) or score it with a [vector similarity function](#vector-similarity-functions). Use the same inference endpoint for the rows and the query, so the vectors are comparable.

This query embeds each book's title and description together, then searches the result:

```esql
FROM books METADATA _score
| EVAL summary = CONCAT(title, ". ", description) <1>
| DENSE_VECTOR summary_dv = summary WITH { "inference_id": ".multilingual-e5-small-elasticsearch" } <2>
| EVAL query_dv = TEXT_EMBEDDING("someone is sent back in time to change history", ".multilingual-e5-small-elasticsearch") <3>
| WHERE KNN(summary_dv, query_dv) <4>
| SORT _score DESC
| LIMIT 3
| KEEP title, _score <5>
```

1. Combines each book's title and description into one column.
2. Embeds `summary` for each row. The command embeds at most 1,000 rows by default and drops the rest from the results, so `KNN` only searches the rows that remain. To control which rows are embedded, filter or sample them before `DENSE_VECTOR`.
3. Embeds the query text with the same inference endpoint, so the vectors are comparable.
4. Runs an exact search over every embedded row.
5. Removes the two vector columns from the output.

Because you only change the query, you can compare which text to embed, or which model to use, before you set up embeddings at index time. Every query pays the embedding cost, so use it to explore data and to test configurations. For searches you run regularly, embed the data at index time with [`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md) or a [`dense_vector`](elasticsearch://reference/elasticsearch/mapping-reference/dense-vector.md) field.

### Vector similarity functions

{{esql}} provides functions for computing similarity and distance between dense vectors:

- [`V_COSINE`](elasticsearch://reference/query-languages/esql/functions-operators/dense-vector-functions/v_cosine.md): cosine similarity
- [`V_DOT_PRODUCT`](elasticsearch://reference/query-languages/esql/functions-operators/dense-vector-functions/v_dot_product.md): dot product
- [`V_L1_NORM`](elasticsearch://reference/query-languages/esql/functions-operators/dense-vector-functions/v_l1_norm.md): Manhattan distance
- [`V_L2_NORM`](elasticsearch://reference/query-languages/esql/functions-operators/dense-vector-functions/v_l2_norm.md): Euclidean distance
- [`V_HAMMING`](elasticsearch://reference/query-languages/esql/functions-operators/dense-vector-functions/v_hamming.md): Hamming distance

These functions are useful for custom scoring logic, comparing query vectors against stored embeddings, or building custom reranking pipelines using `EVAL`.

### `DECAY` function

The [`DECAY` function](elasticsearch://reference/query-languages/esql/functions-operators/search-functions/decay.md) calculates a relevance score that decays based on the distance of a numeric, spatial, or date field value from a target origin, using configurable decay functions.

{applies_to}`stack: ga 9.7+` {applies_to}`serverless: ga` To boost recent documents or places near a location, refer to [Score by distance with {{esql}} `DECAY`](elasticsearch://reference/query-languages/esql/esql-decay-scoring.md).

### `SCORE` function

The [`SCORE` function](elasticsearch://reference/query-languages/esql/functions-operators/search-functions/score.md) scores an expression. Only full-text functions will be scored. Returns scores for all resulting documents.

### `TOP_SNIPPETS` function

The [`TOP_SNIPPETS` function](elasticsearch://reference/query-languages/esql/functions-operators/search-functions/top-snippets.md) extracts the best snippets for a given query string from a text field. It can be used on fields from the text family like [`text`](elasticsearch://reference/elasticsearch/mapping-reference/text.md) and [`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md).

## Advanced search capabilities

### Semantic search

[Semantic search](/solutions/search/semantic-search.md) leverages machine learning models to understand the meaning of text, enabling more accurate and context-aware search results.

In {{esql}}, you can perform semantic searches on [`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md) field types using the same match syntax as full-text search.

Refer to [semantic search with semantic_text](/solutions/search/semantic-search/semantic-search-semantic-text.md) for an example or follow the [tutorial](elasticsearch://reference/query-languages/esql/esql-search-tutorial.md).

### Hybrid search

[Hybrid search](/solutions/search/hybrid-search.md) combines lexical and semantic search with custom weights to leverage both exact keyword matching and semantic understanding.

#### `FORK` and `FUSE`

The [`FORK`](elasticsearch://reference/query-languages/esql/commands/fork.md) and [`FUSE`](elasticsearch://reference/query-languages/esql/commands/fuse.md) commands work together to enable hybrid search in {{esql}}.

`FORK` creates multiple execution branches that operate on the same input data. `FUSE` then combines and scores the results from these branches using either RRF (reciprocal rank fusion) or LINEAR (weighted score combination) methods. Together, these commands allow you to execute different search strategies (such as lexical and semantic searches) in parallel and merge their results with proper relevance scoring.

Refer to [hybrid search with semantic_text](hybrid-semantic-text.md) for an example or follow the [tutorial](elasticsearch://reference/query-languages/esql/esql-search-tutorial.md).

### Text generation with `COMPLETION`

The [`COMPLETION` command](elasticsearch://reference/query-languages/esql/commands/completion.md) sends prompts to a Large Language Model (LLM) for text generation tasks.

Use `COMPLETION` for question answering, summarization, translation, or other AI-powered text generation.


### Semantic reranking with `RERANK`

Use the [`RERANK` command](elasticsearch://reference/query-languages/esql/commands/rerank.md) to re-score search results using inference models for improved relevance. Refer to [semantic reranking](/solutions/search/ranking/semantic-reranking.md) for a comparison of the ES|QL and retriever approaches.

### Result diversification with `MMR`

The [`MMR` command](elasticsearch://reference/query-languages/esql/commands/mmr.md) uses Maximum Marginal Relevance to reduce redundancy in search results by removing documents that are too similar to each other. This is useful for ensuring variety in top results, particularly in RAG workflows where diverse context improves LLM output quality.

## Next steps [esql-for-search-next-steps]

### Tutorials and how-to guides [esql-for-search-tutorials]

- [Search and filter with {{esql}}](elasticsearch://reference/query-languages/esql/esql-search-tutorial.md): Hands-on tutorial for getting started with search tools in {{esql}}, with concrete examples of the functionalities described in this page
- [Score by distance with {{esql}} `DECAY`](elasticsearch://reference/query-languages/esql/esql-decay-scoring.md): Boost results by how close a date, number, or location is to a target, and combine that with relevance
- [Optimize {{esql}} query performance](elasticsearch://reference/query-languages/esql/esql-query-performance.md): Techniques for writing fast queries, including using full-text search functions instead of `LIKE` or `RLIKE`

### Technical reference [esql-for-search-reference]

- [Search functions](elasticsearch://reference/query-languages/esql/functions-operators/search-functions.md): Complete reference for all search functions
- [Dense vector functions](elasticsearch://reference/query-languages/esql/functions-operators/dense-vector-functions.md): Complete reference for vector embedding and similarity functions
- [Runtime search](elasticsearch://reference/query-languages/esql/esql-runtime-search.md): How `MATCH`, `MATCH_PHRASE`, and `KNN` search expressions that are not backed by an index
- [Limitations](elasticsearch://reference/query-languages/esql/limitations.md#esql-limitations-full-text-search): Current limitations for search functions in {{esql}}

### Related blog posts [esql-for-search-blogs]

- [{{esql}}, you know for Search](https://www.elastic.co/search-labs/blog/esql-introducing-scoring-semantic-search): Introducing scoring and semantic search
- [Introducing full text filtering in {{esql}}](https://www.elastic.co/search-labs/blog/filtering-in-esql-full-text-search-match-qstr): Overview of {{esql}}'s text filtering capabilities
