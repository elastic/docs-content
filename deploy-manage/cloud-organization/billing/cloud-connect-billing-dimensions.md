---
navigation_title: Cloud Connect billing dimensions
description: Learn which Cloud Connect services are billed, how usage is measured, and where to find current prices.
applies_to:
  deployment:
    self: ga
    ece: ga
    eck: ga
products:
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elasticsearch
---

# Cloud Connect billing dimensions [cloud-connect-billing-dimensions]

[Cloud Connect](/deploy-manage/cloud-connect.md) lets you use {{ecloud}} services with {{ece}}, {{eck}}, and self-managed clusters. Usage of these services is billed to your {{ecloud}} organization.

Specific prices can be found in the [Cloud Pricing Table](https://cloud.elastic.co/cloud-pricing-table?productType=cloud_connect).

Cloud Connect billing is based on your usage of the following dimensions:

* [Elastic {{infer-cap}} Service](#cloud-connect-billing-eis)

## Elastic {{infer-cap}} Service [cloud-connect-billing-eis]

:::{include} _snippets/eis-billing.md
:::

For details about the models that are available, refer to [Elastic {{infer-cap}} Service](/explore-analyze/elastic-inference/eis.md).

## Services with no separate charge [cloud-connect-billing-no-charge]

[AutoOps](/deploy-manage/monitor/autoops.md) is available for free across all [self-managed license types](https://www.elastic.co/subscriptions). It does not consume ECUs.
