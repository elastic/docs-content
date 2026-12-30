---
description: Control which models power AI features in Kibana, track token usage, turn off streaming for inference endpoints, and install Elastic's documentation for more accurate answers from agents.
applies_to:
  stack: ga 9.2+
  serverless: ga
products:
  - id: kibana
  - id: observability
  - id: security
  - id: cloud-serverless
---

# Manage access to AI features

The **GenAI Settings** and **Feature Settings** pages let you control the list of models available for each AI feature, turn on token usage tracking, install documentation, and more.

## Requirements

- To access **GenAI Settings**, you need the `Actions and connectors: all` or `Actions and connectors: read` [{{kib}} privilege](/deploy-manage/users-roles/cluster-or-deployment-auth/kibana-privileges.md). 
- To access **Feature Settings**, you need the `Inference Endpoints: all` and `Advanced Settings: read` {{kib}} privileges.

To modify the settings, you also need the `Advanced Settings: all` {{kib}} privilege.

## GenAI settings

Go to the **GenAI Settings** page by using the navigation menu or the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).

:::::{applies-switch}

::::{applies-item} serverless: ga
:::{image} /explore-analyze/images/genai-settings.png
:alt: GenAI Settings for Serverless
:screenshot:
:::

The **GenAI Settings** page has the following settings:

