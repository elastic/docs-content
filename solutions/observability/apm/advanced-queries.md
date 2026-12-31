---
navigation_title: Advanced queries
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/apm-advanced-queries.html
  - https://www.elastic.co/guide/en/serverless/current/observability-apm-query-your-data.html
applies_to:
  stack: ga
  serverless: ga
products:
  - id: observability
  - id: apm
  - id: cloud-serverless
---

# Use advanced queries on your application data [apm-advanced-queries]

Querying your APM data is an essential tool that can make finding bottlenecks in your code even more straightforward.

Using the query bar, a powerful data query feature, you can pass advanced queries on your data to filter on specific pieces of information you’re interested in. APM queries entered into the query bar are added as parameters to the URL, so it’s easy to share a specific query or view with others.

The query bar comes with a handy autocomplete that helps find the fields and even provides suggestions to the data they include. You can select the query bar and hit the down arrow on your keyboard to begin scanning recommendations.

When you type, you can begin to see some of the transaction fields available for filtering:

:::{image} /solutions/images/observability-apm-query-bar.png
:alt: Example of the Kibana Query bar in Applications UI in Kibana
:screenshot:
:::

::::{tip}
To learn more about the {{kib}} query language capabilities, refer to the [KQL syntax reference](elasticsearch://reference/query-languages/kql.md).

::::

### APM queries [apm-app-queries]

APM queries can be handy for removing noise from your data in the [Services](/solutions/observability/apm/services.md), [Transactions](/solutions/observability/apm/transactions-ui.md), [Errors](/solutions/observability/apm/errors-ui.md), [Metrics](/solutions/observability/apm/metrics-ui.md), and [Traces](/solutions/observability/apm/traces-ui.md) views.

For example, in the **Services** view, you can quickly view a list of all the instrumented services running on your production environment: `service.environment : production`. Or filter the list by including the APM agent’s name and the host it’s running on: `service.environment : "production" and agent.name : "java" and host.name : "prod-server1"`.

On the **Traces** view, you might want to view failed transaction results from any of your running containers: `transaction.result :"FAILURE" and container.id : *`.

On the **Transactions** view, you may want to list only the slower transactions than a specified time threshold: `transaction.duration.us > 2000000`. Or filter the list by including the service version and the Kubernetes pod it’s running on: `transaction.duration.us > 2000000 and service.version : "7.12.0" and kubernetes.pod.name : "pod-5468b47f57-pqk2m"`.

## Querying in Discover [discover-advanced-queries]

Alternatively, you can query your APM documents in [**Discover**](/explore-analyze/discover.md). In {{esql}} mode, you start from the APM data you want, such as `FROM traces-apm*`, and rewrite each condition in {{esql}} syntax after a `WHERE` command. For example, `container.id : *` becomes `container.id IS NOT NULL`. The example in [Discover queries](#discover-queries) shows a full query. In classic mode, **Discover** accepts the same KQL queries as the Applications UI, including every example on this page.

### Discover queries [discover-queries]

One example where you may want to make use of **Discover** is to view  *all* transactions for an endpoint instead of just a sample.

Use the Applications UI to find a transaction name and time bucket that you’re interested in learning more about. Then, switch to **Discover** and search for those transactions:

- In [{{esql}} mode](/explore-analyze/discover/switch-esql-mode.md#switch-discover-query-mode), run this query:

  ```esql
  FROM traces-apm*
  | WHERE processor.event == "transaction"
    AND transaction.name == "<TRANSACTION_NAME_HERE>"
    AND transaction.duration.us > 13000 AND transaction.duration.us < 14000
  ```

- In [classic mode](/explore-analyze/discover/switch-esql-mode.md#revert-to-classic-mode), open the data view menu and select **APM**, then enter this query in the search bar:

  ```text
  processor.event: "transaction" AND transaction.name: "<TRANSACTION_NAME_HERE>" AND transaction.duration.us > 13000 AND transaction.duration.us < 14000
  ```

  If **APM** isn't listed, [create a data view](/explore-analyze/find-and-organize/data-views/create-data-view.md) with `traces-apm*` in the **Index pattern** field and select it instead.

In this example, we’re interested in viewing all the `APIRestController#customers` transactions that took between 13 and 14 milliseconds. Here’s what Discover returns in classic mode:

:::{image} /solutions/images/observability-advanced-discover.png
:alt: View all transactions in bucket
:screenshot:
:::

You can now explore the data until you find a specific transaction that you’re interested in. Copy that transaction’s `transaction.id` and paste it into APM to view the data in the context of the APM:

:::{image} /solutions/images/observability-specific-transaction-search.png
:alt: View specific transaction in Applications UI
:screenshot:
:::

:::{image} /solutions/images/observability-specific-transaction.png
:alt: View specific transaction in Applications UI
:screenshot:
:::