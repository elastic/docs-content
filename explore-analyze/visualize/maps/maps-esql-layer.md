---
navigation_title: "ES|QL layer"
description: Create a map layer from an ES|QL query to plot points, shapes, and grids, narrow it by map area, time, and search, and tie grid detail to the zoom level.
type: how-to
applies_to:
  serverless: preview
  stack: preview
products:
  - id: kibana
  - id: cloud-serverless
---

# Create a map layer from an {{esql}} query [maps-esql-layer]

An {{esql}} layer draws each row that your query returns as a point, line, or polygon, so you can map the result of a calculation, such as requests per area. The layer can narrow the query to the visible map area, the time range, and your search. The query then covers only the data you're looking at.

## Before you begin

To follow these steps, you need data that your query can turn into a location, such as an index with a `geo_point` or `geo_shape` field. The examples use the **Kibana Sample web logs** data set and its `geo.coordinates` field. If you haven't installed it yet, refer to [Sample data](/manage-data/ingest/sample-data.md). The example in [](#maps-esql-layer-join) also needs a lookup index that you create.

## Add an {{esql}} layer [maps-esql-layer-add]

1. Go to **Maps**, then open a map or select **Create map**.
2. Select **Add layer**, then select **ES|QL**.
3. Enter a query that returns the data to plot. If the map already has layers, {{kib}} starts you with a query on the data view they use most. Otherwise, it uses your default data view. The starter query appears only when that data view has a geospatial field, and it keeps that field.

   For example, this query plots each request as a point, with its client IP address and the bytes transferred:

   ```esql
   FROM kibana_sample_data_logs
   | KEEP geo.coordinates, clientip, bytes
   | LIMIT 10000
   ```

