---
navigation_title: API docs by product
description: "Find how each Elastic product produces its OpenAPI document and where the live API docs are."
applies_to:
  stack:
  serverless:
---
# API docs process by product

Each product team has a specific process for producing OpenAPI documents.
This page provides a quick reference to help you navigate to the right resources.

The Elasticsearch, Elasticsearch Serverless, Kibana, and Logstash specifications live in the public repositories [elasticsearch-specification](https://github.com/elastic/elasticsearch-specification), [kibana](https://github.com/elastic/kibana), and [logstash](https://github.com/elastic/logstash). The Elastic Cloud specifications live in internal repositories.

Every product publishes its OpenAPI document with the shared `openapi/lint` and `openapi/upload` actions. To see how a repository runs them, look for its `openapi-lint` and `openapi-publish` workflows.

| Product | How the spec is produced | Live docs |
|---------|--------------------------|-----------|
| Elasticsearch | Generated from the TypeScript API definitions | [elasticsearch](https://www.elastic.co/docs/api/elasticsearch) |
| Elasticsearch Serverless | Generated from the same definitions and filtered for Serverless | [elasticsearch-serverless](https://www.elastic.co/docs/api/elasticsearch-serverless) |
| Kibana | Generated from route definitions and merged with manually maintained OpenAPI files | [kibana](https://www.elastic.co/docs/api/kibana) |
| Kibana Serverless | Generated and merged in the same way | [serverless](https://www.elastic.co/docs/api/kibana-serverless) |
| Logstash | Maintained manually | [logstash](https://www.elastic.co/docs/api/logstash) |
| Elastic Cloud Hosted | Generated from the service code | [cloud](https://www.elastic.co/docs/api/cloud) |
| Elastic Cloud Enterprise | Generated from the service code | [cloud-enterprise](https://www.elastic.co/docs/api/cloud-enterprise) |
| Elastic Cloud billing | Generated from the billing service and then transformed for publication | [cloud-billing](https://www.elastic.co/docs/api/cloud-billing) |
| Elastic Cloud Serverless | Built from specification files | [cloud-serverless](https://www.elastic.co/docs/api/cloud-serverless) |
| Cloud Connect | Maintained manually | [cloud-connect](https://www.elastic.co/docs/api/cloud-connect) |
| Elastic Cloud monitoring (AutoOps) | Generated from an internal specification | [cloud-monitoring](https://www.elastic.co/docs/api/cloud-monitoring) |
