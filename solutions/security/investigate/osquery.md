---
mapped_pages:
  - https://www.elastic.co/guide/en/security/current/use-osquery.html
  - https://www.elastic.co/guide/en/serverless/current/security-query-operating-systems.html
  - https://www.elastic.co/guide/en/kibana/current/osquery.html
applies_to:
  stack: all
  serverless:
    security: all
products:
  - id: security
  - id: cloud-serverless
  - id: kibana
---

# Osquery [osquery]

[Osquery](https://osquery.io) is an open source tool that lets you query operating systems like a database, providing you with visibility into your infrastructure and operating systems. Using basic SQL commands, you can ask questions about devices, such as servers, Docker containers, and computers running Linux, macOS, or Windows. The [extensive schema](https://osquery.io/schema) helps with a variety of use cases, including vulnerability detection, compliance monitoring, incident investigations, and more.

With Osquery, you can:

* Run live queries for one or more agents
* Schedule query packs to capture changes to OS state over time
* View a history of past queries and their results
* Save queries and build a library of queries for specific use cases

To use Osquery, you must add the [Osquery manager integration](manage-integration.md) to an {{agent}} policy. After completing that step, you can use the Osquery features that are available in your solution.

% The following Osquery features are available from {{elastic-sec}}:

% * **[Osquery Response Actions](/solutions/security/investigate/add-osquery-response-actions.md)** - Use Osquery Response Actions to add live queries to custom query rules.
% * **[Live queries from investigation guides](/solutions/security/investigate/run-osquery-from-investigation-guides.md)** - Incorporate live queries into investigation guides to enhance your research capabilities while investigating possible security issues.
% * **[Live queries from alerts](/solutions/security/investigate/run-osquery-from-alerts.md)** - Run live queries against an alert’s host to learn more about your infrastructure and operating systems.

## Required privileges [required_osquery-privileges]

To use **Osquery Manager**, you must be assigned to a role with the following privileges:

* {applies_to}`stack: removed 9.2` {applies_to}`serverless: removed` `Read` privileges for the `logs-osquery_manager.result*` index.
* {{kib}} privileges for **Osquery Manager**. The `All` privilege enables you to run, schedule, and save queries. `Read` enables you to view live and scheduled query results, but you cannot run live queries or edit.


## Run live queries [osquery-run-query]

To inspect hosts, run a query against one or more agents or policies, then view the results.

1. Go to **Osquery** using the navigation menu or the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).
2. Depending on your version, do one of the following:

    ::::{applies-switch}
    :display: list

    :::{applies-item} { serverless: ga, stack: ga 9.4+ }
    Click **Run query**.
    :::

    :::{applies-item} stack: ga 9.0-9.3
    In the **Live queries** tab, click **New live query**.
    :::
    ::::

