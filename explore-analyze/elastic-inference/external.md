---
applies_to:
  stack: ga 9.4+
  serverless:
products:
  - id: kibana
---
# External {{infer}}

You can use your own API keys to integrate with third-party model providers like Amazon Bedrock, Anthropic, Azure AI Studio, Cohere, Google AI, Mistral, OpenAI, Hugging Face, and more.

## Manage your models

{{kib}} provides interfaces for managing external {{infer}} models and endpoints.

:::::{applies-switch}
::::{applies-item} { stack: ga 9.4+, serverless: ga }
Go to the **External {{infer}}** page by using the navigation menu or the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).

:::{image} /explore-analyze/images/kibana-inference-external-ui.png
:alt: External inference UI
:screenshot:
:::

:::{tip}
To access **External {{infer}}**, you need the `Inference Endpoints: all` and `Advanced Settings: read` {{kib}} privileges.
:::
::::
::::{applies-item} stack: ga 9.0-9.3
Go to the **{{infer-cap}} endpoints** page by using the navigation menu or the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).

:::{image} /explore-analyze/images/kibana-inference-endpoints-ui.png
:alt: Inference endpoints UI
:screenshot:
:::
::::
:::::

Available actions include:

- Add endpoints
- View and edit endpoint details
- {applies_to}`serverless: ga` {applies_to}`stack: ga 9.7+` [Test endpoints](#test-inference-endpoint)
- Copy the inference endpoint ID
- Delete endpoints

Alternatively, you can use [{{infer}} APIs]({{es-apis}}group/endpoint-inference).

## Add new {{infer}} endpoint [add-inference-endpoints]

1. Select the **Add endpoint** button.
1. Select a service from the drop down menu.
1. Provide the required configuration details.

   For service-specific information, refer to the relevant API documentation.
   For example, [create a JinaAI inference endpoint]({{es-apis}}operation/operation-inference-put-jinaai).
1. Select **Save** to create the endpoint.

{applies_to}`{ deployment: { self: ga, ece: ga, eck: ga } }` If your model provider uses a TLS certificate signed by a private or internal certificate authority, refer to [Trust a private certificate authority for external {{infer}} endpoints](/explore-analyze/elastic-inference/external-inference-private-ca.md).

## Test an {{infer}} endpoint [test-inference-endpoint]
```{applies_to}
serverless: ga
stack: ga 9.7+
```

After you add or edit an endpoint, you can check that it responds before you rely on it. {{kib}} sends a small sample request to the endpoint and shows the result. Each test is a real request to your model provider and can use tokens or quota.

The **Test endpoint** action appears only if you have the `Inference Endpoints: all` {{kib}} privilege, and only for endpoints with the `chat_completion`, `completion`, `text_embedding`, `embedding`, `sparse_embedding`, or `rerank` task type.

1. From the actions menu in the row of the endpoint you want to check, select **Test endpoint**.
1. In the **Test endpoint** window, select **Test**.

When the endpoint answers, {{kib}} shows that the test succeeded, along with the response code and the query duration. A successful `chat_completion` test shows only the query duration. If the endpoint returns an error or doesn't answer in time, {{kib}} shows that the test failed. To see what the provider returned, or its error message, select **Show raw response**.
