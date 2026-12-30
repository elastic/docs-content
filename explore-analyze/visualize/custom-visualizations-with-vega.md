---
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/vega.html
applies_to:
  stack: ga
  serverless: ga
products:
  - id: kibana
---

# Custom visualizations with Vega [vega]

**Vega** and **Vega-Lite** are grammars for creating custom visualizations. You write a JSON (or HJSON) specification that defines the data, transforms, and visual marks. **Vega-Lite** is a good starting point if you are new to both grammars, but they are not compatible.

Add a **Vega** panel on a dashboard to use these grammars with {{kib}} filters, the time range, and other [{{kib}} extensions](#reference-for-kibana-extensions). You can set the panel's data source to:

* {{es}}, using:
   * {applies_to}`stack: ga 9.4` {applies_to}`serverless: ga` An [{{esql}}](../query-filter/languages/esql-kibana.md) query (recommended). One query string replaces nested Query DSL aggregations and format paths. See [Writing {{esql}} queries in Vega](#vega-esql-queries).
   * An {{es}} [Query DSL](#vega-queries) search. Use this approach when {{esql}} is unavailable, or when you already have a Query DSL request you want to reuse.
* [Elastic Map Service](#vega-esmfiles) vector shapes
* A file at an external URL, using Vega's native [`url` data source](https://vega.github.io/vega/docs/data/#url)
* Static values written directly into the spec, using Vega's native [inline data](https://vega.github.io/vega/docs/data/#inline-data)

:::{tip}
:applies_to: {"serverless": "ga", "stack": "ga 9.5+"}
You can also ask [{{agent-builder}}](/explore-analyze/ai-features/agent-builder/agent-builder-dashboards-and-visualizations.md) to generate Vega-Lite visualizations from natural language. The agent adds them to dashboards, or shows a single visualization [inline in the conversation](/explore-analyze/ai-features/agent-builder/agent-builder-dashboards-and-visualizations.md#how-single-visualizations-appear-in-chat).
:::

:::{image} /explore-analyze/images/kibana-vega.png
:alt: Vega UI
:screenshot:
:::


## When to use Vega [_when_to_use_vega]

For most charts, start with [Visualizations](lens.md), using either point-and-click or an [{{esql}} query](esorql.md). Use [Maps](maps.md) for geographic data.

Choose **Vega** when you need full control of the specification, for example:

* Chart types that other editors do not support, such as scatter charts, sankey charts, or a custom visual theme
* Aggregations that use `nested` or `parent/child` mapping
* Aggregations without a {{data-source}}
* Queries that use custom time filters
* Complex calculations
* Data extracted from `_source` instead of aggregations
* Multiple data sources in one panel

**Vega** and **Vega-Lite** do not support tables, and can’t run queries conditionally.


## Tutorials [_tutorials_create_custom_panels]

<!-- MAINTENANCE: the Vega API payload examples in the tutorials were verified
against a live Kibana. To re-verify after a schema change, run:
  KIBANA_URL=… API_KEY=… python3 .github/scripts/verify-lens-api-examples.py --file custom-visualizations-with-vega.md
Install jsonschema first to also validate each spec against its Vega or Vega-Lite schema.
See .github/scripts/verify-lens-api-examples.py for full usage. -->

These tutorials walk you through building **Vega** and **Vega-Lite** panels on a dashboard: define a data source, shape the chart, and optionally update {{kib}} filters from the visualization.

As you edit the specs, work in small steps and save often. Small changes can cause unexpected results. Specs can use [HJSON](https://hjson.github.io/), which allows optional quotes and commas, comments, and multiline strings.

### Create a line chart from an {{esql}} query [vega-tutorial-create-a-line-chart-from-esql]
```{applies_to}
stack: ga 9.4
serverless: ga
```

Learn how to query your data with {{esql}} from **Vega-Lite** and display the results in a line chart.

#### Before you begin [_vega_esql_tutorial_before_you_begin]

1. [Install the sample web logs data set](/manage-data/ingest/sample-data.md).
2. Go to **Dashboards**.
3. On the **Dashboards** page, select **Create dashboard**.

#### Create the visualization [_vega_esql_tutorial_create_the_visualization]

1. Select **Add** in the application menu.
2. Select **Vega** or **Custom visualization**: you might see either name depending on your {{kib}} version.

    A pre-populated line chart displays the total number of documents.

3. Set the [time filter](../query-filter/filtering.md) to a range that includes the sample data. Sample data timestamps are relative to when you installed the data set, so **Last 7 days** works if you just installed it.
4. Replace the entire **Vega-Lite** spec with the following, then select **Run preview** or **Update** (depending on your {{kib}} version):

```json
{
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "title": "Event counts over time",
  "data": {
    "url": {
      "%type%": "esql", <1>
      "%context%": true, <2>
      "%timefield%": "@timestamp", <3>
      "query": "FROM kibana_sample_data_logs | WHERE @timestamp >= ?_tstart AND @timestamp <= ?_tend | STATS doc_count=COUNT() BY key=DATE_TRUNC(2 hour, @timestamp) | SORT key" <4>
    }
  },
  "mark": "line",
  "encoding": {
    "x": {
      "field": "key",
      "type": "temporal",
      "axis": {"title": null}
    },
    "y": {
      "field": "doc_count",
      "type": "quantitative",
      "axis": {"title": "Document count"}
    }
  }
}
```

1. Tells {{kib}} to run the query as {{esql}}.
2. Applies the dashboard filters to the query.
3. Sets `@timestamp` as the time field for the dashboard time range.
4. The {{esql}} query. {{kib}} converts the columnar response into the row-based format that **Vega** expects.

The chart shows event counts over time from `kibana_sample_data_logs`. For the full list of {{esql}} `url` parameters, see [Writing {{esql}} queries in Vega](#vega-esql-queries).

To keep the chart, select **Apply and close** or **Save and return** (depending on your {{kib}} version), then save the dashboard. To discard the changes you made since you opened the editor, select **Cancel** instead.

:::::::{dropdown} Create this chart using the API
:applies_to: { serverless: ga, stack: "ga 9.7+" }

This example saves the line chart from this tutorial to the library as a **Vega** visualization. If you built the chart on a dashboard, you can instead select **Save to library** in its [panel menu](visualize-library.md#save-to-visualize-library).

:::{include} ../_snippets/api-payload-version-note.md
:::

:::::{tab-set}

::::{tab-item} Console
:sync: api-console
```console
POST kbn://api/vega
{
  "title": "Event counts over time",
  "spec": {
    "format": "json", <1>
    "value": { <2>
      "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
      "title": "Event counts over time",
      "data": {
        "url": {
          "%type%": "esql",
          "%context%": true,
          "%timefield%": "@timestamp",
          "query": "FROM kibana_sample_data_logs | WHERE @timestamp >= ?_tstart AND @timestamp <= ?_tend | STATS doc_count=COUNT() BY key=DATE_TRUNC(2 hour, @timestamp) | SORT key"
        }
      },
      "mark": "line",
      "encoding": {
        "x": {
          "field": "key",
          "type": "temporal",
          "axis": {"title": null}
        },
        "y": {
          "field": "doc_count",
          "type": "quantitative",
          "axis": {"title": "Document count"}
        }
      }
    }
  }
}
```

1. The `json` format takes the spec as a JSON object. To send HJSON instead, set `format` to `hjson` and pass the spec as a JSON string, with line breaks written as `\n`.
2. The Vega-Lite spec from step 4.

::::

::::{tab-item} curl
:sync: api-curl
```bash
curl -X POST "${KIBANA_URL}/api/vega" \
  -H "Authorization: ApiKey ${API_KEY}" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
  "title": "Event counts over time",
  "spec": {
    "format": "json", <1>
    "value": { <2>
      "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
      "title": "Event counts over time",
      "data": {
        "url": {
          "%type%": "esql",
          "%context%": true,
          "%timefield%": "@timestamp",
          "query": "FROM kibana_sample_data_logs | WHERE @timestamp >= ?_tstart AND @timestamp <= ?_tend | STATS doc_count=COUNT() BY key=DATE_TRUNC(2 hour, @timestamp) | SORT key"
        }
      },
      "mark": "line",
      "encoding": {
        "x": {
          "field": "key",
          "type": "temporal",
          "axis": {"title": null}
        },
        "y": {
          "field": "doc_count",
          "type": "quantitative",
          "axis": {"title": "Document count"}
        }
      }
    }
  }
}'
```

1. The `json` format takes the spec as a JSON object. To send HJSON instead, set `format` to `hjson` and pass the spec as a JSON string, with line breaks written as `\n`.
2. The Vega-Lite spec from step 4.

::::

:::::

To show the visualization on a dashboard, [add it from the library](visualize-library.md#add-a-library-panel). In a [Dashboards API](../dashboards/create-dashboards-programmatically.md) request, use a `vega` panel with `config.ref_id` set to the `id` that the Vega API returns.

For more information, refer to the [Vega API](https://www.elastic.co/docs/api/doc/serverless/group/endpoint-vega).
:::::::

To continue with interactive filtering and Query DSL examples, see [Create a stacked area chart from an {{es}} search query](#vega-tutorial-create-a-stacked-area-chart) and [Update {{kib}} filters from Vega](#vega-tutorial-update-kibana-filters-from-vega).


### Create a stacked area chart from an {{es}} search query [vega-tutorial-create-a-stacked-area-chart]

Learn how to query {{es}} with Query DSL from **Vega-Lite**, displaying the results in a stacked area chart.

{applies_to}`stack: ga 9.4` {applies_to}`serverless: ga` If you completed the {{esql}} tutorial, create a new dashboard (or clear the editor) before you continue.

#### Before you begin [_open_and_set_up_vega_lite]

1. [Install the eCommerce sample data set](../index.md#gs-get-data-into-kibana).
2. Go to **Dashboards**.
3. On the **Dashboards** page, select **Create dashboard**.
4. Select **Add** (or **Add panel** in earlier versions) in the application menu, then select **Vega** or **Custom visualization**: you might see either name depending on your {{kib}} version.

    A pre-populated line chart displays the total number of documents.

5. Set the [time filter](../query-filter/filtering.md) to a range that includes the sample data. Sample data timestamps are relative to when you installed the data set, so **Last 7 days** works if you just installed it.

#### Add the index and time field [_vega_stacked_area_add_index_and_time_field]

1. In the **Vega-Lite** spec, replace `index: _all` with the following, then select **Run preview** or **Update** (depending on your {{kib}} version):

```yaml
index: kibana_sample_data_ecommerce
```

A flat line appears with zero results.

To add the data fields from the **kibana_sample_data_ecommerce** {{data-source}}, replace the following, then select **Run preview** or **Update** (depending on your {{kib}} version):

* `%timefield%: @timestamp` with `%timefield%: order_date`
* `field: @timestamp` with `field: order_date`


#### Add the aggregations [_add_the_aggregations]

To create the stacked area chart, add the aggregations.

To check your work, open and use the [**Console**](../query-filter/tools/console.md) on a separate browser tab.

1. Open {{kib}} on a new tab.
2. Go to the **Developer tools** page using the navigation menu or the [global search field](../../explore-analyze/find-and-organize/find-apps-and-objects.md).
3. On the **Console** editor, enter the aggregation, then click **Click to send request**:

```js
POST kibana_sample_data_ecommerce/_search
{
  "query": {
    "range": {
      "order_date": {
        "gte": "now-7d"
      }
    }
  },
  "aggs": {
    "time_buckets": {
      "date_histogram": {
        "field": "order_date",
        "fixed_interval": "1d",
        "extended_bounds": {
          "min": "now-7d"
        },
        "min_doc_count": 0
      }
    }
  },
  "size": 0
}
```

Add the [terms aggregation](elasticsearch://reference/aggregations/search-aggregations-bucket-terms-aggregation.md), then click **Click to send request**:

```js
POST kibana_sample_data_ecommerce/_search
{
  "query": {
    "range": {
      "order_date": {
        "gte": "now-7d"
      }
    }
  },
  "aggs": {
    "categories": {
      "terms": { "field": "category.keyword" },
      "aggs": {
        "time_buckets": {
          "date_histogram": {
            "field": "order_date",
            "fixed_interval": "1d",
            "extended_bounds": {
              "min": "now-7d"
            },
            "min_doc_count": 0
          }
        }
      }
    }
  },
  "size": 0
}
```

The response format is different from the first aggregation query:

```json
{
  "aggregations" : {
    "categories" : {
      "doc_count_error_upper_bound" : 0,
      "sum_other_doc_count" : 0,
      "buckets" : [{
        "key" : "Men's Clothing",
        "doc_count" : 1661,
        "time_buckets" : {
          "buckets" : [{
            "key_as_string" : "2020-06-30T00:00:00.000Z",
            "key" : 1593475200000,
            "doc_count" : 19
          }, {
            "key_as_string" : "2020-07-01T00:00:00.000Z",
            "key" : 1593561600000,
            "doc_count" : 71
          }]
        }
      }]
    }
  }
}
```

In the **Vega-Lite** spec, enter the aggregations, then select **Run preview** or **Update** (depending on your {{kib}} version):

```yaml
  data: {
    url: {
      %context%: true
      %timefield%: order_date
      index: kibana_sample_data_ecommerce
      body: {
        aggs: {
          categories: {
            terms: { field: "category.keyword" }
            aggs: {
              time_buckets: {
                date_histogram: {
                  field: order_date
                  interval: {%autointerval%: true}
                  extended_bounds: {
                    min: {%timefilter%: "min"}
                    max: {%timefilter%: "max"}
                  }
                  min_doc_count: 0
                }
              }
            }
          }
        }
        size: 0
      }
    }
    format: {property: "aggregations.categories.buckets" }
  }
```

For information about the queries, refer to [reference for writing {{es}} queries in Vega](#vega-queries).


#### Debug the warning [_debug_the_warning]

To generate the data, **Vega-Lite** uses the `source_0` and `data_0`. `source_0` contains the results from the {{es}} query, and `data_0` contains the visually encoded results that are shown on the chart. To debug the warning, compare `source_0` and `data_0`.

1. Open the **Inspector**, depending on where you edit the spec:
   - In the flyout on a dashboard, select **Apply and close**, then open the panel menu and select **Inspect**.
   - In the full-page **Vega** editor, select **Inspect** in the application menu.
2. From the **View** dropdown, select **Vega debug**.
3. From the dropdown, select **source_0**.

   :::{image} /explore-analyze/images/kibana-vega_lite_tutorial_4.png
   :alt: Table for data_0 with columns key
   :width: 75%
   :screenshot:
   :::

4. To compare to the visually encoded data, select **data_0** from the dropdown.

   :::{image} /explore-analyze/images/kibana-vega_lite_tutorial_5.png
   :alt: Table for data_0 where the key is NaN instead of a string
   :width: 75%
   :screenshot:
   :::

   **key** is unable to convert because the property is category (`Men's Clothing`, `Women's Clothing`, etc.) instead of a timestamp.

To return to the spec, depending on where you edit it:

- In the flyout on a dashboard, open the panel menu and select **Edit Vega** or **Edit Vega configuration** (depending on your {{kib}} version).
- In the full-page **Vega** editor, close the **Inspector**.



#### Add and debug the encoding block [_add_and_debug_the_encoding_block]

In the **Vega-Lite** spec, add the `encoding` block, then select **Run preview** or **Update** (depending on your {{kib}} version):

```yaml
  encoding: {
    x: {
      field: time_buckets.buckets.key
      type: temporal
      axis: { title: null }
    }
    y: {
      field: time_buckets.buckets.doc_count
      type: quantitative
      axis: { title: "Document count" }
    }
  }
```

1. Open the **Inspector**, depending on where you edit the spec:
   - In the flyout on a dashboard, select **Apply and close**, then open the panel menu and select **Inspect**.
   - In the full-page **Vega** editor, select **Inspect** in the application menu.
2. From the **View** dropdown, select **Vega debug**.
3. From the dropdown, select **data_0**.

   :::{image} /explore-analyze/images/kibana-vega_lite_tutorial_6.png
   :alt: Table for data_0 showing that the column time_buckets.buckets.key is undefined
   :width: 75%
   :screenshot:
   :::


**Vega-Lite** is unable to extract the `time_buckets.buckets` inner array.

To return to the spec, depending on where you edit it:

- In the flyout on a dashboard, open the panel menu and select **Edit Vega** or **Edit Vega configuration** (depending on your {{kib}} version).
- In the full-page **Vega** editor, close the **Inspector**.


#### Extract the `time_buckets.buckets` inner array [_extract_the_time_buckets_buckets_inner_array]

In {{kib}} 7.9 and later, use the **Vega-Lite** [flatten transformation](https://vega.github.io/vega-lite/docs/flatten.html) to extract the `time_buckets.buckets` inner array.

If you are using {{kib}} 7.8 and earlier, the flatten transformation is available only in **Vega**.

In the **Vega-Lite** spec, add a `transform` block, then select **Run preview** or **Update** (depending on your {{kib}} version):

```yaml
  transform: [{
    flatten: ["time_buckets.buckets"]
  }]
```

1. Open the **Inspector**, depending on where you edit the spec:
   - In the flyout on a dashboard, select **Apply and close**, then open the panel menu and select **Inspect**.
   - In the full-page **Vega** editor, select **Inspect** in the application menu.
2. From the **View** dropdown, select **Vega debug**.
3. From the dropdown, select **data_0**.

    Vega-Lite displays **undefined** values because there are duplicate names.

4. Return to the spec, depending on where you edit it:
   - In the flyout on a dashboard, open the panel menu and select **Edit Vega** or **Edit Vega configuration** (depending on your {{kib}} version).
   - In the full-page **Vega** editor, close the **Inspector**.
5. To resolve the duplicate names, add the `transform` and `encoding` blocks, then select **Run preview** or **Update** (depending on your {{kib}} version):

```yaml
  transform: [{
    flatten: ["time_buckets.buckets"],
    as: ["buckets"]
  }]

  mark: area

  encoding: {
    x: {
      field: buckets.key
      type: temporal
      axis: { title: null }
    }
    y: {
      field: buckets.doc_count
      type: quantitative
      axis: { title: "Document count" }
    }
    color: {
      field: key
      type: nominal
    }
  }
```


#### Add hover states and tooltips [_add_hover_states_and_tooltips]

With the **Vega-Lite** spec, you can add hover states and tooltips to the stacked area chart with the `selection` block.

In the **Vega-Lite** spec, add the `encoding` block, then select **Run preview** or **Update** (depending on your {{kib}} version):

```yaml
  encoding: {
    tooltip: [{
      field: buckets.key
      type: temporal
      title: "Date"
    }, {
      field: key
      type: nominal
      title: "Category"
    }, {
      field: buckets.doc_count
      type: quantitative
      title: "Count"
    }]
  }
```

When you hover over the area series on the stacked area chart, a multi-line tooltip appears, but is unable to indicate the nearest point. To indicate the nearest point, add a second layer.

Add composite marks, then select **Run preview** or **Update** (depending on your {{kib}} version):

```yaml
  layer: [{
    mark: area
  }, {
    mark: point
  }]
```

The points are unable to stack and align with the stacked area chart.

Change the y `encoding`:

```yaml
    y: {
      field: buckets.doc_count
      type: quantitative
      axis: { title: "Document count" }
      stack: true
    }
```

Add a `selection` block inside `mark: point`:

```yaml
  layer: [{
    mark: area
  }, {
    mark: point

    selection: {
      pointhover: {
        type: single
        on: mouseover
        clear: mouseout
        empty: none
        fields: ["buckets.key", "key"]
        nearest: true
      }
    }

    encoding: {
      size: {
        condition: {
          selection: pointhover
          value: 100
        }
        value: 5
      }
      fill: {
        condition: {
          selection: pointhover
          value: white
        }
      }
    }
  }]
```

Move your cursor around the stacked area chart. The points are able to indicate the nearest point.

The selection is controlled by a signal. To view the signal, open the **Inspector**, depending on where you edit the spec:

- In the flyout on a dashboard, select **Apply and close**, then open the panel menu and select **Inspect**.
- In the full-page **Vega** editor, select **Inspect** in the application menu.

::::{dropdown} Expand final Vega-Lite spec
```yaml
{
  $schema: https://vega.github.io/schema/vega-lite/v4.json
  title: Event counts from ecommerce
  data: {
    url: {
      %context%: true
      %timefield%: order_date
      index: kibana_sample_data_ecommerce
      body: {
        aggs: {
          categories: {
            terms: { field: "category.keyword" }
            aggs: {
              time_buckets: {
                date_histogram: {
                  field: order_date
                  interval: {%autointerval%: true}
                  extended_bounds: {
                    min: {%timefilter%: "min"}
                    max: {%timefilter%: "max"}
                  }
                  min_doc_count: 0
                }
              }
            }
          }
        }
        size: 0
      }
    }
    format: {property: "aggregations.categories.buckets" }
  }

  transform: [{
    flatten: ["time_buckets.buckets"]
    as: ["buckets"]
  }]

  encoding: {
    x: {
      field: buckets.key
      type: temporal
      axis: { title: null }
    }
    y: {
      field: buckets.doc_count
      type: quantitative
      axis: { title: "Document count" }
      stack: true
    }
    color: {
      field: key
      type: nominal
      title: "Category"
    }
    tooltip: [{
      field: buckets.key
      type: temporal
      title: "Date"
    }, {
      field: key
      type: nominal
      title: "Category"
    }, {
      field: buckets.doc_count
      type: quantitative
      title: "Count"
    }]
  }

  layer: [{
    mark: area
  }, {
    mark: point

    selection: {
      pointhover: {
        type: single
        on: mouseover
        clear: mouseout
        empty: none
        fields: ["buckets.key", "key"]
        nearest: true
      }
    }

    encoding: {
      size: {
        condition: {
          selection: pointhover
          value: 100
        }
        value: 5
      }
      fill: {
        condition: {
          selection: pointhover
          value: white
        }
      }
    }
  }]
}
```

::::

To keep the chart, select **Apply and close** or **Save and return** (depending on your {{kib}} version), then save the dashboard. To discard the changes you made since you opened the editor, select **Cancel** instead.

:::::::{dropdown} Create this chart using the API
:applies_to: { serverless: ga, stack: "ga 9.7+" }

This example saves the stacked area chart from this tutorial to the library as a **Vega** visualization. If you built the chart on a dashboard, you can instead select **Save to library** in its [panel menu](visualize-library.md#save-to-visualize-library).

:::{include} ../_snippets/api-payload-version-note.md
:::

:::::{tab-set}

::::{tab-item} Console
:sync: api-console
```console
POST kbn://api/vega
{
  "title": "Event counts from ecommerce",
  "spec": {
    "format": "json", <1>
    "value": { <2>
      "$schema": "https://vega.github.io/schema/vega-lite/v4.json",
      "title": "Event counts from ecommerce",
      "data": {
        "url": {
          "%context%": true,
          "%timefield%": "order_date",
          "index": "kibana_sample_data_ecommerce",
          "body": {
            "aggs": {
              "categories": {
                "terms": {"field": "category.keyword"},
                "aggs": {
                  "time_buckets": {
                    "date_histogram": {
                      "field": "order_date",
                      "interval": {"%autointerval%": true},
                      "extended_bounds": {
                        "min": {"%timefilter%": "min"},
                        "max": {"%timefilter%": "max"}
                      },
                      "min_doc_count": 0
                    }
                  }
                }
              }
            },
            "size": 0
          }
        },
        "format": {"property": "aggregations.categories.buckets"}
      },
      "transform": [
        {"flatten": ["time_buckets.buckets"], "as": ["buckets"]}
      ],
      "encoding": {
        "x": {
          "field": "buckets.key",
          "type": "temporal",
          "axis": {"title": null}
        },
        "y": {
          "field": "buckets.doc_count",
          "type": "quantitative",
          "axis": {"title": "Document count"},
          "stack": true
        },
        "color": {"field": "key", "type": "nominal", "title": "Category"},
        "tooltip": [
          {"field": "buckets.key", "type": "temporal", "title": "Date"},
          {"field": "key", "type": "nominal", "title": "Category"},
          {
            "field": "buckets.doc_count",
            "type": "quantitative",
            "title": "Count"
          }
        ]
      },
      "layer": [
        {"mark": "area"},
        {
          "mark": "point",
          "selection": {
            "pointhover": {
              "type": "single",
              "on": "mouseover",
              "clear": "mouseout",
              "empty": "none",
              "fields": ["buckets.key", "key"],
              "nearest": true
            }
          },
          "encoding": {
            "size": {
              "condition": {"selection": "pointhover", "value": 100},
              "value": 5
            },
            "fill": {
              "condition": {"selection": "pointhover", "value": "white"}
            }
          }
        }
      ]
    }
  }
}
```

1. The `json` format takes the spec as a JSON object. To send HJSON instead, set `format` to `hjson` and pass the spec as a JSON string, with line breaks written as `\n`.
2. The final Vega-Lite spec from this tutorial, converted to JSON.

::::

::::{tab-item} curl
:sync: api-curl
```bash
curl -X POST "${KIBANA_URL}/api/vega" \
  -H "Authorization: ApiKey ${API_KEY}" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
  "title": "Event counts from ecommerce",
  "spec": {
    "format": "json", <1>
    "value": { <2>
      "$schema": "https://vega.github.io/schema/vega-lite/v4.json",
      "title": "Event counts from ecommerce",
      "data": {
        "url": {
          "%context%": true,
          "%timefield%": "order_date",
          "index": "kibana_sample_data_ecommerce",
          "body": {
            "aggs": {
              "categories": {
                "terms": {"field": "category.keyword"},
                "aggs": {
                  "time_buckets": {
                    "date_histogram": {
                      "field": "order_date",
                      "interval": {"%autointerval%": true},
                      "extended_bounds": {
                        "min": {"%timefilter%": "min"},
                        "max": {"%timefilter%": "max"}
                      },
                      "min_doc_count": 0
                    }
                  }
                }
              }
            },
            "size": 0
          }
        },
        "format": {"property": "aggregations.categories.buckets"}
      },
      "transform": [
        {"flatten": ["time_buckets.buckets"], "as": ["buckets"]}
      ],
      "encoding": {
        "x": {
          "field": "buckets.key",
          "type": "temporal",
          "axis": {"title": null}
        },
        "y": {
          "field": "buckets.doc_count",
          "type": "quantitative",
          "axis": {"title": "Document count"},
          "stack": true
        },
        "color": {"field": "key", "type": "nominal", "title": "Category"},
        "tooltip": [
          {"field": "buckets.key", "type": "temporal", "title": "Date"},
          {"field": "key", "type": "nominal", "title": "Category"},
          {
            "field": "buckets.doc_count",
            "type": "quantitative",
            "title": "Count"
          }
        ]
      },
      "layer": [
        {"mark": "area"},
        {
          "mark": "point",
          "selection": {
            "pointhover": {
              "type": "single",
              "on": "mouseover",
              "clear": "mouseout",
              "empty": "none",
              "fields": ["buckets.key", "key"],
              "nearest": true
            }
          },
          "encoding": {
            "size": {
              "condition": {"selection": "pointhover", "value": 100},
              "value": 5
            },
            "fill": {
              "condition": {"selection": "pointhover", "value": "white"}
            }
          }
        }
      ]
    }
  }
}'
```

1. The `json` format takes the spec as a JSON object. To send HJSON instead, set `format` to `hjson` and pass the spec as a JSON string, with line breaks written as `\n`.
2. The final Vega-Lite spec from this tutorial, converted to JSON.

::::

:::::

To show the visualization on a dashboard, [add it from the library](visualize-library.md#add-a-library-panel). In a [Dashboards API](../dashboards/create-dashboards-programmatically.md) request, use a `vega` panel with `config.ref_id` set to the `id` that the Vega API returns.

For more information, refer to the [Vega API](https://www.elastic.co/docs/api/doc/serverless/group/endpoint-vega).
:::::::

### Update {{kib}} filters from Vega [vega-tutorial-update-kibana-filters-from-vega]

To build an area chart using an {{es}} search query, edit the **Vega** spec, then add click and drag handlers to update the {{kib}} filters.

In the **Vega** spec, enter the following, then select **Run preview** or **Update** (depending on your {{kib}} version):

```yaml
{
  $schema: "https://vega.github.io/schema/vega/v5.json"
  data: [{
    name: source_0
  }]

  scales: [{
    name: x
    type: time
    range: width
  }, {
    name: y
    type: linear
    range: height
  }]

  axes: [{
    orient: bottom
    scale: x
  }, {
    orient: left
    scale: y
  }]

  marks: [
    {
      type: area
      from: {
        data: source_0
      }
      encode: {
        update: {
        }
      }
    }
  ]
}
```

Add the {{es}} search query with the `data` block, then select **Run preview** or **Update** (depending on your {{kib}} version):

```yaml
  data: [
    {
      name: source_0
      url: {
        %context%: true
        %timefield%: order_date
        index: kibana_sample_data_ecommerce
        body: {
          aggs: {
            time_buckets: {
              date_histogram: {
                field: order_date
                fixed_interval: "3h"
                extended_bounds: {
                  min: {%timefilter%: "min"}
                  max: {%timefilter%: "max"}
                }
                min_doc_count: 0
              }
            }
          }
          size: 0
        }
      }
      format: { property: "aggregations.time_buckets.buckets" }
    }
  ]
```


#### Change the x- and y-axes [_change_the_x_and_y_axes]

Display labels for the x- and y-axes.

In the **Vega** spec, add the `scales` block, then select **Run preview** or **Update** (depending on your {{kib}} version):

```yaml
  scales: [{
    name: x
    type: time
    range: width
    domain: {
      data: source_0
      field: key
    }
  }, {
    name: y
    type: linear
    range: height
    domain: {
      data: source_0
      field: doc_count
    }
  }]
```

Add the `key` and `doc_count` fields as the X- and Y-axis values, then select **Run preview** or **Update** (depending on your {{kib}} version):

```yaml
  marks: [
    {
      type: area
      from: {
        data: source_0
      }
      encode: {
        update: {
          x: {
            scale: x
            field: key
          }
          y: {
            scale: y
            value: 0
          }
          y2: {
            scale: y
            field: doc_count
          }
        }
      }
    }
  ]
```

:::{image} /explore-analyze/images/kibana-vega_tutorial_3.png
:alt: vega tutorial 3
:width: 75%
:screenshot:
:::


#### Add a block to the `marks` section [_add_a_block_to_the_marks_section]

Show the clickable points on the area chart to filter for a specific date.

In the **Vega** spec, add to the `marks` block, then select **Run preview** or **Update** (depending on your {{kib}} version):

```yaml
  {
    name: point
    type: symbol
    style: ["point"]
    from: {
      data: source_0
    }
    encode: {
      update: {
        x: {
          scale: x
          field: key
        }
        y: {
          scale: y
          field: doc_count
        }
        size: {
          value: 100
        }
        fill: {
          value: black
        }
      }
    }
  }
```


#### Create a signal [_create_a_signal]

To make the points clickable, create a **Vega** signal. You can access the clicked `datum` in the expression used to update.

In the **Vega** spec, add a `signals` block to specify that the cursor clicks add a time filter with the three hour interval, then select **Run preview** or **Update** (depending on your {{kib}} version):

```yaml
  signals: [
    {
      name: point_click
      on: [{
        events: {
          source: scope
          type: click
          markname: point
        }
        update: '''kibanaSetTimeFilter(datum.key, datum.key + 3 * 60 * 60 * 1000)'''
      }]
    }
  ]
```

The event uses the `kibanaSetTimeFilter` custom function to generate a filter that applies to the entire dashboard on a click.

To make the area chart interactive, locate the `marks` block, then update the `point` and add `cursor: { value: "pointer" }` to `encoding`:

```yaml
  {
    name: point
    type: symbol
    style: ["point"]
    from: {
      data: source_0
    }
    encode: {
      update: {
        ...
        cursor: { value: "pointer" }
      }
    }
  }
```


#### Add a drag interaction [_add_a_drag_interaction]

To allow users to filter based on a time range, add a drag interaction, which requires additional signals and a rectangle overlay.

:::{image} /explore-analyze/images/kibana-vega_tutorial_4.png
:alt: vega tutorial 4
:width: 75%
:screenshot:
:::

In the **Vega** spec, add a `signal` to track the X position of the cursor:

```yaml
    {
      name: currentX
      value: -1
      on: [{
        events: {
          type: mousemove
          source: view
        },
        update: "clamp(x(), 0, width)"
      }, {
        events: {
          type: mouseout
          source: view
        }
        update: "-1"
      }]
    }
```

To indicate the current cursor position, add a `mark` block:

```yaml
    {
      type: rule
      interactive: false
      encode: {
        update: {
          y: {value: 0}
          y2: {signal: "height"}
          stroke: {value: "gray"}
          strokeDash: {
            value: [2, 1]
          }
          x: {signal: "max(currentX,0)"}
          defined: {signal: "currentX > 0"}
        }
      }
    }
```

To track the selected time range, add a signal that updates until the user releases their cursor or presses Return:

```yaml
    {
      name: selected
      value: [0, 0]
      on: [{
        events: {
          type: mousedown
          source: view
        }
        update: "[clamp(x(), 0, width), clamp(x(), 0, width)]"
      }, {
        events: {
          type: mousemove
          source: window
          consume: true
          between: [{
            type: mousedown
            source: view
          }, {
            merge: [{
              type: mouseup
              source: window
            }, {
              type: keydown
              source: window
              filter: "event.key === 'Escape'"
            }]
          }]
        }
        update: "[selected[0], clamp(x(), 0, width)]"
      }, {
        events: {
          type: keydown
          source: window
          filter: "event.key === 'Escape'"
        }
        update: "[0, 0]"
      }]
    }
```

There is a signal that tracks the time range from the user.

To indicate the range visually, add a mark that only appears conditionally:

```yaml
    {
      type: rect
      name: selectedRect
      encode: {
        update: {
          height: {signal: "height"}
          fill: {value: "#333"}
          fillOpacity: {value: 0.2}
          x: {signal: "selected[0]"}
          x2: {signal: "selected[1]"}
          defined: {signal: "selected[0] !== selected[1]"}
        }
      }
    }
```

Add a signal that updates the {{kib}} time filter when the cursor is released while dragging:

```yaml
    {
      name: applyTimeFilter
      value: null
      on: [{
        events: {
          type: mouseup
          source: view
        }
        update: '''selected[0] !== selected[1] ? kibanaSetTimeFilter(
               invert('x',selected[0]),
               invert('x',selected[1])) : null'''
      }]
    }
```

::::{dropdown} Expand final Vega spec
```yaml
{
  $schema: "https://vega.github.io/schema/vega/v5.json"
  data: [
    {
      name: source_0
      url: {
        %context%: true
        %timefield%: order_date
        index: kibana_sample_data_ecommerce
        body: {
          aggs: {
            time_buckets: {
              date_histogram: {
                field: order_date
                fixed_interval: "3h"
                extended_bounds: {
                  min: {%timefilter%: "min"}
                  max: {%timefilter%: "max"}
                }
                min_doc_count: 0
              }
            }
          }
          size: 0
        }
      }
      format: { property: "aggregations.time_buckets.buckets" }
    }
  ]

  scales: [{
    name: x
    type: time
    range: width
    domain: {
      data: source_0
      field: key
    }
  }, {
    name: y
    type: linear
    range: height
    domain: {
      data: source_0
      field: doc_count
    }
  }]

  axes: [{
    orient: bottom
    scale: x
  }, {
    orient: left
    scale: y
  }]

  marks: [
    {
      type: area
      from: {
        data: source_0
      }
      encode: {
        update: {
          x: {
            scale: x
            field: key
          }
          y: {
            scale: y
            value: 0
          }
          y2: {
            scale: y
            field: doc_count
          }
        }
      }
    },
    {
      name: point
      type: symbol
      style: ["point"]
      from: {
        data: source_0
      }
      encode: {
        update: {
          x: {
            scale: x
            field: key
          }
          y: {
            scale: y
            field: doc_count
          }
          size: {
            value: 100
          }
          fill: {
            value: black
          }
          cursor: { value: "pointer" }
        }
      }
    },
    {
      type: rule
      interactive: false
      encode: {
        update: {
          y: {value: 0}
          y2: {signal: "height"}
          stroke: {value: "gray"}
          strokeDash: {
            value: [2, 1]
          }
          x: {signal: "max(currentX,0)"}
          defined: {signal: "currentX > 0"}
        }
      }
    },
    {
      type: rect
      name: selectedRect
      encode: {
        update: {
          height: {signal: "height"}
          fill: {value: "#333"}
          fillOpacity: {value: 0.2}
          x: {signal: "selected[0]"}
          x2: {signal: "selected[1]"}
          defined: {signal: "selected[0] !== selected[1]"}
        }
      }
    }
  ]

  signals: [
    {
      name: point_click
      on: [{
        events: {
          source: scope
          type: click
          markname: point
        }
        update: '''kibanaSetTimeFilter(datum.key, datum.key + 3 * 60 * 60 * 1000)'''
      }]
    }
    {
      name: currentX
      value: -1
      on: [{
        events: {
          type: mousemove
          source: view
        },
        update: "clamp(x(), 0, width)"
      }, {
        events: {
          type: mouseout
          source: view
        }
        update: "-1"
      }]
    }
    {
      name: selected
      value: [0, 0]
      on: [{
        events: {
          type: mousedown
          source: view
        }
        update: "[clamp(x(), 0, width), clamp(x(), 0, width)]"
      }, {
        events: {
          type: mousemove
          source: window
          consume: true
          between: [{
            type: mousedown
            source: view
          }, {
            merge: [{
              type: mouseup
              source: window
            }, {
              type: keydown
              source: window
              filter: "event.key === 'Escape'"
            }]
          }]
        }
        update: "[selected[0], clamp(x(), 0, width)]"
      }, {
        events: {
          type: keydown
          source: window
          filter: "event.key === 'Escape'"
        }
        update: "[0, 0]"
      }]
    }
    {
      name: applyTimeFilter
      value: null
      on: [{
        events: {
          type: mouseup
          source: view
        }
        update: '''selected[0] !== selected[1] ? kibanaSetTimeFilter(
               invert('x',selected[0]),
               invert('x',selected[1])) : null'''
      }]
    }
  ]
}
```

::::

To keep the chart, select **Apply and close** or **Save and return** (depending on your {{kib}} version), then save the dashboard. To discard the changes you made since you opened the editor, select **Cancel** instead.

:::::::{dropdown} Create this chart using the API
:applies_to: { serverless: ga, stack: "ga 9.7+" }

This example saves the area chart from this tutorial to the library as a **Vega** visualization. If you built the chart on a dashboard, you can instead select **Save to library** in its [panel menu](visualize-library.md#save-to-visualize-library).

:::{include} ../_snippets/api-payload-version-note.md
:::

:::::{tab-set}

::::{tab-item} Console
:sync: api-console
```console
POST kbn://api/vega
{
  "title": "Ecommerce orders over time",
  "spec": {
    "format": "json", <1>
    "value": { <2>
      "$schema": "https://vega.github.io/schema/vega/v5.json",
      "data": [
        {
          "name": "source_0",
          "url": {
            "%context%": true,
            "%timefield%": "order_date",
            "index": "kibana_sample_data_ecommerce",
            "body": {
              "aggs": {
                "time_buckets": {
                  "date_histogram": {
                    "field": "order_date",
                    "fixed_interval": "3h",
                    "extended_bounds": {
                      "min": {"%timefilter%": "min"},
                      "max": {"%timefilter%": "max"}
                    },
                    "min_doc_count": 0
                  }
                }
              },
              "size": 0
            }
          },
          "format": {"property": "aggregations.time_buckets.buckets"}
        }
      ],
      "scales": [
        {
          "name": "x",
          "type": "time",
          "range": "width",
          "domain": {"data": "source_0", "field": "key"}
        },
        {
          "name": "y",
          "type": "linear",
          "range": "height",
          "domain": {"data": "source_0", "field": "doc_count"}
        }
      ],
      "axes": [
        {"orient": "bottom", "scale": "x"},
        {"orient": "left", "scale": "y"}
      ],
      "marks": [
        {
          "type": "area",
          "from": {"data": "source_0"},
          "encode": {
            "update": {
              "x": {"scale": "x", "field": "key"},
              "y": {"scale": "y", "value": 0},
              "y2": {"scale": "y", "field": "doc_count"}
            }
          }
        },
        {
          "name": "point",
          "type": "symbol",
          "style": ["point"],
          "from": {"data": "source_0"},
          "encode": {
            "update": {
              "x": {"scale": "x", "field": "key"},
              "y": {"scale": "y", "field": "doc_count"},
              "size": {"value": 100},
              "fill": {"value": "black"},
              "cursor": {"value": "pointer"}
            }
          }
        },
        {
          "type": "rule",
          "interactive": false,
          "encode": {
            "update": {
              "y": {"value": 0},
              "y2": {"signal": "height"},
              "stroke": {"value": "gray"},
              "strokeDash": {"value": [2, 1]},
              "x": {"signal": "max(currentX,0)"},
              "defined": {"signal": "currentX > 0"}
            }
          }
        },
        {
          "type": "rect",
          "name": "selectedRect",
          "encode": {
            "update": {
              "height": {"signal": "height"},
              "fill": {"value": "#333"},
              "fillOpacity": {"value": 0.2},
              "x": {"signal": "selected[0]"},
              "x2": {"signal": "selected[1]"},
              "defined": {"signal": "selected[0] !== selected[1]"}
            }
          }
        }
      ],
      "signals": [
        {
          "name": "point_click",
          "on": [
            {
              "events": {
                "source": "scope",
                "type": "click",
                "markname": "point"
              },
              "update": "kibanaSetTimeFilter(datum.key, datum.key + 3 * 60 * 60 * 1000)"
            }
          ]
        },
        {
          "name": "currentX",
          "value": -1,
          "on": [
            {
              "events": {"type": "mousemove", "source": "view"},
              "update": "clamp(x(), 0, width)"
            },
            {
              "events": {"type": "mouseout", "source": "view"},
              "update": "-1"
            }
          ]
        },
        {
          "name": "selected",
          "value": [0, 0],
          "on": [
            {
              "events": {"type": "mousedown", "source": "view"},
              "update": "[clamp(x(), 0, width), clamp(x(), 0, width)]"
            },
            {
              "events": {
                "type": "mousemove",
                "source": "window",
                "consume": true,
                "between": [
                  {"type": "mousedown", "source": "view"},
                  {
                    "merge": [
                      {"type": "mouseup", "source": "window"},
                      {
                        "type": "keydown",
                        "source": "window",
                        "filter": "event.key === \"Escape\""
                      }
                    ]
                  }
                ]
              },
              "update": "[selected[0], clamp(x(), 0, width)]"
            },
            {
              "events": {
                "type": "keydown",
                "source": "window",
                "filter": "event.key === \"Escape\""
              },
              "update": "[0, 0]"
            }
          ]
        },
        {
          "name": "applyTimeFilter",
          "value": null,
          "on": [
            {
              "events": {"type": "mouseup", "source": "view"},
              "update": "selected[0] !== selected[1] ? kibanaSetTimeFilter(invert(\"x\",selected[0]), invert(\"x\",selected[1])) : null"
            }
          ]
        }
      ]
    }
  }
}
```

1. The `json` format takes the spec as a JSON object. To send HJSON instead, set `format` to `hjson` and pass the spec as a JSON string, with line breaks written as `\n`.
2. The final Vega spec from this tutorial, converted to JSON.

::::

::::{tab-item} curl
:sync: api-curl
```bash
curl -X POST "${KIBANA_URL}/api/vega" \
  -H "Authorization: ApiKey ${API_KEY}" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
  "title": "Ecommerce orders over time",
  "spec": {
    "format": "json", <1>
    "value": { <2>
      "$schema": "https://vega.github.io/schema/vega/v5.json",
      "data": [
        {
          "name": "source_0",
          "url": {
            "%context%": true,
            "%timefield%": "order_date",
            "index": "kibana_sample_data_ecommerce",
            "body": {
              "aggs": {
                "time_buckets": {
                  "date_histogram": {
                    "field": "order_date",
                    "fixed_interval": "3h",
                    "extended_bounds": {
                      "min": {"%timefilter%": "min"},
                      "max": {"%timefilter%": "max"}
                    },
                    "min_doc_count": 0
                  }
                }
              },
              "size": 0
            }
          },
          "format": {"property": "aggregations.time_buckets.buckets"}
        }
      ],
      "scales": [
        {
          "name": "x",
          "type": "time",
          "range": "width",
          "domain": {"data": "source_0", "field": "key"}
        },
        {
          "name": "y",
          "type": "linear",
          "range": "height",
          "domain": {"data": "source_0", "field": "doc_count"}
        }
      ],
      "axes": [
        {"orient": "bottom", "scale": "x"},
        {"orient": "left", "scale": "y"}
      ],
      "marks": [
        {
          "type": "area",
          "from": {"data": "source_0"},
          "encode": {
            "update": {
              "x": {"scale": "x", "field": "key"},
              "y": {"scale": "y", "value": 0},
              "y2": {"scale": "y", "field": "doc_count"}
            }
          }
        },
        {
          "name": "point",
          "type": "symbol",
          "style": ["point"],
          "from": {"data": "source_0"},
          "encode": {
            "update": {
              "x": {"scale": "x", "field": "key"},
              "y": {"scale": "y", "field": "doc_count"},
              "size": {"value": 100},
              "fill": {"value": "black"},
              "cursor": {"value": "pointer"}
            }
          }
        },
        {
          "type": "rule",
          "interactive": false,
          "encode": {
            "update": {
              "y": {"value": 0},
              "y2": {"signal": "height"},
              "stroke": {"value": "gray"},
              "strokeDash": {"value": [2, 1]},
              "x": {"signal": "max(currentX,0)"},
              "defined": {"signal": "currentX > 0"}
            }
          }
        },
        {
          "type": "rect",
          "name": "selectedRect",
          "encode": {
            "update": {
              "height": {"signal": "height"},
              "fill": {"value": "#333"},
              "fillOpacity": {"value": 0.2},
              "x": {"signal": "selected[0]"},
              "x2": {"signal": "selected[1]"},
              "defined": {"signal": "selected[0] !== selected[1]"}
            }
          }
        }
      ],
      "signals": [
        {
          "name": "point_click",
          "on": [
            {
              "events": {
                "source": "scope",
                "type": "click",
                "markname": "point"
              },
              "update": "kibanaSetTimeFilter(datum.key, datum.key + 3 * 60 * 60 * 1000)"
            }
          ]
        },
        {
          "name": "currentX",
          "value": -1,
          "on": [
            {
              "events": {"type": "mousemove", "source": "view"},
              "update": "clamp(x(), 0, width)"
            },
            {
              "events": {"type": "mouseout", "source": "view"},
              "update": "-1"
            }
          ]
        },
        {
          "name": "selected",
          "value": [0, 0],
          "on": [
            {
              "events": {"type": "mousedown", "source": "view"},
              "update": "[clamp(x(), 0, width), clamp(x(), 0, width)]"
            },
            {
              "events": {
                "type": "mousemove",
                "source": "window",
                "consume": true,
                "between": [
                  {"type": "mousedown", "source": "view"},
                  {
                    "merge": [
                      {"type": "mouseup", "source": "window"},
                      {
                        "type": "keydown",
                        "source": "window",
                        "filter": "event.key === \"Escape\""
                      }
                    ]
                  }
                ]
              },
              "update": "[selected[0], clamp(x(), 0, width)]"
            },
            {
              "events": {
                "type": "keydown",
                "source": "window",
                "filter": "event.key === \"Escape\""
              },
              "update": "[0, 0]"
            }
          ]
        },
        {
          "name": "applyTimeFilter",
          "value": null,
          "on": [
            {
              "events": {"type": "mouseup", "source": "view"},
              "update": "selected[0] !== selected[1] ? kibanaSetTimeFilter(invert(\"x\",selected[0]), invert(\"x\",selected[1])) : null"
            }
          ]
        }
      ]
    }
  }
}'
```

1. The `json` format takes the spec as a JSON object. To send HJSON instead, set `format` to `hjson` and pass the spec as a JSON string, with line breaks written as `\n`.
2. The final Vega spec from this tutorial, converted to JSON.

::::

:::::

To show the visualization on a dashboard, [add it from the library](visualize-library.md#add-a-library-panel). In a [Dashboards API](../dashboards/create-dashboards-programmatically.md) request, use a `vega` panel with `config.ref_id` set to the `id` that the Vega API returns.

For more information, refer to the [Vega API](https://www.elastic.co/docs/api/doc/serverless/group/endpoint-vega).
:::::::

## Vega reference [vega-reference]

Learn more about {{kib}} extension, additional **Vega** resources, and examples.


### Reference for {{kib}} extensions [reference-for-kibana-extensions]

{{kib}} has extended Vega and Vega-Lite with extensions that support:

* Automatic sizing
* Default theme to match {{kib}}
* {applies_to}`stack: ga 9.4` {applies_to}`serverless: ga` Writing {{esql}} queries using the time range and filters from dashboards
* Writing {{es}} queries using the time range and filters from dashboards
* {applies_to}`stack: preview` {applies_to}`serverless: preview` Using the Elastic Map Service in Vega maps
* Additional tooltip styling
* Advanced setting to enable URL loading from any domain
* Debugging support using the {{kib}} inspector
* (Vega only) Expression functions which can update the time range and dashboard filters


#### Automatic sizing [vega-sizing-and-positioning]

Most users will want their Vega visualizations to take the full available space, so unlike Vega examples, `width` and `height` are not required parameters in {{kib}} because your spec will be merged with the default {{kib}} settings in most cases:

```
autosize: {
  type: fit
  contains: padding
}
width: container
height: container
```

These default settings are **not** applied if:

* [Your spec uses `type=map`](#vega-with-a-map)
* Your spec is Vega-Lite and contains a facet, row, column, repeat, or concat operator. In these cases, providing `width` and `height` will affect the child size.

To set the width or height manually, set `autosize: none` and provide the exact pixel sizes, including padding for the title, legend and axes.

```
autosize: none
width: 600
height: 200
padding: {
  top: 20
  bottom: 20
  left: 55
  right: 150
}
```

To learn more, read about [Vega autosize](https://vega.github.io/vega/docs/specification/#autosize) and [Vega-Lite autosize](https://vega.github.io/vega-lite/docs/size.html).

::::{note}
Autosize in Vega-Lite has [several limitations](https://vega.github.io/vega-lite/docs/size.html#limitations) which can affect the height and width of your visualization, but these limitations do not exist in Vega.
::::



#### Default theme to match {{kib}} [vega-theme]

{{kib}} registers a default [Vega color scheme](https://vega.github.io/vega/docs/schemes/) with the id `elastic`, and sets a default color for each `mark` type. Override it by providing a different `stroke`, `fill`, or `color` (Vega-Lite) value.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` A Vega-Lite area mark with no fill uses a gradient of the default color. The fill is fainter at the baseline and stronger toward the top of the area. A `color` or `fill` encoding replaces that gradient with a solid series color.


#### Writing {{es}} queries in Vega [vega-queries]

{applies_to}`stack: ga 9.4` {applies_to}`serverless: ga` Prefer [Writing {{esql}} queries in Vega](#vega-esql-queries) when you can use {{esql}}. Use the Query DSL approach in this section when {{esql}} is unavailable, or when you already have a Query DSL request you want to reuse.

{{kib}} extends the Vega [data](https://vega.github.io/vega/docs/data/) elements with support for direct {{es}} queries specified as `url`.

{{kib}} is **unable to support dynamically loaded data**, which would otherwise work in Vega. All data is fetched before it’s passed to the Vega renderer.

To define an {{es}} query in Vega, set the `url` to an object. {{kib}} parses the object looking for special tokens that allow your query to integrate with {{kib}}.

Tokens include the following:

* `%context%: true`: Set at the top level, and replaces the `query` section with filters from dashboard
* `%timefield%: <name>`: Set at the top level, integrates the query with the dashboard time filter
* `{%timefilter%: true}`: Replaced by an {{es}} range query with upper and lower bounds
* `{%timefilter%: "min" | "max"}`: Replaced only by the upper or lower bounds
* `{%timefilter: true, shift: -1, unit: 'hour'}`: Generates a time range query one hour in the past
* `{%autointerval%: true}`: Replaced by the string which contains the automatic {{kib}} time interval, such as `1h`
* `{%autointerval%: 10}`: Replaced by a string which is approximately dividing the time into 10 ranges, allowing you to influence the automatic interval
* `"%dashboard_context-must_clause%"`: String replaced by object containing filters
* `"%dashboard_context-filter_clause%"`: String replaced by an object containing filters
* `"%dashboard_context-must_not_clause%"`: String replaced by an object containing filters

::::{note}
Vega supports the `interval` parameter, which is unsupported {{es}} 8.0.0 and later. To use intervals, use `fixed_interval` or `calendar_interval` instead.
::::


For example, the following query counts the number of documents in a specific index:

```yaml
// An object instead of a string for the URL value
// is treated as a context-aware Elasticsearch query.
url: {
  // Specify the time filter.
  %timefield%: @timestamp
  // Apply dashboard context filters when set
  %context%: true

  // Which indexes to search
  index: kibana_sample_data_logs
  // The body element may contain "aggs" and "query" keys
  body: {
    aggs: {
      time_buckets: {
        date_histogram: {
          // Use date histogram aggregation on @timestamp field
          field: @timestamp <1>
          // interval value will depend on the time filter
          // Use an integer to set approximate bucket count
          interval: { %autointerval%: true }
          // Make sure we get an entire range, even if it has no data
          extended_bounds: {
            min: { %timefilter%: "min" }
            max: { %timefilter%: "max" }
          }
          // Use this for linear (e.g. line, area) graphs
          // Without it, empty buckets will not show up
          min_doc_count: 0
        }
      }
    }
    // Speed up the response by only including aggregation results
    size: 0
  }
}
```

1. `@timestamp` — Filters the time range and breaks it into histogram buckets.


The full result includes the following structure:

```yaml
{
  "aggregations": {
    "time_buckets": {
      "buckets": [{
          "key_as_string": "2015-11-30T22:00:00.000Z",
          "key": 1448920800000, <1>
          "doc_count": 28
        }, {
          "key_as_string": "2015-11-30T23:00:00.000Z",
          "key": 1448924400000, <1>
          "doc_count": 330
        }, ...
```

1. `"key"` — The unix timestamp you can use without conversions by the Vega date expressions.


For most visualizations, you only need the list of bucket values. To focus on only the data you need, use `format: {property: "aggregations.time_buckets.buckets"}`.

Specify a query with individual range and dashboard context. The query is equivalent to `"%context%": true, "%timefield%": "@timestamp"`, except that the time range is shifted back by 10 minutes:

```yaml
{
  body: {
    query: {
      bool: {
        must: [
          // This string will be replaced
          // with the auto-generated "MUST" clause
          "%dashboard_context-must_clause%"
          {
            range: {
              // apply timefilter (upper right corner)
              // to the @timestamp variable
              @timestamp: {
                // "%timefilter%" will be replaced with
                // the current values of the time filter
                // (from the upper right corner)
                "%timefilter%": true
                // Only work with %timefilter%
                // Shift current timefilter by 10 units back
                shift: 10
                // week, day (default), hour, minute, second
                unit: minute
              }
            }
          }
        ]
        must_not: [
          // This string will be replaced with
          // the auto-generated "MUST-NOT" clause
          "%dashboard_context-must_not_clause%"
        ]
        filter: [
          // This string will be replaced
          // with the auto-generated "FILTER" clause
          "%dashboard_context-filter_clause%"
        ]
      }
    }
  }
}
```

::::{note}
When using `"%context%": true` or defining a value for `"%timefield%"` the body cannot contain a query. To customize the query within the VEGA specification (e.g. add an additional filter, or shift the timefilter), define your query and use the placeholders as in the example above. The placeholders will be replaced by the actual context of the dashboard or visualization once parsed.
::::


The `"%timefilter%"` can also be used to specify a single min or max value. The date_histogram’s `extended_bounds` can be set with two values - min and max. Instead of hardcoding a value, you may use `"min": {"%timefilter%": "min"}`, which will be replaced with the beginning of the current time range. The `shift` and `unit` values are also supported. The `"interval"` can also be set dynamically, depending on the currently picked range: `"interval": {"%autointerval%": 10}` will try to get about 10-15 data points (buckets).


#### Writing {{esql}} queries in Vega [vega-esql-queries]
```{applies_to}
stack: ga 9.4
serverless: ga
```

To get started with a worked example, see [Create a line chart from an {{esql}} query](#vega-tutorial-create-a-line-chart-from-esql). For Query DSL instead, see [Writing {{es}} queries in Vega](#vega-queries).

To use an [{{esql}}](../query-filter/languages/esql-kibana.md) query as a data source, set `"%type%"` to `"esql"` in the `url` object and provide your query in the `"query"` parameter. {{esql}} queries work in both **Vega** and **Vega-Lite** visualizations.

```json
{
  "data": [
    {
      "name": "my_data",
      "url": {
        "%type%": "esql",
        "query": "FROM kibana_sample_data_logs | STATS count=COUNT()"
      }
    }
  ]
}
```

The `url` object supports the following parameters:

| Parameter | Description |
|-----------|-------------|
| `"%type%"` | Set to `"esql"` to use the {{esql}} parser. |
| `"query"` | The {{esql}} query to run. Required. |
| `"%context%"` | When set to `true`, applies the dashboard filters to the query. |
| `"%timefield%"` | The timestamp field to use for the dashboard time range. See [Apply the dashboard time range](#vega-esql-time-range). |
| `"dropNullColumns"` | Defaults to `true`. When `true`, columns that contain only `null` values are excluded from the response. |
| `"params"` | An array of named parameter objects to substitute into the query. Use it to give a query parameter a fixed value, or a default value for a [dashboard variable control](#vega-esql-variable-controls). |

The response is converted from the {{esql}} columnar format into the row-based format that **Vega** expects, with one object per row keyed by column name.

{applies_to}`stack: preview 9.5` {applies_to}`serverless: preview` **Vega** and **Vega-Lite** panels that use an {{esql}} data source are subject to the {icon}`bolt` [**Fast mode**](../query-filter/languages/esql-kibana.md#approximation-fast-mode) dashboard option. When this option is active on a dashboard, these panels return faster, estimated results for `STATS` aggregations.

:::{tip}
:applies_to: {"serverless": "preview", "stack": "preview 9.6"}
When {{es}} applies approximation, the panel header shows a {icon}`bolt` badge. Refer to [Interpret approximate results](../query-filter/languages/esql-kibana.md#esql-kibana-approximation-columns).
:::


#### Apply the dashboard time range to {{esql}} data sources [vega-esql-time-range]
```{applies_to}
stack: ga 9.4
serverless: ga
```

How the dashboard time range reaches an {{esql}} data source depends on your version.

:::::{applies-switch}

::::{applies-item} { stack: ga 9.5+, serverless: ga }
{{kib}} applies the dashboard time range automatically, the same way it does in Lens and Discover. By default, it looks for and filters on the `@timestamp` field, so no configuration is needed when your time field is named `@timestamp`.

To filter on a different time field, specify it in one of the following ways:

* Set `"%timefield%"` to the field. No `WHERE` clause is required in the query.
* Compare the field against `?_tstart` and `?_tend` in the query, for example in a `WHERE` clause.

If your data has no `@timestamp` field and you don't specify a different time field, the query isn't filtered by time.

Wherever you use `?_tstart` and `?_tend`, {{kib}} replaces them with the start and end of the time range, even if you also set `"%timefield%"`.

Time filtering is separate from `"%context%"`, which applies the dashboard filters.

For example, this metric counts documents within the dashboard time range, with no time configuration in the spec:

```json
{
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "data": {
    "url": {
      "%type%": "esql",
      "query": "FROM kibana_sample_data_logs | STATS count = COUNT(*)" <1>
    }
  },
  "mark": { "type": "text", "fontSize": 48 },
  "encoding": { "text": { "field": "count", "type": "quantitative" } }
}
```

1. No `WHERE` clause, `?_tstart` or `?_tend` parameters, or `"%timefield%"` are needed. {{kib}} filters on `@timestamp` automatically.
::::

::::{applies-item} { stack: ga =9.4 }
{{kib}} applies the dashboard time range only through the `?_tstart` and `?_tend` parameters. Reference your time field with these parameters in the query, for example in a `WHERE` clause, and set `"%timefield%"` to turn them on. {{kib}} replaces the parameters with the start and end of the time range. Both the parameters and `"%timefield%"` are required.

For example, this metric counts documents within the dashboard time range:

```json
{
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "data": {
    "url": {
      "%type%": "esql",
      "%timefield%": "@timestamp", <1>
      "query": "FROM kibana_sample_data_logs | WHERE @timestamp >= ?_tstart AND @timestamp <= ?_tend | STATS count = COUNT(*)" <2>
    }
  },
  "mark": { "type": "text", "fontSize": 48 },
  "encoding": { "text": { "field": "count", "type": "quantitative" } }
}
```

1. Turns on the `?_tstart` and `?_tend` parameters. Set it to your time field so the spec keeps working in later versions.
2. Filters with the parameters. {{kib}} replaces `?_tstart` and `?_tend` with the start and end of the dashboard time range.
::::

:::::

The following example creates a line chart of document counts over time. It wires the time range explicitly by setting `"%timefield%"` and filtering with `?_tstart` and `?_tend`, so it behaves the same in every version. It also applies the dashboard filters with `"%context%"` and groups the results into two-hour buckets. To try it, [install the sample web logs data set](/manage-data/ingest/sample-data.md), open a new custom visualization on a dashboard, and paste the spec:

```json
{
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "title": "Event counts over time",
  "data": {
    "url": {
      "%type%": "esql",
      "%context%": true,
      "%timefield%": "@timestamp",
      "query": "FROM kibana_sample_data_logs | WHERE @timestamp >= ?_tstart AND @timestamp <= ?_tend | STATS doc_count=COUNT() BY key=DATE_TRUNC(2 hour, @timestamp) | SORT key"
    }
  },
  "mark": "line",
  "encoding": {
    "x": {
      "field": "key",
      "type": "temporal",
      "axis": {"title": null}
    },
    "y": {
      "field": "doc_count",
      "type": "quantitative",
      "axis": {"title": "Document count"}
    }
  }
}
```


#### Apply dashboard variable controls to {{esql}} data sources [vega-esql-variable-controls]
```{applies_to}
serverless: preview
stack: preview 9.6
```

To make a Vega visualization react to a dashboard control, reference the control's name in the query of one of its {{esql}} data sources. [Variable controls](add-variable-controls.md) bind interactive controls to variables in {{esql}} queries, so when the selection changes, the query runs again with the new value. If the spec has several {{esql}} data sources, each one uses only the controls that its own query references.

To reference a control, use its name in the query, as you do in other {{esql}} visualizations. The name starts with `?` for a value, or with `??` for a field or function. To create a control, refer to [Add variable controls](add-variable-controls.md#create-variable-control).

For example, a variable control named `?machineos` offers the operating systems in the sample web logs data. This spec shows the request count over time for the selected operating system:

```json
{
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "data": {
    "url": {
      "%type%": "esql",
      "query": "FROM kibana_sample_data_logs | WHERE machine.os.keyword == ?machineos | STATS count = COUNT(*) BY bucket = DATE_TRUNC(2 hour, @timestamp) | SORT bucket", <1>
      "params": [ { "machineos": "ios" } ] <2>
    }
  },
  "mark": "line",
  "encoding": {
    "x": { "field": "bucket", "type": "temporal" },
    "y": { "field": "count", "type": "quantitative" }
  }
}
```

1. `?machineos` is the name of the control.
2. Optional. Sets a default value for the variable. Use its name without the `?` or `??` prefix.

A `??` variable takes a default the same way. For example, `{ "field": "bytes" }` sets a default for `??field`.

On a dashboard, a control whose name matches a `params` key replaces that value, and `params` still supplies the variables that no control sets. The **Visualize library** editor and **Canvas** don't have dashboard controls, so `params` is the only source of values there. If the query references a variable that `params` doesn't set, the visualization shows an error.

A default in `params` lets the visualization render in the **Visualize library** editor. After you add the visualization to a dashboard, the control takes over.


#### Access Elastic Map Service files [vega-esmfiles]
```{applies_to}
stack: preview
serverless: preview
```

Access the Elastic Map Service files using the same mechanism:

```yaml
url: {
  // "type" defaults to "elasticsearch" otherwise
  %type%: emsfile
  // Name of the file, exactly as in https://maps.elastic.co
  name: World Countries
}
// The result is either a topojson file or a geojson file.
// Refer to the Default format for the file at https://maps.elastic.co
// Get its features to use this data source with the "shape" marks
// https://vega.github.io/vega/docs/marks/shape/
// For a topojson file use
format: {type: "topojson", feature: "data"}

// For a geojson file use
format: {property: "features"}
```


#### Additional tooltip styling [vega-tooltip]

{{kib}} has installed the [Vega tooltip plugin](https://vega.github.io/vega-lite/docs/tooltip.html), so tooltips can be defined in the ways documented there. Beyond that, {{kib}} also supports a configuration option for changing the tooltip position and padding:

```js
{
  config: {
    kibana: {
      tooltips: {
        position: 'top',
        padding: 15,
        textTruncate: true,
      }
    }
  }
}
```


#### Enable URL loading from any domain [vega-url-loading]

**Vega** can load data from any URL. To enable, set `vis_type_vega.enableExternalUrls: true` in [`kibana.yml`](/deploy-manage/stack-settings.md), then restart {{kib}}.

The files that the external URLs load must allow [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS). The remote URL must include `Access-Control-Allow-Origin`, which allows requests from the {{kib}} URL.

You can make the current time range part of the external as a millisecond timestamp by using the placeholders `%timefilter_min%` and `%timefilter_max%`, e.g. `http://example.com?min=%timefilter_min%`.


#### Vega Inspector [vega-inspector]

Use the contextual **Inspect** tool to gain insights into different elements.


#### Inspect {{es}} requests [inspect-elasticsearch-requests]

**Vega** uses the [{{es}} search API]({{es-apis}}operation/operation-search) to get documents and aggregation results from {{es}}. To troubleshoot these requests, open the panel menu and select **Inspect**, or select **Inspect** in the application menu if you're in the full-page **Vega** editor. **Inspect** shows the most recent requests. In case your specification has more than one request, you can switch between the views using the **View** dropdown.


### Vega with a Map [vega-with-a-map]
```{applies_to}
stack: preview
serverless: preview
```

To enable **Maps**, the graph must specify `type=map` in the host configuration:

```yaml
{
  "config": {
    "kibana": {
      "type": "map",

      // Initial map position
      "latitude": 40.7,   // default 0
      "longitude": -74,   // default 0
      "zoom": 7,          // default 2

      // Defaults to 'true', disables the base map layer.
      "mapStyle": false,

      // When 'mapStyle' is 'undefined' or 'true', sets the EMS-layer for the map.
      // May either be: "road_map", "road_map_desaturated", "dark_map", "road_map_desaturated_v9", "dark_map_v9".
      // If 'emsTileServiceId' is 'undefined', it falls back to the auto-switch-dark-light behavior.
      "emsTileServiceId": "road_map",

      // default 0
      "minZoom": 5,

      // defaults to the maximum for the given style,
      // or 25 when base is disabled
      "maxZoom": 13,

      // Defaults to 'true', shows +/- buttons to zoom in/out
      "zoomControl": false,

      // Defaults to 'false', disables mouse wheel zoom. If set to
      // 'true', map may zoom unexpectedly while scrolling dashboard
      "scrollWheelZoom": false,

      // When false, repaints on each move frame.
      // Makes the graph slower when moving the map
      "delayRepaint": true, // default true
    }
  },
  /* the rest of Vega JSON */
}
```

The visualization automatically injects a `"projection"`, which you can use to calculate the position of all geo-aware marks. Additionally, you can use `latitude`, `longitude`, and `zoom` signals. These signals can be used in the graph, or can be updated to modify the position of the map.

{applies_to}`stack: preview` {applies_to}`serverless: preview` You can use the **Vega** [data](https://vega.github.io/vega/docs/data/) element to access [Elastic Maps Service (EMS)](https://www.elastic.co/elastic-maps-service) vector shapes of administrative boundaries in your Vega map by setting `url.data` to `emsFile`:

```yaml
  "data": [
    {
      "name": "countries",
      "url": {
        // "type" defaults to "elasticsearch" otherwise
        %type%: emsfile
        // Name of the file, exactly as in the Region map visualization
        name: World Countries
      },
      // The result is a topojson file, get its features to use
      // this data source with the "shape" marks
      // https://vega.github.io/vega/docs/marks/shape/
      "format": {"type": "topojson", "feature": "data"},
    }
  ],
  "marks": [
    {
      "type": "shape",
      "from": {"data": "countries"},
      "transform": [{"type": "geoshape", "projection": "projection"}]
    }
  ]
```


### Vega debugging [vega-debugging]

With the **Vega debug** view, you can inspect the **Data sets** and **Signal Values** runtime data.

The runtime data is read from the [runtime scope](https://vega.github.io/vega/docs/api/debugging/#scope).

:::{image} /explore-analyze/images/kibana-vega_tutorial_inspect_data_sets.png
:alt: vega tutorial inspect data sets
:width: 75%
:screenshot:
:::

To debug more complex specs, copy the Vega spec from the **Spec** tab and use the [online Vega Editor](https://vega.github.io/editor/) to debug it.


#### Asking for help with a Vega spec [asking-for-help-with-a-vega-spec]

Because of the dynamic nature of the data in {{es}}, it is hard to help you with **Vega** specs unless you can share a dataset. To do this, open the panel menu and select **Inspect**, or select **Inspect** in the application menu if you're in the full-page **Vega** editor. Then select the **Vega debug** view and select **Spec**.

To copy the response, click **Copy to clipboard**. Paste the copied data to [gist.github.com](https://gist.github.com/), possibly with a .json extension. Use the [raw] button, and share that when asking for help.


### (Vega only) Expression functions which can update the time range and dashboard filters [vega-expression-functions]

{{kib}} has extended the Vega expression language with these functions. These functions will trigger new data to be fetched, which by default will reset Vega signals. To keep signal values set `restoreSignalValuesOnRefresh: true` in the Vega config.

```js
/**
  * @param {object} query Elastic Query DSL snippet, as used in the query DSL editor
  * @param {string} [index] as defined in Kibana, or default if missing
  * @param {string} Custom label of the filter shown in the filter bar
  */
kibanaAddFilter(query, index, alias)

/**
  * @param {object} query Elastic Query DSL snippet, as used in the query DSL editor
  * @param {string} [index] as defined in Kibana, or default if missing
  */
kibanaRemoveFilter(query, index)

kibanaRemoveAllFilters()

/**
  * Update dashboard time filter to the new values
  * @param {number|string|Date} start
  * @param {number|string|Date} end
  */
kibanaSetTimeFilter(start, end)
```


### Additional configuration options [vega-additional-configuration-options]

```yaml
{
  config: {
    kibana: {
      // Placement of the Vega-defined signal bindings.
      // Can be `left`, `right`, `top`, or `bottom` (default).
      controlsLocation: top
      // Can be `vertical` or `horizontal` (default).
      controlsDirection: vertical
      // If true, hides most of Vega and Vega-Lite warnings
      hideWarnings: true
      // Vega renderer to use: `svg` or `canvas` (default)
      renderer: canvas
      // Defaults to 'false', restores Vega signal values on refresh
      restoreSignalValuesOnRefresh: false
    }
  }
}
```


### Resources and examples [resources-and-examples]

To learn more about Vega and Vega-Lite, refer to the resources and examples.


#### Vega editor [vega-editor]

The [Vega Editor](https://vega.github.io/editor/) includes examples for Vega & Vega-Lite, but does not support any {{kib}}-specific features like {{es}} requests and interactive base maps.


#### Vega-Lite resources [vega-lite-resources]

* [Tutorials](https://vega.github.io/vega-lite/tutorials/getting_started.html)
* [Docs](https://vega.github.io/vega-lite/docs/)
* [Examples](https://vega.github.io/vega-lite/examples/)


#### Vega resources [vega-resources]

* [Tutorials](https://vega.github.io/vega/tutorials/)
* [Docs](https://vega.github.io/vega/docs/)
* [Examples](https://vega.github.io/vega/examples/)

::::{tip}
When you use the examples in {{kib}}, you may need to modify the "data" section to use absolute URL. For example, replace `"url": "data/world-110m.json"` with `"url": "https://vega.github.io/editor/data/world-110m.json"`.
::::