3. Choose to run a single query or a query pack.
4. Select one or more agents or groups to query. Start typing in the search field, and you’ll get suggestions for agents by name, ID, platform, and policy.
5. Specify the query or pack to run:

    * **Query**: Select a saved query or enter a new one in the text box. After you enter the query, you can expand the **Advanced** section to set a timeout period for the query, and view or set [mapped ECS fields](#osquery-map-fields)  included in the results from the live query (optional).

        ::::{note}
        Overwriting the query’s default timeout period allows you to support queries that require more time to complete. The default and minimum supported value for the **Timeout** field is `60`. The maximum supported value is `900`.
        ::::

    * **Pack**: Select from available query packs. After you select a pack, all of the queries in the pack are displayed.

        ::::{tip}
        Refer to [prebuilt packs](#osquery-prebuilt-packs) to learn about using and managing Elastic prebuilt packs.
        ::::


        :::{image} /solutions/images/security-osquery-new-query.png
        :alt: Select saved query dropdown name showing query name and description
        :screenshot:
        :::

6. Click **Submit**.

    ::::{tip}
    :applies_to: stack: ga 9.0-9.3
    To save a single query for future use, click **Save for later** and define the ID, description, and other [details](../../../solutions/security/investigate/osquery.md#osquery-manage-query).
    ::::

7. Review the results. For the actions you can take from the results table, refer to [Examine Osquery results](/solutions/security/investigate/examine-osquery-results.md#investigate-osquery-results).

8. To view more information about the request, such as failures, open the **Status** tab.


## View query history [osquery-view-history]

:::::{applies-switch}

::::{applies-item} { "stack": "ga 9.4+", "serverless": "ga" }

The **History** tab displays a unified log of all Osquery actions, including live queries, rule-triggered response actions, and scheduled pack executions. Adjust the time filter to view history entries generated within a specific timeframe.

You can search history entries by query or pack name, and use the filter dropdowns to filter by **Tags**, **Source**, or **Run by**.

::::

::::{applies-item} { "stack": "ga 9.0-9.3" }

The **Live queries history** section on the **Live queries** tab shows a log of queries run over the last 30 days.

::::

:::::


From the history table, you can:

* Click the run icon ({icon}`play`) to rerun a single query or a query pack.
* Click the details icon ({icon}`table_density_compact`) to examine the [results](#osquery-results) for a single query or a query pack. From the results table, you can also find the query [status](#osquery-status).

:::{image} /solutions/images/security-osquery-history-tab.png
:alt: Osquery History tab
:screenshot:
:::

## Schedule queries with packs [osquery-schedule-query]

A pack is a set of grouped queries that perform similar functions or address common use cases. [Prebuilt Elastic packs](#osquery-prebuilt-packs) are available to download and can help you get started using the Osquery integration.

You can also create a custom pack with one or more queries. For example, when creating custom packs, you might create one pack that checks for IT compliance-type issues, and another pack that monitors for evidence of malware.

You can run packs as live queries or schedule packs to run for one or more agent policies. When scheduled, queries in the pack are run for all agents in those policies.

{applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` The schedule is set at the pack level and inherited by all queries in the pack. Individual queries can override the pack schedule.

### Create or edit a pack

1. Click the **Packs** tab.
2. Create a new pack, or click the name of an existing pack, then **Edit** to add queries to an existing pack.
3. Provide a name for the pack. The short description is optional.
4. Schedule the pack to be deployed on specified agent policies (**Policy**) or on all agent policies (**Global**).

    ::::{tip}
    Pack deployment details are stored within the [Osquery configuration](/solutions/security/investigate/manage-integration.md#osquery-custom-config). The `shard` field value is the percentage of agents in the policy using the pack.
    ::::


    If you choose the **Policy** option, configure these fields:

    ::::{note}
    When defining pack deployment details, you cannot configure the same policy multiple times. In other words, after specifying a policy, you can either choose to deploy the pack to all the policy’s agents or only a subset. You cannot choose both.
    ::::


    1. **Scheduled {{agent}} policies (optional)**: Allows you to deploy the pack to specific agent policies. By default, the pack is deployed to all {{agents}} that are registered to the policies you define.
    2. **Partial deployment (shards)**: Allows you to deploy the pack to a portion of the agents on each specified agent policy. After defining a policy, use the **Shard** slider to set the amount of agents to which the pack is deployed. For example, after specifying a policy, you can choose to deploy the pack to half of the policy’s agents by selecting 50% on the slider.


### Set a pack schedule [osquery-set-pack-schedule]
```yaml {applies_to}
stack: ga 9.5+
serverless: ga
```

In the **Schedule** section of the pack, choose how the pack and its queries run. The two schedule types are mutually exclusive: a pack and all of its queries share one schedule type.

* **Interval**: Run queries based on specified time intervals, calculated from when each {{agent}} was deployed. Set the **Intervals** value in seconds.
* **Date & time**: Run queries at a set date and time, such as every Saturday at 9am. Configure the following fields:

    1. **Start date and time**: The first occurrence and the recurring time of day.
    2. **Frequency**: How often the queries run.

        * **Daily**: Run every day at the start time.
        * **Custom**: Run at a custom interval. In **Repeat every**, enter a number and select a unit of **Week(s)**, **Month(s)**, or **Year(s)**. If you select **Week(s)**, also select the specific days of the week to run on. For **Month(s)** or **Year(s)**, queries run on the same calendar date as the start date.

    3. **Stop after** (optional): Turn on to set a stop date after which the schedule stops running.
    4. **Splay time** (optional): Randomly delay execution by up to 12 hours to stagger query execution across your {{agents}} and avoid load spikes. Set a splay value and unit (seconds, minutes, or hours). Splay is recommended for deployments with more than approximately 100 {{agents}}—without it, every {{agent}} runs at the same wall-clock moment.


### Add queries to a pack

1. Click **Add query** and then add a saved query or enter a new query. Each query must include a unique query ID and a schedule that controls when it runs. When you add a saved query to a pack, this adds a copy of the query. A connection is not maintained between saved queries and packs. 

    ::::{note}
    :applies_to: {"stack": "ga 9.5+", "serverless": "ga"}
    By default, queries inherit the pack schedule. To set a different schedule for a query, enable **Override pack schedule** in the query flyout. An override changes the schedule details only; a query cannot use a different schedule type than its pack.
    ::::
    
2. Optionally, set the minimum Osquery version and platform, specify a timeout period, or [map ECS fields](#osquery-map-fields). 

    ::::{note}
    Overwriting the query’s default timeout period allows you to support queries that require more time to complete. The default and minimum supported value for the **Timeout** field is `60`. The maximum supported value is `900`.
    ::::

3. Upload queries from a `.conf` query pack by dragging the pack to the drop zone under the query table. To explore the community packs that Osquery publishes, click **Example packs**.

4. Click **Save pack**. The queries run when the policy receives the update.


### View status of scheduled packs [osquery-schedule-status]

:::::{applies-switch}

::::{applies-item} { "stack": "ga 9.5+", "serverless": "ga" }

To check scheduled pack executions, including their results and status, use the [History](#osquery-view-history) tab.

::::

::::{applies-item} { "stack": "ga 9.0-9.4" }

1. Open the **Packs** tab.
2. Click a pack name to view the status.

    Details include the last time each query ran, how many results were returned, and the number of agents the query ran against. If there are errors, expand the row to view the details, including an option to view more information in the Logs.

    :::{image} /solutions/images/security-osquery-scheduled-pack.png
    :alt: Shows queries in the pack and details about each query
    :screenshot:
    :::

3. View scheduled query results in [**Discover**](../../../explore-analyze/discover.md) or the drag-and-drop [**Lens**](../../../explore-analyze/visualize/lens.md) editor.

::::

:::::

### Filter and duplicate packs
```yaml {applies_to}
stack: ga 9.4+
serverless: ga
```
The **Packs** tab includes search and filter options to help you find specific packs.

You can duplicate an existing pack by clicking the **Actions** menu next to the pack and selecting **Duplicate pack**. You can also duplicate a pack from its edit page.

## Save queries [osquery-manage-query]

To save a query:

1. Depending on your version, do one of the following:

    ::::{applies-switch}
    :display: list

    :::{applies-item} { serverless: ga, stack: ga 9.4+ }
    Click **Create query** from the **Queries** tab. Once you save a query, you can only edit it from the **Queries** tab.
    :::

    :::{applies-item} stack: ga 9.0-9.3
    Click **Add saved query** from the **Saved queries** tab. Once you save a query, you can only edit it from the **Saved queries** tab.
    :::
    ::::

2. Provide the following fields:

    * The unique identifier (required).
    * A brief description.
    * The SQL query (required). Osquery supports multi-line queries.
    * A timeout period (optional). Increase the query’s default timeout period to support queries that require more time to complete. The default and minimum supported value for the **Timeout** field is `60`. The maximum supported value is `900`.
    * The [ECS fields](#osquery-map-fields) to populate when the query is run (optional). These fields are also copied in when you add this query to a pack.
    * The defaults to set when you add the query to a pack.

        * The frequency to run the query.
        
            {applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` This frequency applies when the query is added to a pack that uses an **Interval** schedule. If the pack uses a **Date & time** schedule, the query inherits the [pack schedule](#osquery-set-pack-schedule) instead.
        * The minimum [version of Osquery](https://github.com/osquery/osquery/releases) required to run the query.
        * The operating system required to run the query. For information about supported platforms per table, refer to the [Osquery schema](https://osquery.io/schema).
        * {applies_to}`stack: beta` {applies_to}`serverless: beta` The result type, which controls how scheduled pack results are logged. **Snapshot** (the default) logs a full point-in-time result set for each run. **Differential** logs only rows added or removed since the last run. **Differential (Ignore removals)** logs only added rows. For more information, refer to Osquery [snapshot logs](https://osquery.readthedocs.io/en/stable/deployment/logging/#snapshot-logs) and [differential logs](https://osquery.readthedocs.io/en/stable/deployment/logging/#differential-logs).

3. Click **Test configuration** to test the query and any mapped fields:

    * From the **Test query** panel, select agents or groups to test the query, then click **Submit** to run a live query. Result columns with the ![mapping](/solutions/images/kibana-mapped-icon.png "") icon are mapped. Hover over the icon to see the mapped ECS field.

4. Click **Save** or **Update**.

::::{tip}
After running a live query, you can also save it by clicking **Save query** from the query details page.
::::

### Filter and duplicate saved queries
```yaml {applies_to}
stack: ga 9.4+
serverless: ga
```
The **Queries** tab includes search and filter options to help you find specific queries.

You can duplicate an existing query by clicking the **Actions** menu next to the query and selecting **Duplicate query**. You can also duplicate a query from its edit page.

## Prebuilt Elastic packs and queries [osquery-prebuilt-packs-queries]

The prebuilt Osquery packs are included with the integration. Once you add a pack, you can activate and schedule it.


### Prebuilt packs [osquery-prebuilt-packs]

The prebuilt Osquery packs are included with the integration and can be optionally loaded. Once added, you can then activate and schedule the packs.

You can modify the scheduled agent policies for a prebuilt pack, but you cannot edit queries in the pack. To edit the queries, you must first create a copy of the pack.

For information about the available prebuilt packs, refer to:

* [Elastic queries and packs](https://github.com/elastic/integrations/blob/main/packages/osquery_manager/artifacts_matrix.md):  Elastic-maintained packs tailored for security forensics and threat hunting
* [Osquery packs](https://github.com/osquery/osquery/tree/master/packs): Osquery-maintained packs for IT operations and security

#### Load and activate prebuilt Elastic packs [load-prebuilt-packs]

Follow these steps to load and turn on new or updated prebuilt packs:

1. Go to **Packs**, and then click **Load Elastic prebuilt packs**.
2. For each pack that you want to activate and schedule:

    1. To ensure the pack runs continuously, turn on:

        ::::{applies-switch}
        :display: list

        :::{applies-item} { serverless: ga, stack: ga 9.4+ }
        The **Enable** toggle
        :::

        :::{applies-item} stack: ga 9.0-9.3
        The **Active** toggle
        :::
        ::::

        ::::{note}
        You must manually run inactive packs.
        ::::

    2. Click the pack name, then **Edit**.
    3. Update the **Scheduled agent policies** to specify the policies where this pack should run.

3. Click **Update pack**.


#### Copy prebuilt Elastic packs [copy-prebuilt-packs]

To modify queries in prebuilt packs, you must first make a copy of the pack.

::::::{applies-switch}

:::::{applies-item} { "stack": "ga 9.4+", "serverless": "ga" }

From the **Packs** tab, click the **Actions** menu next to the prebuilt pack and select **Duplicate pack**. You can also duplicate a pack from its edit page. The duplicated pack is fully editable.

:::::

:::::{applies-item} { "stack": "ga 9.0-9.3" }

1. Go to **Stack Management** → **Saved Objects**.
2. Search for the Osquery packs you want to modify by name.
3. Select the checkboxes of the packs to export.
4. Click **Export x objects**.
5. Click **Import**.
6. Select the import option **Create new objects with random IDs**, then click **Import** to import the pack. This creates a copy of the pack that you can edit.

:::::

::::::


### Prebuilt queries [osquery-prebuilt-queries]

A set of saved queries are included with the integration and available to run as a live query. Note the following about the prebuilt queries:

* The queries are not editable.
* Several of the queries include default ECS mappings to standardize the results.
* The prebuilt Elastic queries all follow the same naming convention and identify what type of information is being queried, what operating system it supports if it’s limited to one or more, and that these are Elastic queries. For example, `firewall_rules_windows_elastic`.

For information about the available prebuilt queries, refer to [Elastic queries and packs](https://github.com/elastic/integrations/blob/main/packages/osquery_manager/artifacts_matrix.md).


#### Copy prebuilt Elastic queries
```yaml {applies_to}
stack: ga 9.4+
serverless: ga
```

To modify prebuilt queries, you must first make a copy of them. From the **Queries** tab, click the **Actions** menu next to the prebuilt query and select **Duplicate query**. You can also duplicate a query from its edit page. The duplicated query is fully editable.


## Map result fields to ECS [osquery-map-fields]

When you save queries or add queries to a pack, you can optionally map Osquery results or static values to fields in the [Elastic Common Schema](ecs://reference/index.md) (ECS). This standardizes your Osquery data for use across detections, machine learning, and any other areas that rely on ECS-compliant data. When the query is run, the results include the original `osquery.<fields>` and the mapped ECS fields. For example, if you update a query to map `osquery.name` to `user.name`, the query results include both fields.

1. Edit saved queries or queries in a pack to map fields:

    * For saved queries:

        ::::{applies-switch}
        :display: list

        :::{applies-item} { serverless: ga, stack: ga 9.4+ }
        Open the **Queries** tab, and then click the edit icon for the query that you want to map.
        :::

        :::{applies-item} stack: ga 9.0-9.3
        Open the **Saved queries** tab, and then click the edit icon for the query that you want to map.
        :::
        ::::

    * For packs: Open the **Packs** tab, edit a pack, and then click the edit icon for the query that you want to map.

2. In the **ECS mapping** section, select an **ECS field** to map.
3. In the **Value** column, use the dropdown on the left to choose what type of value to map to the ECS field:

    * **Osquery value**: Select an Osquery field. The fields available are based on the SQL query entered, and only include fields that the query returns. When the query runs, the ECS field is set dynamically to the value of the Osquery field selected.
    * **Static value**: Enter a static value. When the query runs, the ECS field is set to the value entered. For example, static fields can be used to apply `tags` or your preferred `event.category` to the query results.

4. Map more fields, as needed. To remove any mapped rows, click the delete icon.
5. Save your changes.

::::{note}
* Some ECS fields are restricted and cannot be mapped. These are not available in the ECS dropdown.
* Some ECS fields are restricted to a set of allowed values, like [event.category](ecs://reference/ecs-event.md#field-event-category). Use the [ECS Field Reference](ecs://reference/ecs-field-reference.md) for help when mapping fields.
* Osquery date fields have a variety of data types (including integer, text, or bigint). When mapping an Osquery date field to an ECS date field, you might need to use SQL operators in the query to get an {{es}}-compatible [date](elasticsearch://reference/elasticsearch/mapping-reference/date.md) type.

::::



## Extended tables for Kubernetes queries [osquery-extended-tables]

In addition to the Osquery schema, the Elastic-provided version of Osquery also includes the following tables to support Kubernetes containers. These can be queried with live or scheduled queries.

* `host_users`
* `host_groups`
* `host_processes`

When querying these tables, the expectation is that the `/etc/passwd`, `/etc/group`, and `/proc` are available in the container under `/hostfs` as: `/hostfs/etc/passwd`, `/hostfs/etc/group`, and `/hostfs/proc`. For information about the fields available in these tables, see the [exported fields](https://docs.elastic.co/en/integrations/osquery_manager#exported-fields) reference.


## Osquery status [osquery-status]

A query can have the following status:

|     |     |
| --- | --- |
| Successful | The query successfully completed. |
| Failed | The query encountered a problem, such as an issue with the query or the agent was disconnected, and might have failed. |
| Not yet responded | The query has not been sent to the agent. |
| Expired | The action request timed out. The agent may be offline. |

::::{note}
If an agent is offline, the request status remains **pending** as {{kib}} retries the request. By default, a query request times out after one minute. An action timeout error is returned when the query does not complete within that interval.
::::



## Osquery results [osquery-results]

When you run live or scheduled queries, the results are automatically stored in an {{es}} index, so that you can search, analyze, and visualize this data in {{kib}}. For a list of the Osquery fields that can be returned in query results, refer to [exported fields](https://docs.elastic.co/en/integrations/osquery_manager#exported-fields). Query results can also include ECS fields, if the query has a defined ECS mapping.

Osquery responses include the following information:

* Everything prefaced with `osquery.` is part of the query response. These fields are not mapped to ECS by default.
* Results include some ECS fields by default, such as `host.*` and `agent.*`, which provide information about the host that was queried.
* For live queries, the `action_data.query` is the query that was sent.
* For scheduled queries in a pack:

    ::::{applies-switch}
    :display: list

    :::{applies-item} { serverless: ga, stack: ga 9.4+ }
    Use `schedule_id` (format: `pack_<pack-name>_<query-ID>`) to look up the query that was run. `action_id` is populated only for live queries. Scheduled responses also include `pack_id`, `response_id`, `schedule_execution_count`, and `planned_schedule_time` for correlation. This behavior requires the Osquery Manager integration v1.23.0 or later.
    :::

    :::{applies-item} stack: ga 9.0-9.3
    Use `action_id` (format: `pack_<pack-name>_<query-ID>`) to look up the query that was run.
    :::
    ::::

* By default, all query results are [snapshot logs](https://osquery.readthedocs.io/en/stable/deployment/logging/#snapshot-logs) that represent a point in time with a set of results, with no [differentials](https://osquery.readthedocs.io/en/stable/deployment/logging/#differential-logs).
* Osquery data is stored in the `logs-osquery_manager.result-<namespace>` datastream, and the result row data is under the `osquery` property in the document.

### View results from a remote {{es}} output [osquery-remote-output-ccs]
```{applies_to}
stack: ga 9.4+
serverless: unavailable
```

You can run Osquery against {{agents}} that send data to a [remote {{es}} output](/reference/fleet/remote-elasticsearch-output.md), and view those results in Osquery on the local cluster. Live queries, query history, and scheduled pack results all include responses from those {{agents}}.

This uses two separate connections:

* **Remote {{es}} output:** {{agents}} send query results from the queried hosts to the remote cluster.
* **{{ccs-cap}} ({{ccs-init}}):** The local cluster reads those query results back from the remote cluster.

To set up the connections, complete the following steps:

1. Create a remote {{es}} output and assign it to the {{agent}} policy that includes Osquery Manager. Refer to [Remote {{es}} output](/reference/fleet/remote-elasticsearch-output.md).
2. On the local cluster, add the remote cluster. Follow [Set up {{ccs}} to query remote data](/reference/fleet/remote-elasticsearch-output.md#set-up-ccs).
3. Confirm that the local cluster is connected to the remote cluster. On the local cluster, go to **{{dev-tools-app}}**, then run:

    ```console
    GET /_remote/info
    ```

    At least one remote cluster must show `"connected" : true`. Osquery includes remote results only when a remote cluster is connected. For more details, refer to the [remote cluster info API]({{es-apis}}operation/operation-cluster-remote-info).

After the remote cluster connects, wait 60 seconds, then run a query. The results table and history include responses from {{agents}} that use the remote output.

