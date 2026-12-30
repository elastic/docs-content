---
navigation_title: "403 Forbidden"
description: "Learn how to diagnose and resolve 403 Forbidden errors when using Agent Builder."
applies_to:
  stack: preview =9.2, ga 9.3+
  serverless: ga
products:
  - id: elasticsearch
  - id: kibana
  - id: observability
  - id: security
  - id: cloud-serverless
---

# API calls return `403 Forbidden` in {{agent-builder}}

If an {{agent-builder}} API call returns `403 Forbidden`, check your subscription or project feature tier and the caller's privileges in the requested {{kib}} space.

## Symptoms

An API request fails with `403 Forbidden`, or an MCP client receives this status when it connects to the [{{agent-builder}} MCP server](../mcp-server.md).

## Cause

* Your {{stack}} license is inactive or below Enterprise, or your {{serverless-short}} project feature tier doesn't include {{agent-builder}}.
* Your API key lacks the `feature_agentBuilder.read` application privilege in the requested space. This can happen even if the key grants that privilege in another space.

## Resolution

* On {{stack}}, if the response says `Invalid license level`, [renew or upgrade your subscription](/deploy-manage/cloud-organization/billing/manage-subscription.md) to Enterprise or higher. On {{serverless-short}}, check that your [project feature tier](/deploy-manage/deploy/elastic-cloud/project-settings.md#project-features-add-ons) includes {{agent-builder}}.
* If you use an API key, compare the space in the URL with the key's `resources`. For example, `space:default` doesn't cover `/s/support/api/agent_builder/mcp`. Correct the URL or [create a key with `feature_agentBuilder.read`](../mcp-server-api-keys.md#api-key-application-privileges) for the intended space and update your client.

## Related pages

- [Get started](../get-started.md)
- [Permissions and access control](../permissions.md)
