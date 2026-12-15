---
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/apm-agent-explorer.html
applies_to:
  stack: ga
  serverless:
    observability: ga
products:
  - id: observability
  - id: apm
---

# APM Agent explorer [apm-agent-explorer]

::::{important}
This functionality is in beta and is subject to change. The design and code is less mature than official GA features and is being provided as-is with no warranties. Beta features are not subject to the support SLA of official GA features.
::::

APM agent explorer provides a centralized panel to identify APM agent deployment details, like service name, environment, instances, and agent name, version, and documentation.

:::{image} /solutions/images/observability-apm-agent-explorer.png
:alt: APM agent explorer
:screenshot:
:::

Select an APM agent to expand it and view the details of each agent instance.

:::{image} /solutions/images/observability-apm-agent-explorer-flyout.png
:alt: APM agent explorer flyout
:screenshot:
:::

## Enable {{product.apm}} Labs [apm-labs]
```{applies_to}
stack: removed 9.1
```

{{product.apm}} Labs lets you try out technical preview features, including the agent explorer.

To enable {{product.apm}} Labs, go to **Applications** → **Settings** → **General settings** and toggle **Enable labs button in {{product.apm}}**. Select **Save changes** and refresh the page.

After enabling {{product.apm}} Labs, select **Labs** in the toolbar to see the available technical preview features.

