---
mapped_pages:
  - https://www.elastic.co/guide/en/elasticsearch/reference/current/specify-analyzer.html
applies_to:
  stack: ga
  serverless: ga
products:
  - id: elasticsearch
---

# Specify an analyzer [specify-analyzer]

{{es}} offers a variety of ways to specify built-in or custom analyzers:

* By `text` field, index, or query
* For [index or search time](index-search-analysis.md)

::::{admonition} Keep it simple
:class: tip

The flexibility to specify analyzers at different levels and for different times is great… *but only when it’s needed*.

In most cases, a simple approach works best: Specify an analyzer for each `text` field, as outlined in [Specify the analyzer for a field](#specify-index-field-analyzer).

This approach works well with {{es}}'s default behavior, letting you use the same analyzer for indexing and search. It also lets you quickly see which analyzer applies to which field using the [get mapping API]({{es-apis}}operation/operation-indices-get-mapping).

If you don’t typically create mappings for your indices, you can use [index templates](../templates.md) to achieve a similar effect.

::::


## How {{es}} determines the index analyzer [specify-index-time-analyzer]

{{es}} determines which index analyzer to use by checking the following parameters in order:

1. The [`analyzer`](elasticsearch://reference/elasticsearch/mapping-reference/analyzer.md) mapping parameter for the field. See [Specify the analyzer for a field](#specify-index-field-analyzer).
2. The `analysis.analyzer.default` index setting. See [Specify the default analyzer for an index](#specify-index-time-default-analyzer).

If none of these parameters are specified, the [`standard` analyzer](elasticsearch://reference/text-analysis/analysis-standard-analyzer.md) is used.


## Specify the analyzer for a field [specify-index-field-analyzer]

When mapping an index, you can use the [`analyzer`](elasticsearch://reference/elasticsearch/mapping-reference/analyzer.md) mapping parameter to specify an analyzer for each `text` field.

The following [create index API]({{es-apis}}operation/operation-indices-create) request sets the `whitespace` analyzer as the analyzer for the `title` field.

```console
PUT my-index-000001
{
  "mappings": {
    "properties": {
      "title": {
        "type": "text",
        "analyzer": "whitespace"
      }
    }
  }
}
```


## Specify the default analyzer for an index [specify-index-time-default-analyzer]

In addition to a field-level analyzer, you can set a fallback analyzer for using the `analysis.analyzer.default` setting.

The following [create index API]({{es-apis}}operation/operation-indices-create) request sets the `simple` analyzer as the fallback analyzer for `my-index-000001`.

```console
PUT my-index-000001
{
  "settings": {
    "analysis": {
      "analyzer": {
        "default": {
          "type": "simple"
        }
      }
    }
  }
}
```


## How {{es}} determines the search analyzer [specify-search-analyzer]

::::{warning}
In most cases, specifying a different search analyzer is unnecessary. Doing so could negatively impact relevancy and result in unexpected search results.

If you choose to specify a separate search analyzer, we recommend you thoroughly [test your analysis configuration](/manage-data/data-store/text-analysis/test-an-analyzer.md) before deploying in production.

::::


At search time, {{es}} determines which search analyzer to use by checking the following parameters in order:

1. The [`analyzer`](elasticsearch://reference/elasticsearch/mapping-reference/analyzer.md) parameter in the search query. See [Specify the search analyzer for a query](#specify-search-query-analyzer).
2. The [`search_analyzer`](elasticsearch://reference/elasticsearch/mapping-reference/search-analyzer.md) mapping parameter for the field. See [Specify the search analyzer for a field](#specify-search-field-analyzer).
3. The `analysis.analyzer.default_search` index setting, when the field doesn't set `analyzer`. See [Specify the default search analyzer for an index](#specify-search-default-analyzer).
4. The index analyzer for the field. See [How {{es}} determines the index analyzer](#specify-index-time-analyzer).

`default_search` applies only when the field doesn't set `analyzer`. When the field sets `analyzer` and doesn't set `search_analyzer`, the query uses that field analyzer.

If none of these parameters are specified, the [`standard` analyzer](elasticsearch://reference/text-analysis/analysis-standard-analyzer.md) is used.

A phrase query uses [`search_quote_analyzer`](elasticsearch://reference/elasticsearch/mapping-reference/analyzer.md#search-quote-analyzer) instead of the search analyzer, unless the query sets `analyzer`. This includes `match_phrase`, `match_phrase_prefix`, and quoted text in a `query_string` query. When the field sets `search_quote_analyzer`, the phrase uses it. When the field sets neither `analyzer` nor `search_analyzer` and the index defines `default_search_quoted`, the phrase uses `default_search_quoted`. Otherwise, the phrase uses the search analyzer selected in the list above.


## Specify the search analyzer for a query [specify-search-query-analyzer]

When writing a [full-text query](elasticsearch://reference/query-languages/query-dsl/full-text-queries.md), you can use the `analyzer` parameter to specify a search analyzer. If provided, this overrides any other search analyzers.

The following [search API]({{es-apis}}operation/operation-search) request sets the `stop` analyzer as the search analyzer for a [`match`](elasticsearch://reference/query-languages/query-dsl/query-dsl-match-query.md) query.

```console
GET my-index-000001/_search
{
  "query": {
    "match": {
      "message": {
        "query": "Quick foxes",
        "analyzer": "stop"
      }
    }
  }
}
```

## Specify the search analyzer for a field [specify-search-field-analyzer]

When mapping an index, you can use the [`search_analyzer`](elasticsearch://reference/elasticsearch/mapping-reference/analyzer.md) mapping parameter to specify a search analyzer for each `text` field.

If a search analyzer is provided, the index analyzer must also be specified using the `analyzer` parameter.

The following [create index API]({{es-apis}}operation/operation-indices-create) request sets the `simple` analyzer as the search analyzer for the `title` field.

```console
PUT my-index-000001
{
  "mappings": {
    "properties": {
      "title": {
        "type": "text",
        "analyzer": "whitespace",
        "search_analyzer": "simple"
      }
    }
  }
}
```


## Specify the default search analyzer for an index [specify-search-default-analyzer]

When [creating an index]({{es-apis}}operation/operation-indices-create), you can set a default search analyzer using the `analysis.analyzer.default_search` setting.

If a search analyzer is provided, a default index analyzer must also be specified using the `analysis.analyzer.default` setting.

The following  [create index API]({{es-apis}}operation/operation-indices-create) request sets the `whitespace` analyzer as the default search analyzer for the `my-index-000001` index.

```console
PUT my-index-000001
{
  "settings": {
    "analysis": {
      "analyzer": {
        "default": {
          "type": "simple"
        },
        "default_search": {
          "type": "whitespace"
        }
      }
    }
  }
}
```

## Update analyzers on existing indices
```yaml {applies_to}
serverless: unavailable
```

You can only define new analyzers on closed indices. To add an analyzer, you must close the index, define the analyzer, and reopen the index.

For example, the following commands add the `content` analyzer to the `my-index-000001` index:

```console
POST /my-index-000001/_close
```
% TEST[setup:my_index]

```console
PUT /my-index-000001/_settings
{
  "analysis" : {
    "analyzer":{
      "content":{
        "type":"custom",
        "tokenizer":"whitespace"
      }
    }
  }
}
```
% TEST[continued]

```console
POST /my-index-000001/_open
```
% TEST[continued]

::::{warning}
You cannot close the write index of a data stream. To update the analyzer for a data stream's write index and future backing indices, update the analyzer in the [index template](/manage-data/data-store/data-streams/set-up-data-stream.md#create-index-template) used by the stream. Then [roll over the data stream](/manage-data/data-store/data-streams/use-data-stream.md#manually-roll-over-a-data-stream) to apply the new analyzer to the stream's write index and future backing indices. This affects searches and any new data added to the stream after the rollover. However, it does not affect the data stream's backing indices or their existing data.

To change the analyzer for existing backing indices, you must create a new data stream and reindex your data into it. See [Use reindex to change mappings or settings](../data-streams/modify-data-stream.md#data-streams-use-reindex-to-change-mappings-settings).
::::
