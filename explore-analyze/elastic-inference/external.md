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
- View endpoint details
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

## Edit an {{infer}} endpoint [edit-inference-endpoint]

You can update an existing endpoint, for example to replace an API key, without deleting it and creating a new one. What {{kib}} saves when you select **Save** depends on your version:

- {applies_to}`serverless: ga` {applies_to}`stack: ga 9.7+` {{kib}} saves your changes to every setting and secret that the service lets you update. If you clear a text field, {{kib}} keeps the saved value. If you clear a list, such as **OAuth2 Scopes**, {{kib}} empties the saved list.
- {applies_to}`stack: ga 9.0-9.6` {{kib}} saves only a new API key and changes to the allocation settings. It doesn't save other changes, but it still shows the **Inference endpoint updated successfully** message.

To edit an endpoint:

1. In the row of the endpoint, select **Edit endpoint**. In {{stack}} 9.0 to 9.5, select **View endpoint** instead. A flyout opens with the settings of the endpoint.
1. Change the settings you need.

   You can't edit settings that are fixed when you create the endpoint, such as the endpoint ID and the service. Secrets, such as API keys, start empty. If you leave a secret empty, {{kib}} keeps the secret that's saved.
1. Select **Save**. {{kib}} closes the flyout and shows **Inference endpoint updated successfully**.
