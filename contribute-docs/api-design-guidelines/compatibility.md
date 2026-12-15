---
navigation_title: "Compatibility"
description: "Which changes break an API, when they are allowed, and how Elasticsearch and Kibana help users through them."
applies_to:
  stack:
  serverless:
---

# API compatibility and breaking changes

Exposing a public API is a long-term commitment to users. This page lists the changes that break an API and says when they are allowed. It combines the existing guidance in the [Elasticsearch API compatibility](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/compatibility) page and the [Kibana HTTP API design guidelines](https://www.elastic.co/docs/extend/kibana/contributing/api-design/guidelines-for-http-api-design-in-kibana).

## Breaking changes [breaking-changes]

A change is breaking when a client that worked before can fail after the change. The following changes are breaking:

- Renaming or deleting an API.
- Renaming or deleting a path, query, or body parameter.
- Renaming or removing an [operation ID](naming.md#use-stable-operation-ids).
- Changing the type of a property, including widening a response property to a union type. An example is changing `string` to `string | string[]`.
- Adding a new required property.
- Making an optional property required.
- Adding or deleting a security requirement.
- Sometimes, changing a default value.
- Sometimes, changing a behavior that is part of the contract.

## Non-breaking changes

The following changes are not breaking:

- Adding an optional request parameter.
- Widening the type of a request parameter. An example is changing `string` to `string | string[]`.
- Adding an optional response property.
- Relaxing request validation, such as removing a minimum length.

## When breaking changes are allowed

A stable API changes in a breaking way only in a major version, and only after a deprecation period. Follow these steps:

1. Deprecate the API for at least one release before you remove it. In Elasticsearch, use of a deprecated API writes a warning to the deprecation log.
2. Mark the API as deprecated in the OpenAPI document with `deprecated: true`.
3. Provide an alternative before you remove the API.

An experimental or technical preview API can change faster. Plan a graceful path for its users anyway.

## Help for users during an upgrade

- **Elasticsearch:** a client can opt in per request to the behavior of the previous major version. The client sets the `Accept` and `Content-Type` headers to the Elasticsearch media type with a `compatible-with` parameter, for example `compatible-with=8`. Elasticsearch honors this across one major version. It is a bridge for upgrades, not a long-term strategy.
- **Kibana:** public APIs in Serverless are versioned with a date in the `elastic-api-version` header. The date marks the last breaking change.

### One versioning mechanism for all products

:::{note}
This section is a placeholder. Elasticsearch uses compatibility headers, Kibana uses a date-based version header, and the Cloud APIs put a version in the path, such as `/api/v1/`. 

Proposed rule: each API uses one mechanism, and the API family decides which. Elasticsearch and Kibana use headers. Cloud services put the version in the path, such as `/v1/`. This rule is proposed and is not approved yet.
:::

### Lifecycle stages

:::{note}
This section is a placeholder. Elasticsearch and Kibana both mark an API as stable, experimental, or in technical preview, and both mark deprecated APIs. The stages and their names are not the same in every product.

Proposed rule: use the stages of the docs [`applies_to` badges](../how-to/cumulative-docs/reference.md): `experimental`, `preview`, `ga`, `deprecated`, and `removed`. A `beta` API becomes `preview`. This rule is proposed and is not approved yet.
:::
