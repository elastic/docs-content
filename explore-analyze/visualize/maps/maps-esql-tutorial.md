---
navigation_title: "Map traffic by country with ES|QL"
description: Build a web traffic map with ES|QL layers in Kibana Maps. Join country shapes from a lookup index, then shade countries by requests per million people.
type: tutorial
applies_to:
  serverless: preview
  stack: preview 9.2+
products:
  - id: kibana
  - id: cloud-serverless
---

# Build a map with {{esql}} to compare traffic by country [maps-esql-tutorial]

If you want to learn the {{esql}} layer of **Maps** by building something, this tutorial builds the same web traffic map as [Build a map to compare metrics by country or region](maps-getting-started.md), but from {{esql}} queries. It then goes one step further and shades each country by requests per million people, with population data that the web logs don't have.

You'll learn to:

* Store reference data in a lookup index that a query can join, such as country shapes and populations
* Draw shaded countries, points, and grid cells from {{esql}} queries
* Show each layer only at the zoom levels where it's readable
* Calculate a new value in a query and style the map with it, from a request count to requests per million people

## Before you begin [maps-esql-tutorial-prerequisites]

To follow this tutorial, you need:

* The ability to read a basic {{esql}} query. You don't need to write queries yourself, because the tutorial gives each one. If you're new to {{esql}}, start with [Get started with {{esql}} in Discover](/explore-analyze/discover/try-esql.md).
* The [web logs sample data set](/explore-analyze/index.md#gs-get-data-into-kibana).
* The privileges to create a map on a dashboard. If you can't create or save maps, a **Read only** badge appears. For more information, refer to [Granting access to {{kib}}](elasticsearch://reference/elasticsearch/roles.md).
* The privileges to upload files and to create indices. To upload the country shapes in **Maps**, you need the privileges listed in [Import geospatial data](import-geospatial-data.md#import-geospatial-privileges). To create a lookup index from **Discover**, you need the `create_index` and `write` {{es}} privileges. For details, refer to [Create lookup indices from Discover queries](/explore-analyze/discover/create-lookup-indices.md).

## Step 1. Create a map on a dashboard [maps-esql-tutorial-create]

1. Open the **Dashboards** page and select **Create dashboard**.
2. Set the time range to **Last 7 days**.

    The map shows only data from this time range. If a layer looks empty later, widen the range.

3. Add a map panel:

    * {applies_to}`serverless: ga` {applies_to}`stack: ga 9.5+` Select **Add**. In the **Add to dashboard** flyout, select **Maps** in the **Other visualizations** group.
    * {applies_to}`stack: ga 9.2-9.4` Select **Add** → **New panel**, then select **Maps** in the **Visualizations** group.

    The map editor opens. Its **Layers** panel lists the **Basemap** layer and has an **Add layer** button.

## Step 2. Store country shapes in a lookup index [maps-esql-tutorial-shapes]

Each web log holds the two-letter code of the country that the request went to, in the `geo.dest` field, but not the shape of that country. An {{esql}} query reads only from {{es}} indices, so it can't use the country shapes of the Elastic Maps Service directly. To draw countries from a query, you copy the shapes into an index, and the query adds each shape with the [`LOOKUP JOIN`](elasticsearch://reference/query-languages/esql/commands/lookup-join.md) command. This command reads only from a lookup index, which is an index that uses the `lookup` index mode.

1. On the [**World Countries** page](https://maps.elastic.co/#file/world_countries) of the Elastic Maps Service, right-click **Download GeoJSON** and save the linked file to your computer. Keep the `.json` extension. If you select the button instead, the file opens in a new browser tab, and you can save that page.
2. In the map editor, select **Add layer**, then select **Upload file**.
3. Select the GeoJSON file that you saved.
4. Set **Index name** to `world_countries`.
5. Open **Advanced**, then replace the content of **Index settings** with:

    ```json
    { "index.mode": "lookup" }
    ```

6. Select **Import file**, and wait for the import to finish.
7. Instead of **Add as document layer**, select **Cancel**.

    **Cancel** closes the upload without adding a layer. The `world_countries` index stays, and you draw its shapes with a query in the next step.

**Result:** The `world_countries` lookup index holds one document for each country, with its shape in `geometry`, its name in `name`, and its two-letter and three-letter codes in `iso2` and `iso3`. {{kib}} stores each code as text, with a `keyword` version, such as `iso2.keyword`, that a join can match.

## Step 3. Shade countries by traffic [maps-esql-tutorial-choropleth]

This layer shades each country by its number of requests. The more requests a country receives, the darker its shade.

1. Select **Add layer**, then select **ES|QL**.
2. Replace the query with this one:

    ```esql
    FROM kibana_sample_data_logs
    | STATS requests = COUNT(*) BY geo.dest <1>
    | LOOKUP JOIN world_countries ON geo.dest == iso2.keyword <2>
    | KEEP geometry, name, geo.dest, requests <3>
    ```

    1. Counts the requests for each country code.
    2. Adds the columns of the country whose two-letter code matches, including its shape. Placed after `STATS`, the join looks up each country once instead of once for every request.
    3. Keeps the shape that the map draws, and the name, code, and count that its tooltip lists.

    :::{note}
    :applies_to: { serverless: ga }
    A `LOOKUP JOIN` after `STATS` doesn't work with [{{cps}}](/explore-analyze/cross-project-search.md). If {{cps}} is enabled for your project, start this query with `SET project_routing="_alias:_origin";`. This line limits the query to the current project.
    :::

3. In the query editor, select **Search** or **Run query** (depending on your {{stack}} version).

    % TODO: Remove the next two sentences once https://github.com/elastic/kibana/issues/308519 is fixed, together with the matching paragraph in maps-esql-layer.md.

    The map previews the countries. The layer uses the query that last ran. If you change the query, run it again before you continue.

4. Turn off **Dynamically filter for data in the visible map area**.

    With this option on, each country counts only the requests whose location is in view, and the shades change as you pan.

5. Select **Add and continue**.
6. In **Layer settings**, set:

    * **Name** to `Total Requests by Destination`
    * **Opacity** to 50%

7. In **Layer style**:

    * Set **Fill color** to **By value**, select `requests`, then select the gray color ramp.
    * Set **Border color** to white. White borders separate neighboring countries.

    :::{image} /explore-analyze/images/kibana-maps-esql-tutorial-choropleth.png
    :alt: Map of the Americas with countries shaded gray by request count and a requests legend in the Layers panel, next to the layer editor with the query and the fill color set by value
    :screenshot:
    :::

8. Select **Keep changes**.

**Result:** The map shades each country that received requests. China and India get the darkest shades. Countries without requests aren't drawn, because the query returns no row for them.

## Step 4. Add layers for individual and grouped requests [maps-esql-tutorial-requests]

On a map of the whole world, a point for every web request would be unreadable. When you zoom in on a city, grouped requests would hide the individual ones. To handle both, you'll add two layers and set the zoom levels where each one is visible. Zoom levels run from 0, the whole world, to 24, individual streets.

### Show individual requests when you zoom in [maps-esql-tutorial-points]

This layer draws each web log as a point.

1. Select **Add layer**, then select **ES|QL**.
2. Replace the query with this one:

    ```esql
    FROM kibana_sample_data_logs
    | KEEP geo.coordinates, timestamp, clientip, host, request, response, bytes, machine.os, agent <1>
    | LIMIT 10000 <2>
    ```

    1. `geo.coordinates` places each request on the map. The tooltip of each point lists the other columns.
    2. Returns up to 10,000 requests, the maximum by default.

3. Run the query.

    Keep **Dynamically filter for data in the visible map area** turned on. The 10,000 requests then come from the area that you look at.

4. Select **Add and continue**.
5. In **Layer settings**, set:

    * **Name** to `Actual Requests`
    * **Visibility** to the range [9, 24]

6. In **Layer style**, set **Fill color** to `#2200FF`.

    :::{image} /explore-analyze/images/kibana-maps-esql-tutorial-points.png
    :alt: Zoomed-in map with blue points for individual requests, next to the layer editor with the points query, the Dynamically filter switch turned on, and the fill color set to #2200FF
    :screenshot:
    :::

7. Select **Keep changes**.

**Result:** When you zoom in to level 9 or more, the map shows individual requests. Select a point to see its columns.

### Group requests into a grid when you zoom out [maps-esql-tutorial-grid]

This layer groups requests into grid cells and draws one circle for each cell, at the center of its requests. Darker circles mark cells with more requests, and larger circles mark cells with more bytes transferred.

1. Select **Add layer**, then select **ES|QL**.
2. Replace the query with this one:

    ```esql
    FROM kibana_sample_data_logs
    | STATS requests = COUNT(*), total_bytes = SUM(bytes), center = ST_CENTROID_AGG(geo.coordinates)
        BY tile = ST_GEOTILE(geo.coordinates, 6) <1>
    | KEEP center, requests, total_bytes <2>
    ```

    1. [`ST_GEOTILE`](elasticsearch://reference/query-languages/esql/functions-operators/spatial-functions/st_geotile.md) puts each request in a map tile of zoom level 6, set by its precision argument. For each tile, the query counts the requests, adds up their bytes, and finds the center of their locations.
    2. Keeps the center, where the map draws the circle, and the two values that style it.

    :::{tip}
    :applies_to: { serverless: preview, stack: preview 9.7+ }
    With a fixed precision such as `6`, the cells keep the same size however far you zoom the map. To make them smaller as you zoom in, replace `6` with `?_geotile_precision`. Refer to [](maps-esql-layer.md#maps-esql-layer-zoom-precision).
    :::

3. Run the query.
4. Select **Add and continue**.
5. In **Layer settings**, set:

    * **Name** to `Total Requests and Bytes`
    * **Visibility** to the range [0, 9]

    With the **Actual Requests** layer, this range means that one of the two layers is visible at every zoom level.

6. In **Layer style**:

    * Set **Fill color** to **By value**, then select `requests`.
    * Set **Symbol size** to **By value**, select `total_bytes`, then set the min size to 7 px and the max size to 25 px.

    :::{image} /explore-analyze/images/kibana-maps-esql-tutorial-grid.png
    :alt: Map of the eastern United States with blue circles that grow with bytes and darken with requests, next to the layer style settings with the fill color set by requests and the symbol size set by total_bytes
    :screenshot:
    :::

7. Select **Keep changes**.

**Result:** When you zoom out to level 9 or less, the map shows circles over the shaded countries.

## Step 5. Compare countries by requests per million people [maps-esql-tutorial-normalize]

Countries with more people tend to receive more requests. The shades from step 3 mostly show where many people live, not where traffic is high for the population. To compare countries fairly, divide the requests of each country by its population. The web logs don't hold populations. You add them from a CSV file in a second lookup index.

### Store populations in a lookup index [maps-esql-tutorial-populations]

You create this lookup index from **Discover**, which can turn a CSV file into a lookup index.

1. Download [`maps-esql-tutorial-populations.csv`](https://assets.contentstack.io/v3/assets/bltefdd0b53724fa2ce/blt7f98aede0a811b49/6b367e8d6319b7b8c3486c63/maps-esql-tutorial-populations.csv?disposition=attachment). For each country, the file holds the three-letter code in `iso3` and its population in 2024 in `population`. The data comes from the [World Bank](https://data.worldbank.org/indicator/SP.POP.TOTL).
2. In a new browser tab, open **Discover** in {{esql}} mode. Your map stays open in its own tab. To switch modes, refer to [Switch to Discover's {{esql}} mode](/explore-analyze/discover/switch-esql-mode.md#switch-discover-query-mode).
3. Enter this query, followed by a space:

    ```esql
    FROM kibana_sample_data_logs
    | LOOKUP JOIN
    ```

    The editor suggests lookup indices and offers to create one.

4. Select the **Create lookup index** suggestion, then enter `populations` as the name.
5. Upload `maps-esql-tutorial-populations.csv`:

    * {applies_to}`serverless: preview` {applies_to}`stack: preview 9.3+` Drag the file into the editor, or select the **uploading** link to browse for it. Select **Continue**. Keep `iso3` as `keyword` for the join and `population` as `long` for the division, then select **Import**, then **Finish**.
    * {applies_to}`stack: preview =9.2` Select **Upload file**, select the file, then select **Import**.

    The import saves the index. For details, refer to [Load data into a lookup index from a CSV file](/explore-analyze/discover/create-lookup-indices.md#esql-lookup-index-from-file).

6. Select **Close**, then go back to the browser tab with your map.

**Result:** The `populations` lookup index holds the population of each country, ready for a query to join.

### Divide requests by population [maps-esql-tutorial-divide]

Instead of adding a layer, you change the query of the country layer from step 3.

1. In the **Layers** panel, select {icon}`pencil` **Edit layer settings** for the **Total Requests by Destination** layer.
2. Replace the query with this one:

    ```esql
    FROM kibana_sample_data_logs
    | STATS requests = COUNT(*) BY geo.dest
    | LOOKUP JOIN world_countries ON geo.dest == iso2.keyword
    | KEEP geometry, name, geo.dest, requests, iso3.keyword <1>
    | LOOKUP JOIN populations ON iso3.keyword == iso3 <2>
    | EVAL requests_per_million = TO_DOUBLE(requests) / population * 1000000 <3>
    | KEEP geometry, name, geo.dest, requests, requests_per_million
    ```

    1. Keeps the three-letter code that the next join matches. This `KEEP` also drops the `iso3` text column of `world_countries`. Without this `KEEP`, the results and the `populations` index both have an `iso3` column, and the query fails.
    2. Adds the population of each country.
    3. Calculates the requests per million people. [`TO_DOUBLE`](elasticsearch://reference/query-languages/esql/functions-operators/type-conversion-functions/to_double.md) keeps the decimals of the division. Without it, dividing two whole numbers returns a whole number, and every country gets 0.

    {applies_to}`serverless: ga` If you started the step 3 query with the `SET project_routing` line for {{cps}}, keep that line at the start of this query.

3. Run the query.
4. In **Layer style**, set **Fill color** to **By value**, then select `requests_per_million`.
5. Select **Keep changes**.

**Result:** The map now shades each country by its requests per million people instead of its request count, and the tooltip of a country lists both values. China and India, the darkest countries in step 3, now get about the same shade as most countries. A few small countries can get the darkest shade from only one or two requests, because each request counts for more where fewer people live. Taiwan and a few territories have no row in `maps-esql-tutorial-populations.csv`, and their `requests_per_million` value stays empty.

:::{image} /explore-analyze/images/kibana-maps-esql-tutorial-per-million.png
:alt: Map of Asia with countries shaded by requests per million people, where China and India get a light shade, next to the Layers panel with the requests_per_million legend
:screenshot:
:::

## Step 6. Save the map [maps-esql-tutorial-save]

1. Select **Save and return**.

    The map editor closes, and the map appears as a panel on your dashboard.

2. To keep the dashboard, save it.

## Next steps [maps-esql-tutorial-next-steps]

* To filter your map together with charts of the same web logs, follow [Explore your data from the dashboard](maps-getting-started.md#maps-embedding). With {{esql}} layers, select {icon}`filter` **Filter on property** in the `geo.dest` row of a country tooltip.
* To write your own queries for a map, refer to [Create a map layer from an {{esql}} query](maps-esql-layer.md). It explains what a query must return and how the map narrows it by area, time, and search.

## Related pages [maps-esql-tutorial-related]

* [Build a map to compare metrics by country or region](maps-getting-started.md): Build the same map without writing queries.
* [Create lookup indices from Discover queries](/explore-analyze/discover/create-lookup-indices.md): Create and edit lookup indices by hand or from CSV files.
* [`LOOKUP JOIN`](elasticsearch://reference/query-languages/esql/commands/lookup-join.md): Look up the join conditions that a query can use.
