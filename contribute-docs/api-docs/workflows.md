---
navigation_title: API docs by product
description: "Find the correct OpenAPI source repository, spec file, and live documentation link for each Elastic product API."
applies_to:
  stack:
  serverless:
---
# API docs process by product

Each product team has a specific process for producing OpenAPI documents.
This page provides a quick reference to help you navigate to the right resources.

Every product publishes its OpenAPI document with the shared `openapi/lint` and `openapi/upload` actions. To see how a repository runs them, look for its `openapi-lint` and `openapi-publish` workflows.

| Product | Source repository and spec | How the spec is produced | Live docs |
|---------|----------------------------|--------------------------|-----------|
| Elasticsearch | [elasticsearch-openapi.json](https://github.com/elastic/elasticsearch-specification/blob/main/output/openapi/elasticsearch-openapi.json) in [elasticsearch-specification](https://github.com/elastic/elasticsearch-specification) | Generated from the TypeScript API definitions | [elasticsearch]({{es-apis}}) |
| Elasticsearch Serverless | [elasticsearch-serverless-openapi.json](https://github.com/elastic/elasticsearch-specification/blob/main/output/openapi/elasticsearch-serverless-openapi.json) in [elasticsearch-specification](https://github.com/elastic/elasticsearch-specification) | Generated from the same definitions and filtered for Serverless | [elasticsearch-serverless]({{es-serverless-apis}}) |
| Kibana | [kibana.yaml](https://github.com/elastic/kibana/blob/main/oas_docs/output/kibana.yaml) in [kibana](https://github.com/elastic/kibana) | Generated from route definitions and merged with manually maintained OpenAPI files | [kibana]({{kib-apis}}) |
| Kibana Serverless | [kibana.serverless.yaml](https://github.com/elastic/kibana/blob/main/oas_docs/output/kibana.serverless.yaml) in [kibana](https://github.com/elastic/kibana) | Generated and merged in the same way | [serverless]({{kib-serverless-apis}}) |
| Logstash | [logstash-api.yaml](https://github.com/elastic/logstash/blob/main/docs/static/spec/openapi/logstash-api.yaml) in [logstash](https://github.com/elastic/logstash) | Maintained manually | [logstash]({{ls-apis}}) |
| Elastic Cloud Hosted | `apidocs-user.json` in the internal `elastic/cloud` repository | Generated from the service code | [cloud](https://www.elastic.co/docs/api/cloud/) |
| Elastic Cloud Enterprise | `apidocs.json` in the internal `elastic/cloud` repository | Generated from the service code | [cloud-enterprise](https://www.elastic.co/docs/api/cloud-enterprise/) |
| Elastic Cloud billing | `billing-service.external.yaml` in the internal `elastic/cloud` repository | Generated from the billing service and then transformed for publication | [cloud-billing](https://www.elastic.co/docs/api/cloud-billing/) |
| Elastic Cloud Serverless | `public-user-serverless-api.yml` in the internal `elastic/serverless-api-specification` repository | Built from the specification files in the repository | [cloud-serverless](https://www.elastic.co/docs/api/cloud-serverless/) |
| Cloud Connect | `public-user-v1-spec.yml` in the internal `elastic/cloud-connected-api` repository | Maintained in the repository | [cloud-connect](https://www.elastic.co/docs/api/cloud-connect/) |
| Elastic Cloud monitoring (AutoOps) | `autoops-api-public.yaml` in the internal `elastic/autoops-services` repository | Generated from the internal spec with `make openapi-public` | [cloud-monitoring](https://www.elastic.co/docs/api/cloud-monitoring/) |