4. To preview the layer on the map, select **Search** or **Run query** (depending on your {{stack}} version) in the query editor. If the editor shows an error, refer to [](#maps-esql-layer-query) for what the query must return.

   % TODO: Remove the next paragraph once https://github.com/elastic/kibana/issues/308519 is fixed, and check the fix version first.

   The layer uses the query that last ran. If you change the query and select **Add and continue** without running it again, the layer keeps the previous query.

5. To choose which data the layer loads, keep or turn off the three switches that follow the query, such as **Dynamically filter for data in the visible map area**. Refer to [](#maps-esql-layer-narrow).

   :::{image} /explore-analyze/images/kibana-maps-esql-layer-add.png
   :alt: Add layer panel with an ES|QL query, the Search button, and the switches that narrow the layer, next to a map of request points
   :screenshot:
   :::

6. Select **Add and continue**.
7. In **Layer settings**, enter a **Name** for the layer, and optionally adjust **Layer style**.
8. Select **Keep changes**.

The map draws one feature (a point, line, or polygon) for each row that the query returns. To see how many rows came back, hover over the layer's icon in the layer list.

{applies_to}`stack: preview 9.2+` To see the other columns of a row, hover over or select its feature on the map.

When the map refreshes automatically or you select **Refresh**, the layer runs the query again. To stop that, turn off **Re-fetch layer data on refresh** in **Layer settings**.

## Write a query the map can draw [maps-esql-layer-query]

What the map draws depends on the columns and the number of rows that your query returns:

* The query must return exactly one column of type `geo_point` or `geo_shape`. If it returns none or more than one, the editor shows an error. Use [`KEEP`](elasticsearch://reference/query-languages/esql/commands/keep.md) or [`DROP`](elasticsearch://reference/query-languages/esql/commands/drop.md) to narrow the columns.
* {applies_to}`stack: preview 9.2+` The tooltip of a feature lists the other columns of its row.
* When a query returns six or more columns, the editor suggests `KEEP` or `DROP` to narrow them, because fewer columns make the map faster.
* By default, a query without a [`LIMIT`](elasticsearch://reference/query-languages/esql/commands/limit.md) command returns up to 1,000 rows, and no query returns more than 10,000 rows. The query that {{kib}} starts you with ends with `LIMIT 10000`, the maximum by default. When the results reach the limit, the tooltip on the layer's icon says that the results are limited to the first rows. To change these limits, refer to [Result set size limit](elasticsearch://reference/query-languages/esql/limitations.md#esql-max-rows).

If your locations are stored as text instead of in a geospatial field, the query can convert them with [`TO_GEOPOINT`](elasticsearch://reference/query-languages/esql/functions-operators/type-conversion-functions/to_geopoint.md) or [`TO_GEOSHAPE`](elasticsearch://reference/query-languages/esql/functions-operators/type-conversion-functions/to_geoshape.md). Both functions read the well-known text (WKT) format, such as `POINT (-73.98 40.75)`, which lists the longitude first. With [`ROW`](elasticsearch://reference/query-languages/esql/commands/row.md), you can also mark a place that isn't in any index:

```esql
ROW location = TO_GEOPOINT("POINT (2.2945 48.8584)"), name = "Eiffel Tower"
```

When the query doesn't read a geospatial field from an index, {{kib}} turns off **Dynamically filter for data in the visible map area**. The layer then loads every row, wherever you look on the map.

## Narrow the layer by map area, time, and search [maps-esql-layer-narrow]

Three options limit the documents that your query reads to the visible map area, the map's search, and its time range. They appear as switches with the query editor, both when you add the layer and when you edit it later. All three are on by default when your data has the fields they need.

These options apply as filters on the documents before your query runs, so a [`STATS`](elasticsearch://reference/query-languages/esql/commands/stats-by.md) command aggregates only the narrowed documents.

**Dynamically filter for data in the visible map area**
:   Limits the query to the documents inside the visible map area. **Filter by** lists the geospatial fields of your data. Select the one that the filter uses. When the option is off, the layer loads matching rows from anywhere on the map, up to the query limit.

**Apply global search to ES|QL statement**
:   Applies the query that you enter in the search bar of the map and the filters that you add, including shapes that you draw on the map. When the map is on a dashboard, the query and filters of the dashboard also apply. When the option is off, the layer ignores them. Refer to [Search geographic data](maps-search.md).

**Apply global time range to ES|QL statement**
:   Limits the query to the time range selected in the time filter of the map, or of the dashboard when the map is on one. **Filter by** lists the time fields of your data. Select the one that the range uses. When the option is off, the layer ignores the time range, unless the query uses the `?_tstart` and `?_tend` parameters.

To use the time range inside the query instead, add the `?_tstart` and `?_tend` parameters and turn off **Apply global time range to ES|QL statement**. For example, the parameters let you filter on a time field in a [`WHERE`](elasticsearch://reference/query-languages/esql/commands/where.md) command, or use the start of the range in an [`EVAL`](elasticsearch://reference/query-languages/esql/commands/eval.md) calculation. The layer still runs the query again when the time range changes. Refer to [Custom time parameters](/explore-analyze/query-filter/languages/esql-kibana.md#_custom_time_parameters).

## Color areas with shapes from another index [maps-esql-layer-join]

If your documents hold a region code instead of a shape, such as a country code, the query can add the shape of each region from another index. The map then colors each region by a value that the query calculates. For the same kind of map without a query, refer to [Build a map to compare metrics by country or region](maps-getting-started.md).

The shapes must come from a [lookup index](elasticsearch://reference/query-languages/esql/esql-lookup-join.md), which is an index that uses the `lookup` index mode. The [`LOOKUP JOIN`](elasticsearch://reference/query-languages/esql/commands/lookup-join.md) command adds the columns of the matching document to each row. For example, if you create a lookup index named `world_countries` that holds a two-letter code in `iso2.keyword` and a `geometry` shape for each country, this query counts requests per destination country:

```esql
FROM kibana_sample_data_logs
| STATS count = COUNT(*) BY geo.dest
| RENAME geo.dest AS iso2.keyword
| LOOKUP JOIN world_countries ON iso2.keyword
| KEEP geometry, iso2.keyword, count
```

[`RENAME`](elasticsearch://reference/query-languages/esql/commands/rename.md) gives the country code the name of the matching field in the lookup index. That field must be a `keyword` field, not a `text` field. When you upload a GeoJSON file in **Maps**, each text property of the file becomes a `text` field with a `keyword` version, such as `iso2.keyword`. The join matches that version. To shade the countries, set **Fill color** to **By value** and select `count` in the layer style.

**Dynamically filter for data in the visible map area** filters the documents by the field selected in **Filter by**, not by the shapes that the join adds. When you zoom in on Europe, for example, each country counts only the requests whose `geo.coordinates` are in view, so the colors change as you pan. To count all requests, turn off the option.

:::{note}
:applies_to: { serverless: ga }
If your project uses [{{cps}}](/explore-analyze/cross-project-search.md), run this kind of query on the current project only. Start the query with [`SET project_routing="_alias:_origin";`](elasticsearch://reference/query-languages/esql/esql-cross-serverless-projects.md), or set the {icon}`cross_project_search` **{{cps-cap}} ({{cps-init}}) scope** selector in the project header to **This project**. A `LOOKUP JOIN` after `STATS` can't run on data from linked projects, and the query fails with `LOOKUP JOIN with remote indices can't be executed after [STATS count = COUNT(*) BY geo.dest]`.
:::

{applies_to}`serverless: preview` {applies_to}`stack: preview 9.2+` To build this kind of map step by step, from uploading country shapes to shading countries by requests per million people, follow [Build a map with {{esql}} to compare traffic by country](maps-esql-tutorial.md).

## Make grids follow the zoom level [maps-esql-layer-zoom-precision]
```{applies_to}
serverless: preview
stack: preview 9.7+
```

If a layer groups documents into grid cells, you can let the map pick the cell size from the zoom level. The cells then stay readable as you zoom in and out.

The cell size of a grid comes from the `precision` argument of the [`ST_GEOTILE`](elasticsearch://reference/query-languages/esql/functions-operators/spatial-functions/st_geotile.md), [`ST_GEOHEX`](elasticsearch://reference/query-languages/esql/functions-operators/spatial-functions/st_geohex.md), and [`ST_GEOHASH`](elasticsearch://reference/query-languages/esql/functions-operators/spatial-functions/st_geohash.md) functions. Instead of a fixed number, pass the matching parameter, and {{kib}} fills in a value for the current zoom level:

* `?_geotile_precision` for `ST_GEOTILE`
* `?_geohex_precision` for `ST_GEOHEX`
* `?_geohash_precision` for `ST_GEOHASH`

For example, this query counts requests per tile and draws each tile as a polygon:

```esql
FROM kibana_sample_data_logs
| STATS count = COUNT(*), sumOfBytes = SUM(bytes)
    BY geotile = ST_GEOTILE(geo.coordinates, ?_geotile_precision)
| EVAL tile = TO_GEOSHAPE(geotile)
| KEEP tile, count, sumOfBytes
```

To draw a circle for each cell instead, like a [Clusters](maps-grid-aggregation.md) layer, return the center of the documents in each cell with [`ST_CENTROID_AGG`](elasticsearch://reference/query-languages/esql/functions-operators/aggregation-functions/st_centroid_agg.md):

```esql
FROM kibana_sample_data_logs
| STATS count = COUNT(*), centroid = ST_CENTROID_AGG(geo.coordinates)
    BY geotile = ST_GEOTILE(geo.coordinates, ?_geotile_precision)
| KEEP centroid, count
```

To size the circles by the number of requests, set **Symbol size** to **By value** and select `count` in the layer style.

When you zoom far enough to change the precision, the layer runs the query again with the new precision. When you write the `precision` argument, autocomplete suggests the matching parameter, and hovering over the parameter shows a description.

To make the cells smaller or larger at every zoom level, move the **Resolution** slider toward **high** for finer detail or toward **low** for coarser detail. The slider appears with the other layer options, both when you add the layer and when you edit it later, but only when the query uses one of the three parameters.

:::{image} /explore-analyze/images/kibana-maps-esql-layer-zoom-grid.png
:alt: Map of North America with requests grouped into grid cells, next to the layer editor with the grid query and the Resolution slider
:screenshot:
:::

These parameters work only in Maps layers, not in a [Vega visualization](/explore-analyze/visualize/custom-visualizations-with-vega.md).

## When to use another layer type [maps-esql-layer-limits]

An {{esql}} layer loads the rows of one query. Some map features work differently than on a Documents or Clusters layer, which can be a better choice when you need them:

* The **Fit to data** layer action isn't available for an {{esql}} layer. To find its features, pan and zoom the map.
* The layer loads all its rows at once, up to the query limit, instead of loading vector tiles as you pan and zoom. When your data has more documents than the limit, aggregate them in the query with `STATS`, or use a [Documents layer with vector tiles](vector-layer.md).
* When you style features **By value**, the color and size ranges come from the rows that the layer returned, not from the whole index. As you pan or zoom, the ranges can change with the rows.

## Next steps

{applies_to}`serverless: preview` {applies_to}`stack: preview 9.2+` To practice with a complete map of shaded countries, points, and grid cells built from {{esql}} queries, follow [Build a map with {{esql}} to compare traffic by country](maps-esql-tutorial.md).

To change how the features that your query returns look, refer to [Vector styling](vector-style.md). An {{esql}} layer has the same style options as a [vector layer](vector-layer.md), such as colors, symbol sizes, and labels that depend on the values of a column.

## Related pages

* [Clusters](maps-grid-aggregation.md): Group documents into grids without writing a query.
* [Use {{esql}} in {{kib}}](/explore-analyze/query-filter/languages/esql-kibana.md): Get help from the editor as you write queries.
* [{{esql}} reference](elasticsearch://reference/query-languages/esql.md): Look up the commands, functions, and operators that a query can use.
* {applies_to}`stack: preview 9.6+` [Approximate results on a dashboard](../maps.md#maps-esql-fast-mode): Get faster, estimated results for a `STATS` query when the map is on a dashboard.
* {applies_to}`serverless: ga` {applies_to}`stack: unavailable` [Search across linked projects](../maps.md#maps-cps): Choose which projects the map queries, and change them for one layer with [`SET project_routing`](elasticsearch://reference/query-languages/esql/directives/set.md).
