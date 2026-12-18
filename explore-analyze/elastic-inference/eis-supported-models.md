---
navigation_title: Supported models
applies_to:
  stack: ga
  serverless: ga
products:
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
description: Identify the models that are supported by Elastic Inference Service (EIS).
---

# Elastic {{infer-cap}} Service supported models

The following tables list the models supported by Elastic {{infer-cap}} Service by model type.

The corresponding {{kib}} connectors and {{infer}} endpoints for these models are created automatically. To customize the configuration, you can create [your own connectors](kibana://reference/connectors-kibana.md#creating-new-connector) or [{{infer}} endpoints](https://www.elastic.co/docs/api/doc/elasticsearch/operation/operation-inference-put).

::::{note}
The **{{infer-cap}} Regions** column shows the regions where {{infer}} requests are processed and where data is sent. To see the exact geographies and regions where a model is available for your deployment or project, open the **Elastic Inference Service** page in {{kib}} and check **Region options** (or **Regions** in earlier versions) in the model's details.
::::

For region availability and request routing, refer to [Region and hosting](eis-region-and-hosting.md). For rate limits, refer to [Rate limits](eis-rate-limits.md).

### Generative models

:::{csv-include} chat-models.csv
:caption: Scroll horizontally to view more information.
:::

### Embedding models

:::{csv-include} embedding-models.csv
:caption: Scroll horizontally to view more information.
:::

### Rerankers

:::{csv-include} reranker-models.csv
:caption: Scroll horizontally to view more information.
:::

### Decision models

Decision models answer structured yes/no, choice, and score questions about text and return probabilities. To get started with `jina-decision-v1` on EIS, refer to [](/explore-analyze/elastic-inference/eis.md#decision-on-eis).

:::{csv-include} decision-models.csv
:caption: Scroll horizontally to view more information.
:::

::::{important}

* The applicable terms of use, uptime, and performance for each of the AI models available with EIS are each described in the applicable AI model's Provider Terms and Model Card. We do not use providers who use prompts to train models, but some providers may retain prompts for some models for anti-abuse purposes.
* Prior to using the AI model with EIS, Customers are responsible for reviewing and agreeing to the chosen AI model's Provider Terms to understand the availability and data practices of the AI model's provider.
* After the listed end-of-life (EOL) date, the model is no longer available for {{infer}} use and requests will fail. You need to actively transition to another model before the EOL date, there is no automated migration.
::::
