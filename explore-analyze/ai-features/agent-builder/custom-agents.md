---
navigation_title: "Custom agents"
description: "Learn how to create and manage custom agents in Agent Builder. Define custom instructions, assign tools, and iterate on agent behavior for specific workflows."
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

# Create and manage custom agents in {{agent-builder}}

Custom agents enable you to create specialized AI assistants tailored to your specific use cases and workflows. Unlike [built-in agents](builtin-agents-reference.md), which are pre-configured by Elastic, custom agents give you full control over instructions, tools, and behavior.

:::{note}
Built-in agents are immutable and cannot be edited. To customize agent behavior, you need to create a custom agent by cloning an agent or creating a new one from scratch.

{applies_to}`stack: ga 9.4+` The **Elastic AI Agent** is an exception: it's created automatically in each space and can be edited directly.
:::

Custom agents are space-aware: they are only available in the [{{kib}} space](/deploy-manage/manage-spaces.md) where they were created. In contrast, built-in agents are available across all spaces.

:::{agent-skill}
:url: https://github.com/elastic/agent-skills@kibana-agent-builder
:::

## Create a custom agent

Follow these steps to create a new custom agent:

::::::{stepper}
:::::{step} Navigate to the Agents page

::::{applies-switch}

:::{applies-item} { stack: ga 9.4+, serverless: ga }

Select **Manage components** at the bottom of the left sidebar, then select **Agents**.

:::{tip}
You can also reach this page from the agent selector: open the selector in the left sidebar and select **New Agent**.
:::

:::

:::{applies-item} { stack: ga =9.3 }

Navigate to **Agents** in the main navigation.

:::

::::

:::::

:::::{step} Create a new agent

Select the **New agent** button to begin creating a new agent.

:::{image} images/new-agent-button.png
:screenshot:
:alt: Select the New agent button to create a new agent
:width: 150px
:::


:::::

:::::{step} Configure essential settings

Configure the essential agent settings in the **Settings** tab:

1. Enter an **Agent ID**, a unique identifier for reference in code.
2. Add **Custom instructions**.<br><br>Custom instructions define the agent's personality and determine how it interacts with users and performs tasks.

    :::{note}
    Agent Builder adds your custom instructions to the system prompt to define the agent's behavior. The system prompt enables core features like visualization and citations.
    :::
3. Set the **Display name** for users.
4. Add a **Display description** to explain the agent's purpose.

:::::

:::::{step} Enable Elastic capabilities (optional)
```{applies_to}
stack: ga 9.4+
```

Optionally enable the **Enable Elastic capabilities** toggle to automatically assign all Elastic-built [tools](tools/builtin-tools-reference.md), [skills](builtin-skills-reference.md), and plugins to your agent. This toggle is disabled by default for custom agents.

{applies_to}`stack: preview 9.6+` {applies_to}`serverless: preview` This toggle doesn't assign [connectors](connectors.md). You assign connectors after you save the agent.