- **Chat Experience**: Select whether to use AI Assistant or AI Agent. AI Assistant is deprecated. Use AI Agent. To switch from AI Assistant, refer to [](/explore-analyze/ai-features/ai-chat-experiences/ai-agent-or-ai-assistant.md#switch-between-chat-experiences). {{es}} and {{es}} {{vectordb}} projects don't show this setting. AI Agent is their only chat experience.
- **Token usage tracking**: Turn on tracking of token usage by AI features.
- **Stream inference endpoint responses**: If your LLM provider doesn't support streaming, turn this off so {{kib}} waits for the full response. For details, refer to [Turn off streaming for {{infer}} endpoint responses](#turn-off-inference-streaming).
- **Agent Builder Traces**: Turn collection of Agent Builder conversation traces on or off, install a prebuilt dashboard, and set which content traces capture. For details, refer to [Collect Agent Builder traces](/explore-analyze/ai-features/agent-builder/collect-traces.md).
- **Documentation**: Install Elastic documentation or content from Security labs to improve Agent Builder responses. For details, refer to [Give {{agent-builder}} access to Elastic documentation](#give-agent-builder-access-to-elastic-documentation).
::::
::::{applies-item} stack: ga 9.4+

:::{image} /explore-analyze/images/genai-settings-stack.png
:alt: GenAI Settings for Stack
:screenshot:
:::

The **GenAI Settings** page has the following settings:

- **AI feature visibility**: This button opens the current Space's settings page, where you can specify which features are enabled in your environment, including AI-powered features.
- **Chat Experience**: Select whether to use AI Assistant or AI Agent. AI Assistant is deprecated. Use AI Agent. To switch from AI Assistant, refer to [](/explore-analyze/ai-features/ai-chat-experiences/ai-agent-or-ai-assistant.md#switch-between-chat-experiences).
- **Token usage tracking**: {applies_to}`stack: ga 9.5` Turn on tracking of token usage by AI features.
- **Stream inference endpoint responses**: {applies_to}`stack: ga 9.6+` If your LLM provider doesn't support streaming, turn this off so {{kib}} waits for the full response. For details, refer to [Turn off streaming for {{infer}} endpoint responses](#turn-off-inference-streaming).
- **Agent Builder Traces**: {applies_to}`stack: ga 9.5` Turn collection of Agent Builder conversation traces on or off, install a prebuilt dashboard, and set which content traces capture. For details, refer to [Collect Agent Builder traces](/explore-analyze/ai-features/agent-builder/collect-traces.md).
- **Documentation**: Install Elastic documentation or content from Security labs to improve Agent Builder responses. For details, refer to [Give {{agent-builder}} access to Elastic documentation](#give-agent-builder-access-to-elastic-documentation).
::::
::::{applies-item} stack: ga 9.2-9.3

:::{image} /explore-analyze/images/ai-assistant-settings-page.png
:alt: GenAI Settings page for Stack in 9.2 and 9.3
:::

The **GenAI Settings** page has the following settings:

- **Default AI Connector**: Use this setting to specify which connector is selected by default when you access AI-powered features. For available connectors and tested models, refer to [Configure access to LLMs](/explore-analyze/ai-features/llm-guides/llm-connectors.md). Default setting: **No default connector**.
  - If **No default connector** is selected, AI-powered features will default to the connector that was most recently used in your environment.
  - If an **Elastic Managed LLM** or a custom LLM connector is selected, AI-powered features will default to that connector regardless of which connector was used most recently in your environment.
- **Disallow all other connectors**: When this setting is disabled, whenever you use an AI-powered feature you can select which connector should power it. Enable it to prevent connectors other than the default connector from being used in your space. Default setting: disabled.
- **AI feature visibility**: This button opens the current Space's settings page, where you can specify which features are enabled in your environment, including AI-powered features.
- **Chat Experience**: {applies_to}`stack: preview =9.3` Select whether to use AI Assistant or AI Agent. To switch, refer to [](/explore-analyze/ai-features/ai-chat-experiences/ai-agent-or-ai-assistant.md#switch-between-chat-experiences).
- **AI Assistant visibility**: This setting allows you to choose which AI Assistants are available to use and where. There are several options:
  - **Only in their solutions** (default): The Security AI Assistant appears in {{elastic-sec}}, and the {{obs-ai-assistant}} appears in {{es}} and {{observability}}.
  - **{{obs-ai-assistant}} in other apps**: The {{obs-ai-assistant}} appears throughout {{kib}} regardless of solution. The Security AI Assistant does not appear anywhere.
  - **Security AI Assistant in other apps**: The Security AI Assistant appears throughout {{kib}} regardless of solution. The {{obs-ai-assistant}} does not appear anywhere.
  - **Hide all assistants**: Turns off AI Assistant throughout {{kib}}.
- **Documentation**: {applies_to}`stack: preview =9.3` Install Elastic documentation or content from Security labs to improve Agent Builder responses. This section appears only when the chat experience is AI Agent. For details, refer to [Give {{agent-builder}} access to Elastic documentation](#give-agent-builder-access-to-elastic-documentation).

::::
:::::

### Track token usage across AI features
```{applies_to}
stack: ga 9.5
serverless: ga
```

**Token usage tracking** is off by default. When you turn it on, Elastic records the token counts for each completed request that the AI features in {{kib}} send to an LLM, and makes a managed dashboard available to monitor them.

To start tracking, go to **GenAI Settings** and turn on **Token usage tracking**.

For each request, Elastic records the number of prompt, completion, and total tokens, along with the model, connector, and the feature that made the request.

After you turn on tracking, the managed **[Elastic] Inference Token Usage** dashboard becomes available in the **Dashboards** app. Open it to review usage. It summarizes:

- Total, prompt, and completion tokens, and the total number of requests.
- Token usage over time, broken down by feature.
- Token usage by feature and by model.

:::{image} /explore-analyze/images/inference-token-usage-dashboard.png
:alt: Inference Token Usage dashboard showing token totals, request count, usage over time by feature, and token usage by feature and by model
:screenshot:
:::

:::{tip}
If you open the dashboard right after turning on tracking and its breakdown panels show an error or no data, reload {{kib}} to refresh the dashboard's fields.
:::

For per-response token counts and billing details specific to {{agent-builder}}, refer to [Monitor usage and costs for {{agent-builder}}](/explore-analyze/ai-features/agent-builder/monitor-usage.md).

### Turn off streaming for {{infer}} endpoint responses [turn-off-inference-streaming]
```{applies_to}
serverless: ga
stack: ga 9.6+
```

If your LLM provider doesn't support streaming, you can have {{kib}} wait for the full response from an {{infer}} endpoint instead of receiving it piece by piece as the LLM generates it. By default, {{kib}} streams responses.

To turn off streaming for the current space:

1. Go to **GenAI Settings** by using the navigation menu or the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).
2. Turn off **Stream inference endpoint responses**.
3. Select **Save changes**.

The setting applies to {{infer}} endpoints, including the AI connector, which sends its requests through one. It doesn't affect the OpenAI, Amazon Bedrock, or Google Gemini connectors. If an {{infer}} endpoint's service doesn't support [non-streaming chat completion](/explore-analyze/elastic-inference/inference-api.md#chat-completion-non-streaming), {{kib}} keeps streaming from that endpoint even when the setting is off.

### Give {{agent-builder}} access to Elastic documentation [give-agent-builder-access-to-elastic-documentation]
```{applies_to}
serverless: ga
stack: preview =9.3, ga 9.4+
```

{{agent-builder}} agents can answer questions about Elastic products from the official Elastic documentation once it's installed in {{kib}}. To check, go to **GenAI Settings**. The **Documentation** section should show **Installed** next to **Elastic documentation**.

How the documentation gets installed depends on your version and configuration:

- {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` {{kib}} installs the documentation automatically when it starts, if both of these are true. If the documentation is already installed, {{kib}} updates it instead.
  - [Elastic {{infer-cap}} Service (EIS)](/explore-analyze/elastic-inference/eis.md) is available.
  - **Use AI features** is turned on in **Feature Settings**.
- In earlier versions, or if these conditions aren't met, you need to install the documentation from **GenAI Settings**.

To install the documentation, you need the [**Agent Builder: All** privilege](/explore-analyze/ai-features/agent-builder/permissions.md).

1. Go to **GenAI Settings**.
2. In the **Documentation** section, select **Install** next to **Elastic documentation**.

The install takes a few minutes. When it finishes, the **Documentation** section shows **Installed** next to **Elastic documentation**.

#### Security labs content

Security labs content gives agents access to [Elastic Security Labs](https://www.elastic.co/security-labs) research and threat intelligence. To install it, follow the same steps as for Elastic documentation, and select **Install** next to **Security labs** instead.

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` In {{elastic-sec}}, {{kib}} also installs Security labs content automatically:

- In serverless {{elastic-sec}} projects, when {{kib}} starts, if EIS is available and **Use AI features** is turned on.
- In any {{elastic-sec}} deployment, when a user with the **Agent Builder: All** privilege opens {{elastic-sec}}, **Use AI features** is turned on, and the content isn't installed yet.

## Feature Settings
```{applies_to}
stack: ga 9.4+
serverless: ga
```

Elastic's AI-powered features can use [EIS](/explore-analyze/elastic-inference/eis.md) and [External Inference](/explore-analyze/elastic-inference/external.md) models, as well as your custom [Generative AI connectors](kibana://reference/connectors-kibana/gen-ai-connectors.md).

{applies_to}`stack: deprecated 9.5` {applies_to}`serverless: deprecated` Generative AI connectors are deprecated. Use {{infer}} endpoints for new models.

To control the models used by each feature, go to **Feature Settings** in the main menu or use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).

:::{image} /explore-analyze/images/feature-settings.png
:alt: Feature Settings page in 9.5 and Serverless, showing the Use AI features toggle, the Global model menu, and the Feature specific models toggle
:screenshot:
:::

Available actions include:

- Choose the **Global model**, which features use by default. {applies_to}`stack: ga =9.4` This setting is called **Default model**.
- Add a model to a feature's list of assigned models.
- {applies_to}`serverless: ga` {applies_to}`stack: ga 9.7+` Set how much a model reasons for a feature. For details, refer to [Set the reasoning effort for a model](#set-reasoning-effort).
- Copy the list of assigned models across multiple features.
- Reset all settings to their defaults.
- Turn off feature-specific assigned models, which means all features can use only the default model.

To change the order of precedence of models for each feature, select and drag items in the list.

### Set the reasoning effort for a model [set-reasoning-effort]
```{applies_to}
serverless: ga
stack: ga 9.7+
```

If you want a model to reason more or less for a specific feature, you can set its reasoning effort. If you don't set one, the model uses its own default effort, which varies by model. The effort you set applies only to that feature, so the same model can use a different effort in another one.

This setting is available for [EIS](/explore-analyze/elastic-inference/eis.md) models that support reasoning effort. Other models don't show **Effort** in the **Assigned models** list. Feature sections, and their **Assigned models** lists, appear only when **Feature specific models** is turned on.

To set the effort for a model:

1. In **Feature Settings**, expand the section that contains the feature you want to adjust.
2. If **Use recommended defaults** is turned on for the feature, turn it off, then select **Turn off recommended defaults** to confirm.
3. In the **Assigned models** list, hover over the model and select **Effort**. If the model already has an effort, its row shows that level instead, such as **medium**. Select the level.
4. In the **Reasoning effort** popover, select a level. The popover shows only the levels the model supports. The full set is **none**, **minimal**, **low**, **medium**, **high**, and **xhigh**.

   :::{image} /explore-analyze/images/feature-settings-reasoning-effort.png
   :alt: The Reasoning effort popover open on a model in the Assigned models list of the AI Prompt step, showing the none, low, medium, high, and xhigh levels
   :screenshot:
   :::

5. Select **Save settings**. The model's row shows the level you chose.

To stop customizing the effort for a model, open the **Reasoning effort** popover again, select **Remove effort customization**, and save your settings.

When you copy a feature's assigned models to other features, the efforts you set come with them. To go back to the recommended models and efforts for a feature, turn **Use recommended defaults** back on, select **Reset to default** to confirm, and save your settings.
