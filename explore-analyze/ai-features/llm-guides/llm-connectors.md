---
mapped_pages:
  - https://www.elastic.co/guide/en/security/current/llm-connector-guides.html
  - https://www.elastic.co/guide/en/serverless/current/security-llm-connector-guides.html
applies_to:
  stack: ga
  serverless: ga
products:
  - id: observability
  - id: elasticsearch
  - id: security
  - id: cloud-serverless
---

# Configure access to LLMs

Elastic's [AI features](/explore-analyze/ai-features.md) work with the out-of-the-box Elastic Managed LLMs or with third-party LLMs that you connect through {{infer}} endpoints or connectors.

## Elastic Managed LLMs

:::{include} /solutions/_snippets/elastic-managed-llm.md
:::

## Tested models and performance ratings [tested-models]

While you can connect to a wide range of LLMs, model performance varies by solution and use case. Refer to the following pages for performance information for models Elastic has tested:

* [LLM performance matrix for {{observability}}](/solutions/observability/ai/llm-performance-matrix.md)
* [LLM performance matrix for {{elastic-sec}}](/solutions/security/ai/large-language-model-performance-matrix.md)
* [Recommended models for {{agent-builder}}](/explore-analyze/ai-features/agent-builder/models.md#recommended-models)

:::{note}
Models that do not appear in these resources may still work, but Elastic hasn't tested them for those scenarios. We recommend selecting a model with strong ratings for your intended use case.
:::

## Connect to a third-party or self-managed LLM

:::::{important}
The OpenAI, Amazon Bedrock, Google Gemini, and **AI Connector** connector types are being replaced by {{es}} {{infer}} endpoints and will be removed entirely in {{stack}} 10.0 or in January 2028, whichever comes first. To configure access to an LLM provider, create an {{infer}} endpoint with the `chat_completion` task type. For steps that use your own provider account and API key, refer to [External inference](/explore-analyze/elastic-inference/external.md). To use models that Elastic hosts instead, refer to [Elastic Managed LLMs](kibana://reference/connectors-kibana/elastic-managed-llm.md).

Availability of these connector types depends on your deployment and version:

::::{applies-switch}
:display: list

:::{applies-item} { serverless: deprecated, stack: deprecated 9.6+ }
You can no longer create new connectors of these types by selecting **Create connector** in {{kib}}. Existing connectors and their rule actions continue to work, but the **Connectors** page hides them by default. To show them, open **Display options** and set **Deprecated** to **Show**.
:::

:::{applies-item} stack: deprecated =9.5
These connector types are still available, but deprecated.
:::
::::

:::::

Follow these guides to connect to one or more third-party LLM providers:

* [Azure OpenAI](/explore-analyze/ai-features/llm-guides/connect-to-azure-openai.md)
* [Amazon Bedrock](/explore-analyze/ai-features/llm-guides/connect-to-amazon-bedrock.md)
* [OpenAI](/explore-analyze/ai-features/llm-guides/connect-to-openai.md)
* [Google Vertex](/explore-analyze/ai-features/llm-guides/connect-to-google-vertex.md)
* [Self-managed LLMs](/explore-analyze/ai-features/llm-guides/local-llms-overview.md)


## Preconfigured connectors

```{applies_to}
stack: ga
serverless: unavailable
```

You can also use [preconfigured connectors](kibana://reference/connectors-kibana/pre-configured-connectors.md) to set up third-party LLM connectors by editing the `kibana.yml` file. This lets you enable a connector for multiple spaces at once, without performing setup in the {{kib}} UI for each space.

{applies_to}`stack: deprecated 9.5+` Preconfigured Generative AI connectors are deprecated too. For new setups, use {{infer}} endpoints.

If you use a preconfigured connector for your LLM connector, we recommend adding the `exposeConfig: true` parameter to the `xpack.actions.preconfigured` section of the `kibana.yml` config file. This parameter makes debugging easier by adding configuration information to the debug logs, including which LLM the connector uses.





