---
navigation_title: Synonyms
mapped_pages:
  - https://www.elastic.co/guide/en/elasticsearch/reference/current/search-with-synonyms.html
description: Learn how to define synonym sets, configure synonym token filters and analyzers, and apply synonyms at search time or index time in Elasticsearch.
applies_to:
  stack:
  serverless:
products:
  - id: elasticsearch
---

# Configure synonyms in {{es}} [search-with-synonyms]

Synonyms are words or phrases that have the same or similar meaning. When you configure synonyms in {{product.elasticsearch}}, a search for one term automatically matches documents that use an equivalent term. For example, you can define synonym rules to match different terms for the same concept, surface results for domain-specific jargon, or handle common misspellings.

In {{es}}, synonyms are applied through [analyzers](../../../manage-data/data-store/text-analysis/anatomy-of-an-analyzer.md). Analyzers process both documents and search queries, so you can apply synonyms at [index time or search time](../../../manage-data/data-store/text-analysis/index-search-analysis.md). For guidance on choosing between these approaches, refer to [Index-time and search-time synonyms](#synonyms-index-search-time).

This page walks you through defining synonym rules, grouping them into reusable synonym sets, configuring {{product.elasticsearch}} to apply them during text analysis, and verifying that queries return the expanded results you expect.

% TODO: these bundle links do not belong here — migration artifacts kept to avoid broken builds

$$$ece-add-custom-bundle-example-synonyms$$$
$$$ece-add-custom-bundle-example-LDA$$$
$$$ece-add-custom-bundle-example-SAML$$$
$$$ece-add-custom-bundle-example-cacerts$$$
$$$ece-add-custom-bundle-example-LDAP$$$

## Prerequisites

To manage synonym sets using the API or {{kib}} UI, you need the `manage_search_synonyms` [cluster privilege](elasticsearch://reference/elasticsearch/security-privileges.md).

## Synonyms workflow overview

To use synonyms in {{es}}, follow this workflow:

1. [**Create synonym sets and rules**](#synonyms-store-synonyms): Define which terms are equivalent and how to store your synonym sets.
2. [**Configure token filters and analyzers**](#synonyms-synonym-token-filters): Set up synonym token filters and add them to your analyzers.
3. [**Create an index with your synonym analyzer**](#synonyms-apply-synonyms): Apply your analyzer to an index mapping.
4. [**Test your analyzer**](#synonyms-test-analyzer): Verify your synonym configuration produces the expected tokens.
5. [**Search with synonyms**](#synonyms-search-example): Run a search query and confirm synonym expansion works.

## Synonym rule formats

Synonym rules define which terms should be treated as equivalent. Each rule uses one of two mapping types:

- **Explicit mappings** use `=>` to specify one-way replacements (for example, `i-pod, i pod => ipod`).
- **Equivalent mappings** use commas to group interchangeable terms (for example, `ipod, i-pod, i pod`).

For full format details, refer to the [synonym graph token filter](elasticsearch://reference/text-analysis/analysis-synonym-graph-tokenfilter.md) reference.

## Index-time and search-time synonyms [synonyms-index-search-time]

Search-time synonyms apply rules when analyzing queries. This makes synonym management more flexible because you can update rules without reindexing documents.

Index-time synonyms apply rules when indexing documents. The resulting terms, including any added synonyms, are stored in the inverted index. This can reduce query-time processing, but it can increase indexing work and storage and affect the term statistics used for relevance scoring. To apply updated rules to existing documents, you must [reindex]({{es-apis}}operation/operation-reindex) those documents.

Use search-time synonyms in most use cases for their balance of overall performance and flexibility. Consider index-time synonyms only for specific workloads where tests show that their benefits justify these trade-offs.

In {{serverless-short}}, use managed synonym sets for search-time analysis. If you need index-time synonyms, use inline rules with the [`synonym` token filter](elasticsearch://reference/text-analysis/analysis-synonym-tokenfilter.md). File-based synonyms are unavailable. For deployment-specific support, refer to [Compare Elastic Cloud Hosted and Serverless](/deploy-manage/deploy/elastic-cloud/differences-from-other-elasticsearch-offerings.md).

## Step 1: Create synonym sets and rules [synonyms-store-synonyms]

You have multiple options for creating synonym sets and rules.

Synonym sets created through the API or the {{kib}} UI can only be used at search time. For index-time synonyms, configure the [`synonym` token filter](elasticsearch://reference/text-analysis/analysis-synonym-tokenfilter.md) with inline rules or, in {{stack}} deployments, a synonym file.

::::::{tab-set}

:::::{tab-item} REST API

$$$synonyms-store-synonyms-api$$$

Use the synonyms API for [{{stack}}]({{es-apis}}group/endpoint-synonyms) or [{{serverless-short}}]({{es-serverless-apis}}group/endpoint-synonyms) to create and update managed synonym sets.
The following example creates a synonym set named `my-synonym-set`. Later steps on this page use this set.

```console
PUT _synonyms/my-synonym-set
{
  "synonyms_set": [
    {
      "id": "laptop-synonyms",
      "synonyms": "laptop, notebook"
    }
  ]
}
```

Changes to your synonym sets automatically reload the associated analyzers. For more examples, including rule validation and analyzer reloading, refer to [Create or update synonym set API examples](/solutions/search/full-text/create-update-synonyms-api-example.md).

:::::

:::::{tab-item} {{kib}} UI

$$$synonyms-store-synonyms-kibana$$$

```{applies_to}
stack: ga
serverless:
  elasticsearch:
```

You can create and manage synonym sets and synonym rules using the {{kib}} user interface.

To create a synonym set using the UI:

1. Use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md) to find Synonyms, then select **Synonyms / Synonyms** from the results.
2. Select **Get started**.
3. Enter `my-synonym-set` as the name.
4. Select **Add equivalent rule**. Enter `laptop` and `notebook` as separate terms or together as `laptop, notebook`.
5. Select **Save** to save your rules.

The editor also supports [explicit mappings](#synonym-rule-formats). Changes made through the UI automatically reload the associated analyzers.

:::::

:::::{tab-item} File-based

$$$synonyms-store-synonyms-file$$$

```{applies_to}
serverless: unavailable
```

You can store your synonym set in a file.

Make sure you upload the synonym set file to all your cluster nodes, in the configuration directory for your {{es}} distribution. If you're using {{ech}}, you can upload synonyms files using [custom bundles](/deploy-manage/plugins-and-custom-configuration-files/elastic-cloud/upload-custom-plugins-bundles.md).

An example of a synonym file:

```text
# Blank lines and lines starting with pound are comments.

# Explicit mappings
i-pod, i pod => ipod
sea biscuit, sea biscit => seabiscuit

# Equivalent mappings
ipod, i-pod, i pod
universe, cosmos
```

For the full synonym file format specification, including `expand` behavior and rule merging, refer to the [synonym token filter](elasticsearch://reference/text-analysis/analysis-synonym-tokenfilter.md) reference.

To update an existing synonym set, upload new files to your cluster. Synonym set files must be kept in sync on every cluster node.

When a synonym set is updated, search analyzers that use it need to be refreshed using the [reload search analyzers API]({{es-apis}}operation/operation-indices-reload-search-analyzers).

This manual syncing and reloading makes this approach less flexible than using the synonyms API.

:::::

:::::{tab-item} Inline

$$$synonyms-store-synonyms-inline$$$

Use the `synonyms` parameter to define rules directly in a token filter. The following example uses `synonym_graph` for search-time analysis. For index-time analysis, set the filter type to `synonym` and keep the rules in the `synonyms` parameter. Refer to the [inline synonym rules example](elasticsearch://reference/text-analysis/analysis-synonym-tokenfilter.md#inline-synonym-rules).

```json
"synonyms_filter": {
  "type": "synonym_graph",
  "synonyms": ["laptop, notebook", "i-pod, i pod => ipod"]
}
```

::::{warning}
Large sets of inline rules increase the size of the cluster state and can affect performance. For search-time analysis in production, use managed synonym sets. {{stack}} deployments also support file-based synonyms.
::::

:::::

::::::

::::{warning}
Create a managed synonym set before referencing it in an index. If a missing set leaves an index inoperable, create the missing set first. If the index remains unavailable, follow the recovery instructions in the [synonym graph token filter reference](elasticsearch://reference/text-analysis/analysis-synonym-graph-tokenfilter.md#analysis-synonym-graph-configure-sets).
::::

## Step 2: Configure synonym token filters and analyzers [synonyms-synonym-token-filters]

Once your synonym sets are created, you can start configuring your token filters and analyzers to use them.

{{es}} uses synonyms as part of the [analysis process](../../../manage-data/data-store/text-analysis.md). You can use two types of [token filter](elasticsearch://reference/text-analysis/token-filter-reference.md) to include synonyms:

* [Synonym graph](elasticsearch://reference/text-analysis/analysis-synonym-graph-tokenfilter.md): Recommended for search analyzers. Correctly handles multi-word synonyms. This filter is designed for search-time use only.
* [Synonym](elasticsearch://reference/text-analysis/analysis-synonym-tokenfilter.md): Required for index-time synonyms. Not recommended if you need to use multi-word synonyms.

Refer to each token filter's reference page for configuration details and instructions on adding it to an analyzer. If your analyzer chain includes a [stop token filter](elasticsearch://reference/text-analysis/analysis-synonym-graph-tokenfilter.md#synonym-graph-tokenizer-stop-token-filter), pay attention to ordering. Stop filters placed before or after a synonym filter affect synonym expansion differently.

{applies_to}`stack: ga 9.4` {applies_to}`serverless: ga` Large synonym sets can trigger a memory [circuit breaker](elasticsearch://reference/text-analysis/analysis-synonym-graph-tokenfilter.md#synonym-graph-tokenizer-circuit-breaker). Refer to the [synonym graph token filter](elasticsearch://reference/text-analysis/analysis-synonym-graph-tokenfilter.md#synonym-graph-tokenizer-circuit-breaker) reference for thresholds and `lenient` behavior.

::::{important}
When `lenient` is `false`, invalid synonym rules cause errors: analyzer changes fail to apply, and an index with invalid rules cannot be reopened. `lenient` defaults to the value of `updateable`. Refer to [Synonyms and `stop` token filters](elasticsearch://reference/text-analysis/analysis-synonym-graph-tokenfilter.md#synonym-graph-tokenizer-stop-token-filter) for details.
::::

## Step 3: Create an index with your synonym analyzer [synonyms-apply-synonyms]

The following example uses the recommended [search-time approach](#synonyms-index-search-time). It configures `synonyms_analyzer` as the search analyzer for `title` and references `my-synonym-set`, which you created [in an earlier step](#synonyms-store-synonyms).

The analyzer combines the `standard` tokenizer, which splits text into tokens, with token filters that process those tokens in order. The `lowercase` filter converts tokens to lowercase before `synonyms_filter` applies the synonym rules.

```console
PUT /my-index
{
  "mappings": {
    "properties": {
      "title": {
        "type": "text",
        "search_analyzer": "synonyms_analyzer" <2>
      }
    }
  },
  "settings": {
    "analysis": {
      "analyzer": {
        "synonyms_analyzer": {
          "tokenizer": "standard",
          "filter": ["lowercase", "synonyms_filter"]
        }
      },
      "filter": {
        "synonyms_filter": {
          "type": "synonym_graph",
          "synonyms_set": "my-synonym-set", <1>
          "updateable": true <3>
        }
      }
    }
  }
}
```

1. For [file-based synonym sets](#synonyms-store-synonyms-file), use `"synonyms_path": "analysis/synonym-set.txt"` instead. {applies_to}`serverless: unavailable`
2. The [`search_analyzer`](elasticsearch://reference/elasticsearch/mapping-reference/search-analyzer.md) applies synonyms when analyzing queries, not when indexing documents.
3. Required when you use `synonyms_set`: synonym sets can only be loaded into search-time analyzers. It also lets you [reload]({{es-apis}}operation/operation-indices-reload-search-analyzers) the analyzer when the set changes, without reindexing.

To apply synonyms at index time, set the field's [`analyzer`](elasticsearch://reference/elasticsearch/mapping-reference/analyzer.md) to a [custom analyzer that uses the `synonym` token filter](elasticsearch://reference/text-analysis/analysis-synonym-tokenfilter.md#analysis-synonym-analizers-configure). To apply the rules only during indexing, set `search_analyzer` to an analyzer without those rules.

## Step 4: Test your analyzer [synonyms-test-analyzer]

After creating your index, use the [analyze API]({{es-apis}}operation/operation-indices-analyze) to verify that your synonym configuration produces the expected tokens:

```console
GET /my-index/_analyze
{
  "analyzer": "synonyms_analyzer",
  "text": "laptop"
}
```

The response contains tokens for both `laptop` and `notebook`, because `my-synonym-set` defines them as equivalent terms.

::::{tip}
The response lists the tokens that analyzer emits. When a synonym rule matches, the added tokens have `"type": "SYNONYM"`. The original token keeps its own type. This example uses equivalent rules and the default `expand: true`, so both `laptop` and `notebook` appear. Pass the search analyzer by name, as this example does. `field` runs the index analyzer and does not apply a `synonyms_set` filter. For other analyzers and the response fields, refer to [Test an analyzer](/manage-data/data-store/text-analysis/test-an-analyzer.md).
::::

## Step 5: Search with synonyms [synonyms-search-example]

After you configure search-time synonyms for a field, full-text queries against that field expand to include synonym terms. Queries that support synonym expansion include [match](elasticsearch://reference/query-languages/query-dsl/query-dsl-match-query.md), [query_string](elasticsearch://reference/query-languages/query-dsl/query-dsl-query-string-query.md), and [simple_query_string](elasticsearch://reference/query-languages/query-dsl/query-dsl-simple-query-string-query.md).

Index a document so the search has something to match:

```console
POST /my-index/_doc?refresh=true
{
  "title": "Lightweight notebook for travel"
}
```

For example, if `laptop` and `notebook` are configured as equivalent terms and you search for `laptop`, {{es}} also matches documents containing `notebook`:

```console
GET /my-index/_search
{
  "query": {
    "match": {
      "title": "laptop"
    }
  }
}
```

The response includes the document, even though its `title` doesn't contain the word `laptop`: `synonyms_analyzer` expanded the query term to `notebook` at search time.

If the query doesn't return the expected document, refer to [Fix synonyms not applying](/troubleshoot/elasticsearch/troubleshooting-search-relevance.md#troubleshooting-relevance-synonyms).

## Next steps

* [Create or update synonym set API examples](/solutions/search/full-text/create-update-synonyms-api-example.md): Practical examples of managing synonym sets through the API.
* [Synonym graph token filter](elasticsearch://reference/text-analysis/analysis-synonym-graph-tokenfilter.md): Full reference for the recommended synonym token filter.
* [Synonym token filter](elasticsearch://reference/text-analysis/analysis-synonym-tokenfilter.md): Reference for the standard synonym token filter, required for index-time synonyms.
* [Text analysis](../../../manage-data/data-store/text-analysis.md): Learn more about analyzers, tokenizers, and token filters.
* [Test an analyzer](/manage-data/data-store/text-analysis/test-an-analyzer.md): Inspect the tokens an analyzer produces, including synonym tokens.
