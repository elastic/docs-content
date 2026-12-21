---
navigation_title: How API docs work
description: "Understand how Elastic API documentation is generated, from source files to OpenAPI documents and published HTML."
applies_to:
  stack:
  serverless:
---

# How Elastic API docs work

This page explains at a high level how API docs work at Elastic today, with context on how this differs from our previous approaches. Use this page to understand the core primitives and workflows that apply across all Elastic teams, so you can contribute effectively.

:::{tip}
The API docs are built from OpenAPI files in product repositories, not from Markdown files in `elastic/docs-content`. Refer to [Contribute to Elastic docs](../index.md) for how the two kinds of content differ.
:::

While the implementation details [vary significantly across teams](./workflows.md), at a high level:

- We use [OpenAPI](https://spec.openapis.org/oas/latest.html) files to generate REST API documentation
- The published docs live at [elastic.co/docs/api/](https://www.elastic.co/docs/api/), where [docs-builder](https://elastic.github.io/docs-builder/) renders each OpenAPI file as the API Explorer

## Context and evolution

This table gives a basic overview of how API docs were produced in the past and how we do it today.

| Era | Developer tasks | Approach | Publication |
| --- | --- | --- | --- |
| **Yesterday (8.x and earlier)** | Code + spec + manual API docs | Manual maintenance | - Published in multiple guides at [elastic.co/guide](https://www.elastic.co/guide/index.html) |
| **Today (9.0+)** | Code + spec | Docs generated from spec |- Published at [elastic.co/docs/api/](https://www.elastic.co/docs/api/)<br> |

## High-level process

All Elastic API docs follow this general pattern:

```mermaid 
flowchart TD
    A[Source files] --> B[OpenAPI documents]
    B -->|uploaded| U[Spec bucket and version index]
    U -->|rendered by docs-builder| C[Published documentation]

    class A warning
    class B important
    class U important
    class C note
```

1. **Source files** can be:
    - TypeScript definitions with JSDoc comments (Elasticsearch)
    - Code annotations in application source (some Kibana teams)  
    - Manual YAML/JSON specifications (Logstash)
    - Generated specifications from service code (Cloud teams)
2. **OpenAPI documents** are either generated from source files or edited manually. This is the common intermediate format regardless of origin.
3. **Published documentation** lives at [elastic.co/docs/api/](https://www.elastic.co/docs/api/). Each repository uploads its OpenAPI document to a shared bucket when a change merges. docs-builder reads the documents through a version index and renders them as the API Explorer. Refer to [Publication and previews](#publication-and-previews).

## Example: Elasticsearch

The Elasticsearch API specification workflow is particularly complex because it combines multiple source files and serves various downstream consumers. 

When adding a new API, Elasticsearch engineers first create a basic spec in the [elasticsearch repo](https://github.com/elastic/elasticsearch/tree/main/rest-api-spec). Those specs are mirrored, and made more robust and detailed in [elasticsearch-specification](https://github.com/elastic/elasticsearch-specification/tree/main/docs).

The generated Schema JSON and OpenAPI documents feed into client libraries (and their docs), the Dev Tools Console, and the [Elasticsearch API reference](https://www.elastic.co/docs/api/elasticsearch) (including the [Serverless API reference](https://www.elastic.co/docs/api/elasticsearch-serverless)). Here's how the pipeline works:

```mermaid
flowchart TD
    A[TypeScript API definitions] -->|compiled| B[Schema JSON]
    G[YAML example files] --> B
    G -->|auto-translated| P[Programming language examples] --> B
    B -->|converted| C1[OpenAPI for docs]
    B -->|converted| C2[OpenAPI for Dev Tools Console]
    H[Overlays] -->|applied| C1
    C1 -->|"uploaded, then rendered by docs-builder"| E["API Explorer pages"]
    B -->|generated| D[Client libraries]
    B -->|generated| F[REST API spec]

    class A,F,G,H warning
    class B success
    class C1,C2 important
    class D,E note
```

### Input sources

Four types of files feed into the compilation process:
- **TypeScript API definitions** contain JSDoc comments with descriptions, annotations, and type information
- **JSON spec files** define endpoint URLs, HTTP methods, and parameters for each API
- **Example YAML files** provide realistic request/response demonstrations
- **OpenAPI overlays** allow customization of the generated OpenAPI documents for specific consumers

**Schema compilation:** All sources are processed and merged into a single Schema JSON file. TypeScript definitions are compiled and validated, JSON specs are merged in, and examples are parsed from YAML and attached to their corresponding endpoints. Compilation failures indicate missing types, malformed specs, or invalid examples that must be fixed.

**OpenAPI generation:** The Schema JSON is converted into OpenAPI documents optimized for different consumers. [OpenAPI overlays](https://github.com/OAI/Overlay-Specification?tab=readme-ov-file#overlay-specification) are then applied to the OpenAPI documents for API docs, to handle publisher-specific requirements or work around rendering limitations.

**Publication:** The CI of the `elasticsearch-specification` repository uploads the final OpenAPI documents to a shared bucket when a change merges. docs-builder renders them as the API Explorer pages. A separate generation process creates client libraries directly from the Schema JSON.

## Publication and previews [publication-and-previews]

Every repository that publishes an OpenAPI document runs the same two shared GitHub Actions from [`elastic/docs-actions`](https://github.com/elastic/docs-actions):

- `openapi/lint` checks the document against the shared Elastic ruleset on pull requests and before it publishes.
- `openapi/upload` publishes the document to a shared bucket when the change merges.

docs-builder keeps an index of the published documents. For each product, the index points to the `main` branch and to the latest release of each major version. The API Explorer shows the latest major version by default and renders `main` as the unreleased version under `/api/<product>/next/`. A product without versions, such as a Serverless API, renders `main` as the default.

In the {{es}} specification and {{kib}} repositories, pull requests get a preview of the API Explorer. The CI builds the OpenAPI document from your branch, and docs-builder renders it as the `next` version of the product. Refer to the quickstart for [{{es}}](./elasticsearch-api-docs-quickstart.md) or [{{kib}}](./kibana-api-docs-quickstart.md).

Content that does not belong in the OpenAPI document, such as guides and extra context, goes in Markdown files that docs-builder merges into the API Explorer. Refer to [Writing supplemental content](https://elastic.github.io/docs-builder/data/openapi/supplemental/).

## Next steps

Now that you understand how API docs work at Elastic at a high level, explore the following sections to learn how to contribute effectively.
