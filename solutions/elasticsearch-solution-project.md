---
mapped_pages:
  - https://www.elastic.co/guide/en/serverless/current/what-is-elasticsearch-serverless.html
  - https://www.elastic.co/guide/en/kibana/current/search-space.html
applies_to:
  stack:
  serverless: 
    elasticsearch: ga
products:
  - id: elasticsearch
  - id: cloud-serverless
  - id: kibana
navigation_title: Elasticsearch solution
---

# {{es}} solution overview

The {{es}} solution and serverless project type provide specialized UI tools that help you build search-powered applications faster. These tools build on top of core {{es}} [search capabilities](/solutions/search.md) that are available across all deployment types, solutions, and project types.

These UI affordances are exclusive to the {{es}} solution and serverless project type.

::::{tip}
Not sure which deployment type is right for you? Use the following resources to help you decide:

- Read the Elastic [deployment types overview](/deploy-manage/deploy.md)
- Compare [{{serverless-short}} and {{ech}}](/deploy-manage/deploy/deployment-comparison.md) and their [pricing models](/deploy-manage/cloud-organization/billing.md)
Depending on your [deployment type](/deploy-manage/deploy.md), you access these tools in one of two ways:

- **{{es}} solution** (in {{stack}} deployments): The search-focused view in {{kib}}, separate from {{observability}} and {{elastic-sec}}, though you can still switch between solutions in the same deployment.
- **{{es}} project** (in [{{serverless-full}}](/deploy-manage/deploy/elastic-cloud/serverless.md)): The same search-focused UI in a dedicated project without {{observability}} or {{elastic-sec}}.

Not sure which to choose? Compare [{{serverless-short}} and {{ech}}](/deploy-manage/deploy/deployment-comparison.md) and their [pricing models](/deploy-manage/cloud-organization/billing.md).

::::{admonition} Looking for something else?
For documentation about {{es}}, the core search and analytics engine that these tools are built on, go to [Related pages](#related-pages) or the [{{es}} documentation hub](/products/elasticsearch.md).
::::


## Features and tools

The {{es}} solution provides the following specialized UI tools and features to help you build search-powered applications faster:

### Agent Builder

[Agent Builder](/explore-analyze/ai-features/elastic-agent-builder.md) enables you to create AI agents that can interact with your {{es}} data, run queries, and provide intelligent responses. It provides a complete framework for building conversational AI experiences on top of your search infrastructure.

### Synonyms UI

The [synonyms UI](/solutions/search/full-text/search-with-synonyms.md#synonyms-store-synonyms-kibana) enables managing synonym sets directly within {{kib}}. This makes it easier to improve search relevance without editing configuration files.

### Query Rules UI

The [Query Rules UI](/solutions/elasticsearch-solution-project/query-rules-ui.md) enables you to create and manage query rules that modify search behavior based on specific conditions, helping you deliver more relevant results for common queries.

## Get started

Ready to start using the {{es}} solution? Refer to [Get started](/solutions/elasticsearch-solution-project/get-started.md) for setup instructions and quickstart guides.

For a deeper understanding of search concepts and techniques, refer to the [Search use case](/solutions/search.md) documentation.

## Related pages [related-pages]

- For an overview of the Elastic platform, go to [](/get-started/index.md).
- To build search experiences with {{es}}, from basic queries to AI-powered search, go to [](/solutions/search.md).
- To look up {{es}} settings and configuration options, go to the [{{es}} reference](elasticsearch://reference/elasticsearch/index.md).
- For details about {{es}} API endpoints, go to the [Elastic API documentation]({{apis}}).
