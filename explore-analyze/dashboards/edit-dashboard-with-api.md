---
navigation_title: Edit a dashboard with the API
description: Change a Kibana dashboard from code with the Dashboards API. Get its JSON from Export JSON or a GET request, edit it, and save it back in place with PUT.
applies_to:
  serverless: ga
  stack: ga 9.5+, preview =9.4
products:
  - id: kibana
type: how-to
---

# Edit a dashboard with the Dashboards API [edit-dashboard-with-api]

If you built a dashboard in {{product.kibana}} and want to change it from a script, a pipeline, or a pull request, you can edit its JSON definition and save it back with the [Dashboards API](create-dashboards-programmatically.md). The dashboard keeps its ID, so its URL and the links that point to it keep working.

Building a dashboard in {{kib}} first is also a quick way to start managing it as code. You arrange the panels where you can see them, then keep the JSON in your own files and make the next changes there.

## Before you begin [edit-dashboard-with-api-prerequisites]

To edit a dashboard through the API, you need:

- **All** privilege for the **Dashboard** feature in {{product.kibana}}.
- A way to call the API, such as {{kib}} **Dev Tools Console**, or an [API key]({{kib-apis}}authentication) for requests from your own tools.
- The dashboard's ID. You can copy it from the dashboard's URL, which contains `/app/dashboards#/view/<dashboard-id>`.

If the dashboard is in a space other than the default space, add `s/<space-id>/` to the start of each request path, for example `GET kbn://s/<space-id>/api/dashboards/<dashboard-id>`.

## Change the dashboard and save it back [edit-dashboard-with-api-steps]

1. Get the dashboard's JSON from {{kib}} or from the API:

   - {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+, preview 9.4-9.5` In {{kib}}, open the dashboard and select **Export** → **Export JSON**. Then select **Copy to clipboard** or **Download JSON**. The exported JSON is the definition that you edit and send back. For details, refer to [Export JSON](sharing.md#export-dashboard-json).
   - With the API, send a `GET` request for the dashboard:

     ```console
     GET kbn://api/dashboards/<dashboard-id> <1>
     ```

     1. The ID that you copied from the dashboard's URL.

     The dashboard definition that you edit and send back is the `data` object of the response. The `id` and `meta` fields aren't part of it. If the response has a `warnings` field, you need it in the next step.

2. Check whether the JSON lost any panels or settings. The API leaves out panel types that it doesn't support yet, such as Maps. A setting that fails validation is either left out or reset to its default value. To find what changed:

   - In the **Export JSON** flyout, read the **Unsupported properties were removed** message, then select **Show details**.
   - In a `GET` response, read the `warnings` field. It lists each panel (`dropped_panel`) and setting (`dropped_property`) that the response left out or reset.

   If panels are missing, saving the JSON back removes them from the dashboard. Keep editing that dashboard in {{kib}} instead. If only settings changed, set the values that you want for them in the JSON.

3. Edit the JSON. For example, rename a panel, change a query, or add a panel and set its position on the grid. For the configuration of each panel type, refer to the [Dashboards API reference](https://www.elastic.co/docs/api/kibana/group/endpoint-dashboards). To size and place panels, refer to [Organize dashboard panels](arrange-panels.md#dashboard-grid-layout).

4. Send the whole edited JSON back to the same dashboard ID with a `PUT` request. `PUT` replaces the dashboard with the body that you send. If you leave a panel or a setting out of the body, the dashboard loses it. The following request shows the shape with a short definition:

   ::::{tab-set}

   :::{tab-item} Console
   :sync: api-console

   ```console
   PUT kbn://api/dashboards/<dashboard-id> <1>
   {
     "title": "Web logs overview", <2>
     "panels": [
       {
         "grid": { "x": 0, "y": 0, "w": 12, "h": 6 },
         "type": "vis",
         "config": {
           "type": "metric",
           "title": "Total requests",
           "data_source": {
             "type": "esql",
             "query": "FROM kibana_sample_data_logs | STATS count = COUNT()"
           },
           "metrics": [
             { "type": "primary", "column": "count" }
           ]
         }
       }
     ]
   }
   ```

   1. The same dashboard ID as in step 1. With another ID, the API creates a new dashboard instead of updating this one.
   2. The only required field.

   :::

   :::{tab-item} curl
   :sync: api-curl

   ```bash
   curl -X PUT "${KIBANA_URL}/api/dashboards/${DASHBOARD_ID}" \ <1>
     -H "Authorization: ApiKey ${API_KEY}" \ <2>
     -H "kbn-xsrf: true" \ <3>
     -H "Content-Type: application/json" \
     -d '{ <4>
       "title": "Web logs overview", <5>
       "panels": [
         {
           "grid": { "x": 0, "y": 0, "w": 12, "h": 6 },
           "type": "vis",
           "config": {
             "type": "metric",
             "title": "Total requests",
             "data_source": {
               "type": "esql",
               "query": "FROM kibana_sample_data_logs | STATS count = COUNT()"
             },
             "metrics": [
               { "type": "primary", "column": "count" }
             ]
           }
         }
       ]
     }'
   ```

   1. Your {{kib}} URL, and the same dashboard ID as in step 1. With another ID, the API creates a new dashboard instead of updating this one.
   2. The encoded value of your API key. To create one, refer to [Create an {{es}} API key](../../deploy-manage/api-keys/elasticsearch-api-keys.md#create-api-key) on {{stack}} deployments, or [Create a {{serverless-short}} project API key](../../deploy-manage/api-keys/serverless-project-api-keys.md#api-keys-create-an-api-key) on {{serverless-short}} projects.
   3. {{stack}} deployments require this header on requests that change data. Its value doesn't matter.
   4. To send a file that you saved instead, such as the one from **Download JSON**, replace the inline body with `@<file-name>`.
   5. The only required field.

   :::

   ::::

   If you use **Open in Console** in the **Export JSON** flyout, the request that opens in Console starts with `POST`, which creates a new dashboard. To update the existing dashboard instead, replace that first line with `PUT kbn://api/dashboards/<dashboard-id>`.

5. Check the response status:

   - `200`: The API updated the dashboard.
   - `201`: No dashboard with that ID exists in the space, and the API created a new one. Check the ID and the space in the request path.
   - `400`: The request has a panel type that the API doesn't support, or a value that fails validation. The response body describes the error.
   - `409`: A dashboard with that ID already exists in another space. Dashboard IDs are unique across all the spaces of a cluster or project. Check the space in the request path.

   When the API returns `200`, open the dashboard in {{kib}} to see your changes. If the dashboard is already open, reload it.

   {applies_to}`serverless: ga` {applies_to}`stack: ga 9.7+` If the update doesn't give the result that you expected, you can go back to the version that you had before. Refer to [Restore an earlier version of a dashboard](open-dashboard.md#restore-dashboard-version).

## Next steps [edit-dashboard-with-api-next-steps]

- To keep the edited JSON in Git and deploy it to other spaces, clusters, or projects, refer to [Manage dashboards as code](manage-dashboards-as-code.md).
- To create a complete dashboard in a single request, follow [Recreate the dashboard with the API](../kibana-data-exploration-learning-tutorial.md#recreate-dashboard-api) in the data exploration tutorial.

## Related pages [edit-dashboard-with-api-related-pages]

- [Create dashboards programmatically](create-dashboards-programmatically.md)
- [Export JSON](sharing.md#export-dashboard-json)
- [Import a dashboard](import-dashboards.md)
- [Dashboards API reference](https://www.elastic.co/docs/api/kibana/group/endpoint-dashboards)
