---
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/logs-filter-and-aggregate.html
  - https://www.elastic.co/guide/en/serverless/current/observability-filter-and-aggregate-logs.html
applies_to:
  stack: all
  serverless: all
products:
  - id: observability
  - id: cloud-serverless
---

# Filter and aggregate logs [observability-filter-and-aggregate-logs]

Filter and aggregate your log data to find specific information, gain insight, and monitor your systems more efficiently. You can filter and aggregate based on structured fields like timestamps, log levels, and IP addresses that you’ve extracted from your log data.

This guide shows you how to:

* [Filter logs](/solutions/observability/logs/filter-aggregate-logs.md#logs-filter): Narrow down your log data by applying specific criteria.
* [Aggregate logs](/solutions/observability/logs/filter-aggregate-logs.md#logs-aggregate): Analyze and summarize data to find patterns and gain insight.

## Before you get started [logs-filter-and-aggregate-prereq]

::::{note}

**For Observability serverless projects**, the **Admin** role or higher is required to create ingest pipelines and set the index template. To learn more, refer to [Assign user roles and privileges](/deploy-manage/users-roles/cloud-organization/user-roles.md#general-assign-user-roles).

::::


The examples on this page use the following ingest pipeline and index template. Set the pipeline and template before you add the example logs at the end of this section. Set them in **Developer Tools**, which you can find by searching for `Developer Tools` in the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).

If you haven't used ingest pipelines and index templates to parse your log data and extract structured fields yet, start with the [Parse and organize logs](/solutions/observability/logs/parse-route-logs.md) documentation.

Set the ingest pipeline with the following command:

```console
PUT _ingest/pipeline/logs-example-default
{
  "description": "Extracts the timestamp log level and host ip",
  "processors": [
    {
      "dissect": {
        "field": "message",
        "pattern": "%{@timestamp} %{log.level} %{host.ip} %{message}"
      }
    }
  ]
}
```

Set the index template with the following command:

```console
PUT _index_template/logs-example-default-template
{
  "index_patterns": [ "logs-example-*" ],
  "data_stream": { },
  "priority": 500,
  "template": {
    "settings": {
      "index.default_pipeline":"logs-example-default"
    }
  },
  "composed_of": [
    "logs-mappings",
    "logs-settings",
    "logs@custom",
    "ecs@dynamic_templates"
  ],
  "ignore_missing_component_templates": ["logs@custom"]
}
```

With the pipeline and template in place, add the example logs that the rest of this page filters and aggregates. The pipeline extracts the timestamp, log level, and host IP from each message:

```console
POST logs-example-default/_bulk
{ "create": {} }
{ "message": "2025-04-15T08:15:20.234Z WARN 192.168.1.101 Disk usage exceeds 90%." }
{ "create": {} }
{ "message": "2025-04-14T10:30:45.789Z ERROR 192.168.1.102 Critical system failure detected." }
{ "create": {} }
{ "message": "2025-04-15T12:45:55.123Z INFO 192.168.1.103 Application successfully started." }
{ "create": {} }
{ "message": "2025-04-14T15:20:10.789Z WARN 192.168.1.104 Network latency exceeding threshold." }
{ "create": {} }
{ "message": "2025-04-10T14:20:45.789Z ERROR 192.168.1.105 Database connection lost." }
{ "create": {} }
{ "message": "2025-04-20T09:40:32.345Z INFO 192.168.1.106 User logout initiated." }
{ "create": {} }
{ "message": "2025-04-21T15:20:55.678Z DEBUG 192.168.1.102 Database connection established." }
```

Run this request once. If you run it again, or if `logs-example-default` already holds logs, for example from [Parse and organize logs](/solutions/observability/logs/parse-route-logs.md), your results include more logs than the sample output on this page.


## Filter logs [logs-filter]

Filter your data using the fields you’ve extracted so you can focus on log data with specific log levels, timestamp ranges, or host IPs. You can filter your log data in different ways:

* [Filter logs in Discover](/solutions/observability/logs/filter-aggregate-logs.md#logs-filter-discover): Filter and visualize log data in Discover.
* [Filter logs with Query DSL](/solutions/observability/logs/filter-aggregate-logs.md#logs-filter-qdsl): Filter log data from Developer Tools using Query DSL.


### Filter logs in Discover [logs-filter-discover]

Discover is a tool that provides views of your log data based on data views and index patterns. To open **Discover**, find `Discover` in the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).

For example, to look into an incident on April 14 and 15, 2025, find the `WARN` and `ERROR` logs from those days. These steps search the example logs from [Before you get started](#logs-filter-and-aggregate-prereq), so run that setup first:

1. In **Discover**, set the time filter to an absolute range that starts at `Apr 14, 2025 @ 00:00:00.000` and ends at `Apr 15, 2025 @ 23:59:59.999`.
1. Filter for logs with a log level of `WARN` or `ERROR`:

    * In [{{esql}} mode](/explore-analyze/discover/switch-esql-mode.md#switch-discover-query-mode), run this query:

      ```esql
      FROM logs-example-default
      | WHERE log.level IN ("ERROR", "WARN")
      ```

    * In [classic mode](/explore-analyze/discover/switch-esql-mode.md#revert-to-classic-mode), select **All logs** or a `logs-*` data view in the **Data views** menu. Then enter this [{{kib}} Query Language (KQL)](/explore-analyze/query-filter/languages/kql.md) query in the search bar:

      ```text
      log.level: ("ERROR" or "WARN")
      ```

Discover lists the three logs that match your query. In {{esql}} mode, the result looks like this:

:::{image} /solutions/images/logs-esql-filter.png
:alt: Discover in ES|QL mode with the query filtering logs-example-default on WARN and ERROR log levels, and three matching logs from April 14 and 15, 2025
:screenshot:
:::

For more on using Discover, refer to the [Discover](/explore-analyze/discover.md) documentation.


### Filter logs with Query DSL [logs-filter-qdsl]

[Query DSL](/explore-analyze/query-filter/languages/querydsl.md) is a JSON-based language that sends requests and retrieves data from indices and data streams. You can filter your log data using Query DSL from **Developer Tools**.

For example, you might want to troubleshoot an issue that happened on a specific date or at a specific time. To do this, use a boolean query with a [range query](elasticsearch://reference/query-languages/query-dsl/query-dsl-range-query.md) to filter for the specific timestamp range and a [term query](elasticsearch://reference/query-languages/query-dsl/query-dsl-term-query.md) to filter for `WARN` and `ERROR` log levels.

To look into an event on April 14 and 15, 2025, in the example logs from [Before you get started](#logs-filter-and-aggregate-prereq), use the following boolean query. It filters for logs with timestamps during those days that also have a log level of `ERROR` or `WARN`.

```console
POST /logs-example-default/_search
{
  "query": {
    "bool": {
      "filter": [
        {
          "range": {
            "@timestamp": {
              "gte": "2025-04-14T00:00:00",
              "lte": "2025-04-15T23:59:59"
            }
          }
        },
        {
          "terms": {
            "log.level": ["WARN", "ERROR"]
          }
        }
      ]
    }
  }
}
```

The filtered results should show `WARN` and `ERROR` logs that occurred within the timestamp range:

```JSON
{
  ...
  "hits": {
    ...
    "hits": [
      {
        "_index": ".ds-logs-example-default-2025.04.25-000001",
        "_id": "JkwPzooBTddK4OtTQToP",
        "_score": 0,
        "_source": {
          "message": "Disk usage exceeds 90%.",
          "host": {
            "ip": "192.168.1.101"
          },
          "log": {
            "level": "WARN"
          },
          "@timestamp": "2025-04-15T08:15:20.234Z"
        }
      },
      {
        "_index": ".ds-logs-example-default-2025.04.25-000001",
        "_id": "A5YSzooBMYFrNGNwH75O",
        "_score": 0,
        "_source": {
          "message": "Critical system failure detected.",
          "host": {
            "ip": "192.168.1.102"
          },
          "log": {
            "level": "ERROR"
          },
          "@timestamp": "2025-04-14T10:30:45.789Z"
        }
      },
      {
        "_index": ".ds-logs-example-default-2025.04.25-000001",
        "_id": "B6ZTzooBMYFrNGNwI86P",
        "_score": 0,
        "_source": {
          "message": "Network latency exceeding threshold.",
          "host": {
            "ip": "192.168.1.104"
          },
          "log": {
            "level": "WARN"
          },
          "@timestamp": "2025-04-14T15:20:10.789Z"
        }
      }
    ]
  }
}
```


## Aggregate logs [logs-aggregate]

Use aggregation to analyze and summarize your log data to find patterns and gain insight. [Bucket aggregations](elasticsearch://reference/aggregations/bucket.md) organize log data into meaningful groups making it easier to identify patterns, trends, and anomalies within your logs.

For example, you might want to understand error distribution by analyzing the count of logs per log level.

To aggregate the example logs from [Before you get started](#logs-filter-and-aggregate-prereq) by the `log.level` field, run this command:

```console
POST logs-example-default/_search?size=0&filter_path=aggregations
{
"size": 0,  <1>
"aggs": {
    "log_level_distribution": {
      "terms": {
        "field": "log.level"
      }
    }
  }
}
```

1. Searches with an aggregation return both the query results and the aggregation, so you would see the logs matching the data and the aggregation. Setting `size` to `0` limits the results to aggregations.


The results should show the number of logs in each log level:

```JSON
{
  "aggregations": {
    "log_level_distribution": {
      "doc_count_error_upper_bound": 0,
      "sum_other_doc_count": 0,
      "buckets": [
        {
          "key": "ERROR",
          "doc_count": 2
        },
        {
          "key": "INFO",
          "doc_count": 2
        },
        {
          "key": "WARN",
          "doc_count": 2
        },
        {
          "key": "DEBUG",
          "doc_count": 1
        }
      ]
    }
  }
}
```

You can also combine aggregations and queries. For example, you might want to limit the scope of the previous aggregation by adding a range query:

```console
GET /logs-example-default/_search
{
  "size": 0,
  "query": {
    "range": {
      "@timestamp": {
        "gte": "2025-04-14T00:00:00",
        "lte": "2025-04-15T23:59:59"
      }
    }
  },
  "aggs": {
    "my-agg-name": {
      "terms": {
        "field": "log.level"
      }
    }
  }
}
```

The results should show an aggregate of logs that occurred within your timestamp range:

```JSON
{
  ...
  "hits": {
    ...
    "hits": []
  },
  "aggregations": {
    "my-agg-name": {
      "doc_count_error_upper_bound": 0,
      "sum_other_doc_count": 0,
      "buckets": [
        {
          "key": "WARN",
          "doc_count": 2
        },
        {
          "key": "ERROR",
          "doc_count": 1
        },
        {
          "key": "INFO",
          "doc_count": 1
        }
      ]
    }
  }
}
```

For more on aggregation types and available aggregations, refer to the [Aggregations](/explore-analyze/query-filter/aggregations.md) documentation.