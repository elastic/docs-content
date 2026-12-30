---
navigation_title: Searches
description: Diagnose and fix common Elasticsearch search problems including missing results, unexpected ordering, slow queries, and relevance issues.
type: troubleshooting
mapped_pages:
  - https://www.elastic.co/guide/en/elasticsearch/reference/current/troubleshooting-searches.html
  - https://www.elastic.co/guide/en/serverless/current/devtools-dev-tools-troubleshooting.html
applies_to:
  stack:
  serverless:
products:
  - id: elasticsearch
  - id: cloud-serverless
---

# Troubleshoot searches [troubleshooting-searches]

When you query your data, {{es}} might return an error, no search results, or results in an unexpected order. This guide describes how to troubleshoot searches.

## Ensure the data stream, index, or alias exists [troubleshooting-searches-exists]

{{es}} returns an `index_not_found_exception` when the data stream, index or alias you try to query does not exist. This can happen when you misspell the name or when the data has been indexed to a different data stream or index.

Use the [exists API]({{es-apis}}operation/operation-indices-exists) to check whether a data stream, index, or alias exists:

```console
HEAD my-data-stream
```

Use the [data stream stats API]({{es-apis}}operation/operation-indices-data-streams-stats-1) to list all data streams:

```console
GET /_data_stream/_stats?human=true
```

Use the [get index API]({{es-apis}}operation/operation-indices-get) to list all indices and their aliases:

```console
GET _all?filter_path=*.aliases
```

Instead of an error, it is possible to retrieve partial search results if some of the indices you’re querying are unavailable. Set `ignore_unavailable` to `true`:

```console
GET /my-alias/_search?ignore_unavailable=true
```


## Ensure the data stream or index contains data [troubleshooting-searches-data]

When a search request returns no hits, the data stream or index may contain no data. This can happen when there is a data ingestion issue. For example, the data may have been indexed to a data stream or index with another name.

Use the [count API]({{es-apis}}operation/operation-count) to retrieve the number of documents in a data stream or index. Check that `count` in the response is not 0.

```console
GET /my-index-000001/_count
```

::::{note}
When getting no search results in {{kib}}, check that you have selected the correct data view and a valid time range. Also, ensure the data view has been configured with the correct time field.
::::



## Check that the field exists and its capabilities [troubleshooting-searches-field-exists-caps]

Querying a field that does not exist will not return any results. Use the [field capabilities API]({{es-apis}}operation/operation-field-caps) to check whether a field exists:

```console
GET /my-index-000001/_field_caps?fields=my-field
```

If the field does not exist, check the data ingestion process. The field may have a different name.

If the field exists, the request will return the field’s type and whether it is searchable and aggregatable.

```console-response
{
  "indices": [
    "my-index-000001"
  ],
  "fields": {
    "my-field": {
      "keyword": {
        "type": "keyword",         <1>
        "metadata_field": false,
        "searchable": true,        <2>
        "aggregatable": true       <3>
      }
    }
  }
}
```

1. The field is of type `keyword` in this index.
2. The field is searchable in this index.
3. The field is aggregatable in this index.



## Check the field’s mappings [troubleshooting-searches-mappings]

A field’s capabilities are determined by its [mapping](../../manage-data/data-store/mapping.md). To retrieve the mapping, use the [get mapping API](../../manage-data/data-store/mapping.md):

```console
GET /my-index-000001/_mappings
```

If you query a `text` field, pay attention to the analyzer that may have been configured. You can use the [analyze API]({{es-apis}}operation/operation-indices-analyze) to check how a field’s analyzer processes values and query terms:

```console
GET /my-index-000001/_analyze
{
  "field" : "my-field",
  "text" : "this is a test"
}
```