For more information, refer to [Elastic capabilities](agent-builder-agents.md#elastic-capabilities).

:::::

:::::{step} Configure pre-execution workflows (optional)
```{applies_to}
stack: ga 9.4+
serverless: ga
```

Users whose role grants wildcard (`*`) {{kib}} privileges, such as the built-in `superuser` role or the **Admin** role in {{serverless-short}}, can assign workflows that run once after each user message, before the agent makes any calls to the large language model (LLM) in response. Use pre-execution workflows to add or rewrite prompt context, or to stop an agent run before the LLM starts.

For details, refer to [Pre-execution workflows](agents-and-workflows.md#pre-execution-workflows).

:::::

:::::{step} Configure post-execution workflows (optional)
```{applies_to}
stack: ga 9.6+
serverless: ga
```

Users whose role grants wildcard (`*`) {{kib}} privileges, such as the `superuser` role or the **Admin** role in {{serverless-short}}, can assign workflows that run once after the agent finishes responding. For example, use them to audit the exchange or notify a channel. Post-execution workflows can't change or discard the agent's response.

For details, refer to [Post-execution workflows](agents-and-workflows.md#post-execution-workflows).

:::::

:::::{step} Set access control
```{applies_to}
stack: ga 9.4+
serverless: ga
```

Configure **Access control** for your agent in the **Organization** section. Access control determines who can view and edit the agent.

{applies_to}`stack: ga =9.4` This setting is labeled **Visibility**.

New agents default to:

::::{applies-switch}
:display: list

:::{applies-item} { serverless: ga, stack: ga 9.6+ }
**Private**
:::

:::{applies-item} stack: ga 9.4-9.5
**Public**
:::
::::

For what each level means, refer to [Access control settings](#access-control-settings). You can also configure [per-agent access controls](#per-agent-access-controls) for more granular control.

:::::

:::::{step} Configure subagents (optional)
```{applies_to}
stack: ga 9.6+
serverless: ga
```

In the **Subagents** section of the **Settings** tab, select **Enable subagents** to let the agent delegate tasks to other agents. **This agent (self-fork)** is then selected under **Delegable subagents**, so the agent can delegate to a copy of itself. In the same list, select any other agents it can delegate to.

For more information, refer to [Subagents](agent-builder-agents.md#subagents).

:::::

:::::{step} Auto-approve API operations (optional)
```{applies_to}
stack: ga 9.6+
serverless: ga
```

By default, the agent's [`execute_api` tool](tools/builtin-tools-reference.md#http-api-tools) asks for [confirmation](chat.md#confirm-an-api-operation) before each call to an {{es}} or {{kib}} API operation that can change or delete existing data. You can auto-approve selected operations so the agent can call them without asking.

In the **Settings** tab, find **Auto-approved APIs** and select operations under **Elasticsearch APIs** or **Kibana APIs**. Each list shows only operations that require confirmation. Search by identifier or description.

For each service, you can select:

* `*` to approve every such operation on that service.
* A group, such as `indices.*`, to approve every such operation in the group.
* Individual operations, such as `indices.delete`.

Some {{es}} operations, such as `bulk` and `delete_by_query`, don't belong to a group. To approve them, select them individually or select `*`.

The approval applies to every run of the agent and to the subagents it starts, including runs where no one can respond to a prompt, such as [workflow `ai.agent` steps](/explore-analyze/workflows/steps/ai-steps.md#ai-agent). Approve only the operations the agent needs: a group such as `indices.*` includes deleting indices.

Only the owner, a user with **Manager** access, or an administrator can change the auto-approved APIs. For the **Elastic AI Agent**, only an administrator can change them.

To change the auto-approved APIs of an existing agent, you can also select **Edit agent settings** on the agent's **Overview** page. To set them with the [Agents API](kibana-api.md#agents-apis), use `configuration.approvals.auto_approved_apis`, with an `elasticsearch` list and a `kibana` list of operations, groups, or `*`.

:::::

:::::{step} Assign tools

Switch to the **Tools** tab to assign [tools](tools.md) to your agent.

Select the combination of built-in and custom tools available to the agent, based on your use case.

{applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` You can only assign existing tools on this tab. To create a tool for this agent, save the agent first, then follow [Create and attach a tool](tools/custom-tools.md#create-and-attach-a-tool).

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` You don't need to assign the [HTTP API tools](tools/builtin-tools-reference.md#http-api-tools). Every agent has them automatically.

:::::

:::::{step} Assign skills (optional)
```{applies_to}
stack: ga 9.4+
```

Switch to the **Skills** tab to assign skills to your agent. Skills are reusable instruction sets that give the agent specialized expertise for particular types of tasks.

You can assign skills that already exist in your deployment's skill library—you create and manage those from [**Manage components**](chat.md#manage-components) > **Skills**—or you can create new skills inline from this tab. For an overview of skills, built-in versus custom skills, and APIs, refer to [Skills in {{agent-builder}}](skills.md).

:::::

:::::{step} Assign plugins (optional)
```{applies_to}
stack: preview 9.4+
serverless: preview
```

Switch to the **Plugins** tab to assign plugins to your agent. Each plugin bundles a set of related skills into a single install. Before you can assign a plugin, install it from the global **Plugins** page in **Manage components**.
For more information, refer to [Plugins in {{agent-builder}}](plugins.md).

:::{note}
The **Plugins** option is hidden until you turn on the `agentBuilder:experimentalFeatures` [advanced setting](get-started.md#enable-experimental-features-optional) in {{kib}}.
:::

:::::

:::::{step} Customize appearance (optional)

Optionally customize the agent's appearance and organization:

- Add **Labels** to organize your agents.
- Select an **Avatar color** and **Avatar symbol** to help visually distinguish the agent.

:::::

:::::{step} Save your changes

Select **Save** to create your agent, or **Save and chat** to create the agent and immediately begin a conversation with it.

:::{image} images/save-and-chat-buttons.png
:screenshot:
:alt: Save and Save and chat buttons
:width: 270px
:::

:::::

:::::{step} Assign connectors (optional)
```{applies_to}
stack: preview 9.6+
serverless: preview
```

New agents start with no connectors. To let your agent reach external systems, assign connectors after you save the agent: select the agent, select **Customize** → **Connectors** in the left sidebar, and then select **Add connector**.

If you left **Enable Elastic capabilities** off, also assign the built-in `connector-discovery` skill on the agent's **Skills** page. Without it, the agent can't find its connectors.

For more information, refer to [Assign connectors to an agent](connectors.md#assign-connectors-to-an-agent).

:::::
::::::

## Manage custom agents

From the **Agents** page, you can perform various actions on custom agents:

- **Chat**: Start a conversation with the agent.
- **Edit**: Modify the agent's settings, instructions, tools, or appearance.
- **Clone**: Create a copy of the agent as a starting point for a new agent.
- **Delete**: Remove the agent from your workspace.
- {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` **Set as space default**: Make the agent the [space default agent](agent-builder-agents.md#space-default-agent). You need the **Create and edit agents** privilege. This action isn't available for hidden agents.

The actions menu for a custom agent includes these options, plus **Manage access** {applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` for agents whose access you can change:

:::{image} images/chat-edit-clone-delete.png
:screenshot:
:alt: Actions menu for an agent showing Chat, Edit, Clone, Manage access, Set as space default, and Delete
:width: 130px
:::

:::{note}
These management options apply only to custom agents and, {applies_to}`stack: ga 9.4+`, the Elastic AI Agent. Other built-in agents can only be chatted with or cloned, not edited or deleted.
:::

## Access control settings [access-control-settings]

```{applies_to}
stack: ga 9.4+
serverless: ga
```

Control who can view and edit your agent by configuring its access control level. To change the level, edit the agent and go to the **Organization** section.

{applies_to}`stack: ga =9.4` This setting is labeled **Visibility**.

Throughout this section, the owner is the user who created the agent, and an administrator is a user whose role grants wildcard (`*`) privileges, such as the built-in `superuser` role. {{agent-builder}} privileges alone, including the privilege to manage agents in a space, don't make a user an administrator.

Every agent has one of three access control levels:

**Public**
:   Anyone can view and edit.

**Shared**
:   Anyone can view. Only the owner or an administrator can edit.

    {applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` Users you grant access to can also edit.

**Private**
:   Only the owner or an administrator can view and edit.

    {applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` Users you grant access to can also view it, and edit it if you give them **Editor** or **Manager**.

    {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` A **Private** agent can't be the [space default agent](agent-builder-agents.md#space-default-agent).

:::{image} images/agent-access-control-levels.png
:screenshot:
:alt: The open Access control menu with Private selected, beside a panel describing each level.
:width: 700px
:::

Whatever the level, only the owner or an administrator can change it. For everyone else, the setting is read-only.

{applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` A user you give **Manager** access can also change the level.

Who can delete an agent:

::::{applies-switch}

:::{applies-item} { stack: ga 9.5+, serverless: ga }
The owner, an administrator, or a user you give **Manager** access. Being able to edit a **Public** agent doesn't include deleting it.
:::

:::{applies-item} { stack: ga =9.4 }
Anyone who can edit the agent, which on a **Public** agent means anyone.
:::

::::

To grant access to individual users, refer to [Per-agent access controls](#per-agent-access-controls).

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` The new default applies to new agents only. Agents that already exist keep the level they have, and agents created before access control existed are **Public**.

Most built-in agents don't have an access control level at all. They're always available to everyone who can use {{agent-builder}}. The **Elastic AI Agent** is the exception: it does have a level, which is always **Public** and can't be changed, even by an administrator.

### Per-agent access controls

```{applies_to}
stack: ga 9.5+
serverless: ga
```

In addition to the three access control levels, you can grant individual users access to a specific agent. Use this when the agent's access control level is too broad or too narrow for a particular user.

To configure per-agent access controls:

1. Edit the agent and go to the **Organization** section. You can also select **Manage access** for the agent on the **Agents** page.
2. Select an access control level.
3. Add individual users and assign each one an access level.

Each user you add gets one of three access levels. These are separate from the agent's access control level, which applies to everyone in the space:

**User**
:   Can find, view, and run the agent.

**Editor**
:   Everything a **User** can do, plus editing the agent's configuration, except its {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` [auto-approved APIs](#auto-approve-api-operations-optional).

**Manager**
:   Everything an **Editor** can do, plus deleting the agent and managing who has access to it.

Adding a user can only increase their access, never reduce it: they get whichever grants more, the level you assign or the agent's access control level. For example, you can set an agent to **Private** and then give one colleague **Editor** access.

You can grant per-agent access at any access control level, including **Public**. What changes is which levels you can assign: on **Public** and **Shared** agents, **User** isn't offered, because anyone in the space can already find and run the agent.

## Best practices for custom agents

When creating custom agents, follow these best practices to ensure optimal performance and usability:

### Instructions

1. **Be specific and clear**: Write instructions that clearly define the agent's role and capabilities.
2. **Define boundaries**: Specify what the agent should and shouldn't do to prevent unexpected behavior.
3. **Include examples**: Provide examples of how the agent should respond to common queries.
4. **Keep it focused**: Agents with narrow, well-defined purposes typically perform better than generalist agents.

### Tool selection

1. **Assign relevant tools only**: Limit tools to those directly related to the agent's purpose.
2. **Fewer is better**: Too many tools can confuse the agent's decision-making process.
3. **Test tool combinations**: Verify that the selected tools work well together for your use case.

### Naming and organization

1. **Use descriptive names**: Choose names that clearly convey the agent's purpose.
2. **Write meaningful descriptions**: Help users understand when to use each agent.
3. **Apply labels consistently**: Use labels to organize agents by team, use case, or department.
4. **Choose distinctive avatars**: Select unique colors and symbols to make agents easily recognizable.

### Testing and iteration

1. **Test thoroughly**: Verify the agent works correctly with various queries before deploying.
2. **Iterate based on feedback**: Refine instructions and tool assignments based on actual usage.
3. **Monitor performance**: Track how well the agent addresses user needs and adjust as necessary.

## Agents API

The Agents API enables programmatic management of custom agents.

For an overview of agent API operations, refer to [Agents API](kibana-api.md#agents-apis).

For the complete API reference, refer to the [Kibana API reference]({{kib-apis}}operation/operation-get-agent-builder-agents).

## Related pages

- [Agents overview](agent-builder-agents.md)
- [](prompt-engineering.md)
- [Built-in agents reference](builtin-agents-reference.md)
- [Tools](tools.md)
- [Skills in {{agent-builder}}](skills.md)
- [Skill creation guidelines](skill-creation-guidelines.md)
- [Plugins in {{agent-builder}}](plugins.md)
- [Connectors in {{agent-builder}}](connectors.md)