To change the mapping of an existing field, refer to [Changing the mapping of a field](../../manage-data/data-store/mapping.md#updating-field-mappings).

## Debug tokenization [troubleshooting-searches-tokenization]

If a `match` query misses a document you expect to find, use the [analyze API]({{es-apis}}operation/operation-indices-analyze) to compare the tokens generated at index time and search time.

1. Analyze the document text using `field`, as shown above. This runs the index analyzer.
2. Analyze the query text using `analyzer`. Specify the name of the field's search analyzer. If the `match` query specifies an analyzer, use that name instead.

For examples, refer to [Test an analyzer](../../manage-data/data-store/text-analysis/test-an-analyzer.md) and [Fix token mismatches between index and query](troubleshooting-search-relevance.md#troubleshooting-relevance-tokens).

## Check the field’s values [troubleshooting-check-field-values]

Use the [`exists` query](elasticsearch://reference/query-languages/query-dsl/query-dsl-exists-query.md) to check whether there are documents that return a value for a field. Check that `count` in the response is not 0.

```console
GET /my-index-000001/_count
{
  "query": {
    "exists": {
      "field": "my-field"
    }
  }
}
```

If the field is aggregatable, you can use [aggregations](../../explore-analyze/query-filter/aggregations.md) to check the field’s values. For `keyword` fields, you can use a [terms aggregation](elasticsearch://reference/aggregations/search-aggregations-bucket-terms-aggregation.md) to retrieve the field’s most common values:

```console
GET /my-index-000001/_search?filter_path=aggregations
{
  "size": 0,
  "aggs": {
    "top_values": {
      "terms": {
        "field": "my-field",
        "size": 10
      }
    }
  }
}
```

For numeric fields, you can use the [stats aggregation](elasticsearch://reference/aggregations/search-aggregations-metrics-stats-aggregation.md) to get an idea of the field’s value distribution:

```console
GET my-index-000001/_search?filter_path=aggregations
{
  "aggs": {
    "my-num-field-stats": {
      "stats": {
        "field": "my-num-field"
      }
    }
  }
}
```

If the field does not return any values, check the data ingestion process. The field may have a different name.


## Check the latest value [troubleshooting-searches-latest-data]

For time-series data, confirm there is non-filtered data within the attempted time range. For example, if you are trying to query the latest data for the `@timestamp` field, run the following to see if the max `@timestamp` falls within the attempted range:

```console
GET my-index-000001/_search?sort=@timestamp:desc&size=1
```


## Validate, explain, and profile queries [troubleshooting-searches-validate-explain-profile]

When a query returns unexpected results, {{es}} offers several tools to investigate why.

The [validate API]({{es-apis}}operation/operation-indices-validate-query) enables you to validate a query. Use the `rewrite` parameter to return the Lucene query an {{es}} query is rewritten into:

```console
GET /my-index-000001/_validate/query?rewrite=true
{
  "query": {
    "match": {
      "user.id": {
        "query": "kimchy",
        "fuzziness": "auto"
      }
    }
  }
}
```

Use the [explain API]({{es-apis}}operation/operation-explain) to find out why a specific document matches or doesn’t match a query. For deeper relevance debugging, refer to [Troubleshoot search relevance](troubleshooting-search-relevance.md).

```console
GET /my-index-000001/_explain/0
{
  "query" : {
    "match" : { "message" : "elasticsearch" }
  }
}
```

The [profile API](elasticsearch://reference/elasticsearch/rest-apis/search-profile.md) provides detailed timing information about a search request. For a visual representation of the results, use the [Search Profiler](../../explore-analyze/query-filter/tools/search-profiler.md) in {{kib}}.

::::{note}
To troubleshoot queries in {{kib}}, select **Inspect** in the toolbar. Next, select **Request**. You can now copy the query {{kib}} sent to {{es}} for further analysis in Console.
::::



## Check index settings [troubleshooting-searches-settings]

[Index settings](elasticsearch://reference/elasticsearch/index-settings/index.md) can influence search results. For example, the `index.query.default_field` setting, which determines the field that is queried when a query specifies no explicit field. Use the [get index settings API]({{es-apis}}operation/operation-indices-get-settings) to retrieve the settings for an index:

```console
GET /my-index-000001/_settings
```

You can update dynamic index settings with the [update index settings API]({{es-apis}}operation/operation-indices-put-settings). [Changing dynamic index settings for a data stream](../../manage-data/data-store/data-streams/modify-data-stream.md#change-dynamic-index-setting-for-a-data-stream) requires changing the index template used by the data stream.

For static settings, you need to create a new index with the correct settings. Next, you can reindex the data into that index. For data streams, refer to [Change a static index setting for a data stream](../../manage-data/data-store/data-streams/modify-data-stream.md#change-static-index-setting-for-a-data-stream).


## Find slow queries [troubleshooting-slow-searches]
```{applies_to}
stack:
```

:::{include} /deploy-manage/_snippets/autoops-callout-with-ech.md
:::

Start with [slow logs](/deploy-manage/monitor/logging-configuration/slow-logs.md), which pinpoint the search requests that take too long to run. Once you've identified a slow request, determine where it comes from. How you do this depends on your version.

{applies_to}`stack: preview 9.4` Use [query logging](/deploy-manage/monitor/logging-configuration/query-logs.md) to determine the query source. A single configuration captures end-to-end request duration across all query types, including Query DSL, {{esql}}, EQL, and SQL.

If you can't use query logging, enable [audit logging](/deploy-manage/monitor/stack-audit-logging/enabling-audit-logs.md) and configure [HTTP request body auditing](/deploy-manage/monitor/stack-audit-logging/auditing-http-request-bodies.md) to determine the query source. Add the following settings to the [`elasticsearch.yml`](/deploy-manage/stack-settings.md) configuration file to trace queries. The resulting logging is verbose, so turn off these settings when not troubleshooting.

```yaml
xpack.security.audit.enabled: true
xpack.security.audit.logfile.events.include: _all
xpack.security.audit.logfile.events.emit_request_body: true
```

Refer to [Advanced tuning: finding and fixing slow Elasticsearch queries](https://www.elastic.co/blog/advanced-tuning-finding-and-fixing-slow-elasticsearch-queries) for more information.

For {{esql}}-specific slow query diagnosis and prevention, refer to [Optimize {{esql}} query performance](elasticsearch://reference/query-languages/esql/esql-query-performance.md).

## Troubleshoot relevance quality [troubleshooting-relevance-quality]

If your search returns results but they're in the wrong order, irrelevant, or missing expected matches, refer to [Troubleshoot search relevance](troubleshooting-search-relevance.md).
