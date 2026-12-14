---
navigation_title: "Chat"
description: "Learn how to chat with AI agents in Agent Builder, inspect reasoning steps, and manage conversation history through the UI or API."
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

# Chat with {{agent-builder}} agents

**Agent Chat** is the chat interface for natural language conversations with your [agents](agent-builder-agents.md).

The chat GUI and programmatic interfaces enable real-time communication where you can ask questions, request data analysis, and receive immediate responses from your configured agents.

:::{note}
The chat UI is available in both standalone and flyout modes. For more information, refer to [Chat UI modes](standalone-and-flyout-modes.md).
:::

## Get started

:::{tip}
Refer to the [getting started](get-started.md) guide if you need to enable the feature and ingest some data.
:::

Find **Agents** in the navigation menu to begin chatting.
You can also search for **Agent Builder** in the [global search bar](/explore-analyze/find-and-organize/find-apps-and-objects.md).

This takes you to the chat GUI:

:::{image} images/agent-builder-chat-UI-get-started.png
:screenshot:
:alt: Annotated screenshot of the Agent Chat GUI with numbered callouts highlighting the chat input (1), agent selector (2), model selector (3), chats panel (4), options menu (5), customize accordion (6), and manage components link (7)
:::

1. [Chat input area](#start-a-chat-and-select-an-agent)
2. [Agent selector](#select-a-different-agent)
3. [Model selector](#select-a-different-model)
4. [Chats (conversation history)](#find-conversation-history)
5. [Options menu](#access-key-actions)
6. [Customize accordion](#customize-your-agent)
7. [Manage components link](#manage-components)

## Agent Chat GUI

### Start a chat and select an agent

Use the text input area to chat with an agent in real time. Check the agent selector to see which agent is active. To switch agents, refer to [Select a different agent](#select-a-different-agent).

:::{image} images/agent-builder-chat-input.png
:screenshot:
:alt: Text input area for chatting with agents
:width: 650px
:::

:::{note}
Conversations with agents consume tokens. To understand how usage is calculated, refer to [Token usage in Elastic Agent Builder](monitor-usage.md).
:::

#### Message length limit

```{applies_to}
stack: ga 9.6+
serverless: ga
```

You can send up to 100,000 characters in a single message. If your message is longer, the chat input shows a "Message is too long" warning with the current character count, and you can't send the message until you shorten it. Each [attached file](#agent-builder-attach-files) and [slash command](skills.md#how-skills-are-invoked) adds a short text reference to the count, such as the file name or skill ID, so the count can be slightly higher than the visible text. The file itself doesn't count toward the limit.

#### Select a different agent

```{applies_to}
stack: ga 9.3+
```

Use the agent selector to switch agents, to navigate to the agent management section, or to create a new agent. An agent's behavior is defined by its custom instructions and available tools. Switch agents when you need different capabilities for your tasks.

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` [Hidden agents](agent-builder-agents.md#hidden-agents) aren't listed in the agent selector, even when you turn on **Show hidden agents** on the **Agents** page. If you start a chat with a hidden agent, for example from the **Agents** page, the selector still shows it as the current agent.

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` If the space has a [space default agent](agent-builder-agents.md#space-default-agent) and you don't have the privilege to create and edit agents, the agent selector lists only that agent, as long as you can view it.

:::{image} images/agent-builder-agent-selector.png
:screenshot:
:alt: Agent selector dropdown showing available agents with options to create or manage agents
:width: 650px
:::

#### Select a different model

```{applies_to}
stack: ga 9.3+
```

Use the model selector to switch the underlying [model](models.md) the agent uses to generate responses. Switch models to prioritize faster responses, lower costs, or more complex reasoning, depending on your use case.

The following screenshot shows the model selector in the chat interface.

:::{image} images/model-selector.png
:alt: Model selector dropdown showing recommended and other available models
:width: 650px
:screenshot:
:::

### Attach files to a message [agent-builder-attach-files]

```{applies_to}
stack: ga 9.6+
serverless: ga
```

Attach files to a message to give the agent more context. You can attach:

- Images, such as a screenshot, a photo, or a diagram.
- {applies_to}`stack: ga 9.7+` Documents: PDF, Markdown, plain text, and CSV files.

To attach a file, do one of the following:

- Copy the file to your clipboard, then press {kbd}`ctrl|cmd+v` in the chat input.
- {applies_to}`stack: ga 9.7+` Drag the file onto the chat input and drop it.
- {applies_to}`stack: ga 9.7+` Select the **Attach files** icon {icon}`plus` below the chat input, then select one or more files.

A chip with the file name appears in the message text, and a thumbnail appears above the message text. For a document, the thumbnail shows a document icon and the file type, such as `PDF` or `CSV`. Wait for all files to finish uploading before you submit the message. You can't submit it while an upload is in progress.

The following example shows an image attached to a message, ready to send:

:::{image} images/agent-builder-image-attachment.png
:alt: Chat input with an image thumbnail above the message text, followed by an image.png file chip, with the model selector and send button below
:width: 650px
:screenshot:
:::

To remove a file before you submit the message, hover over its thumbnail and select the **Remove attachment** icon {icon}`cross`, or delete the file's chip from the message text.

After you submit the message, the file appears in the conversation history. In later messages, the agent can look at the file again if it needs to.

You can't attach files while the agent is responding.

#### How the agent reads documents [agent-builder-attach-documents]

```{applies_to}
stack: ga 9.7+
serverless: ga
```

The agent reads the text of a document, not the file itself:

- **Markdown, plain text, and CSV files**: {{agent-builder}} reads the text in your browser when you attach the file.
- {applies_to}`stack: preview 9.7+` {applies_to}`serverless: preview` **PDF files**: {{agent-builder}} uploads the file when you attach it, and extracts its text after you submit the message. Extracting the text can take up to about 90 seconds for each PDF before the agent starts to respond.

#### Requirements and limits [agent-builder-attach-limits]

For images:

- The selected [model](models.md) must support image input. {{agent-builder}} doesn't check this before sending. If the model doesn't support images, the agent might fail partway through its response, or ignore the image without saying so.
- You can attach up to 10 images to a single message.
- Each image must be a PNG or JPEG file no larger than 3.5 MB.

For documents {applies_to}`stack: ga 9.7+`:

- {applies_to}`stack: preview 9.7+` {applies_to}`serverless: preview` Reading a PDF requires an {{infer}} endpoint for the `document_extraction` task type, such as the preconfigured `.jina-reader` endpoint on the [Elastic {{infer-cap}} Service (EIS)](/explore-analyze/elastic-inference/eis.md#document-extraction-on-eis). If no such endpoint is available, you can't attach PDF files. Markdown, plain text, and CSV files don't need an endpoint.
- You can attach up to 10 documents to a single message.
- Each PDF file must be no larger than 10 MB. Each Markdown, plain text, or CSV file must be no larger than 256 KB.
- Markdown, plain text, and CSV files must use UTF-8 encoding. For example, to export a CSV file from Microsoft Excel, save it as **CSV UTF-8**.
- The text of each document must be no longer than 60,000 characters, roughly 10 to 15 pages of dense text.
- {applies_to}`stack: preview 9.7+` {applies_to}`serverless: preview` {{agent-builder}} can't read text from scanned PDFs, where each page is an image.

### Chat with data from multiple projects [agent-builder-cps-scope]
```{applies_to}
stack: unavailable
serverless: ga
```

  When your projects are [linked](/deploy-manage/cross-project-search-config/cps-config-link-and-manage.md) through [{{cps}} ({{cps-init}})](/explore-analyze/cross-project-search.md), an agent searches the projects selected in the [{{cps-init}} scope selector](/explore-analyze/cross-project-search/cross-project-search-manage-scope.md#cps-in-kibana) in the header.

  You can change the selector at any time. Each new message uses the current selection. Earlier messages in the conversation keep the results they already returned.

### Options menu [access-key-actions]

```{applies_to}
stack: ga 9.3+
serverless: ga
```

Click the three-dot menu icon in the top-right corner to access additional options.

:::{image} images/more-actions.png
:screenshot:
:alt: Three-dot menu icon for additional options
:width: 150px
:::

:::::{applies-switch}

::::{applies-item} stack: ga 9.4-9.5

The options menu provides access to:

- **Agent details**: View information about the currently selected agent.
- **GenAI Settings**: Open the global GenAI settings page to configure default connectors and other AI settings. Refer to [](/explore-analyze/ai-features/manage-access-to-ai-assistant.md).

In [sidebar mode](standalone-and-flyout-modes.md#sidebar-mode), the menu also includes **Open in full screen**. The following image shows the options menu in standalone mode:

:::{image} images/more-actions-menu-options-9.4.png
:screenshot:
:alt: Options menu showing Agent details and GenAI Settings
:width: 250px
:::

::::

::::{applies-item} stack: ga 9.6+

The options menu provides access to:

- **Agent details**: View information about the currently selected agent.
- **GenAI Settings**: Open the global GenAI settings page to configure default connectors and other AI settings. Refer to [](/explore-analyze/ai-features/manage-access-to-ai-assistant.md).
- **Download conversation**: Save the conversation as a JSON file.
  - **File name**: {{kib}} lowercases the conversation title, replaces each run of characters other than letters and numbers with a single hyphen, removes leading and trailing hyphens, and adds `.json`. For example, `New conversation` becomes `new-conversation.json`.
  - **Contents**: A `conversation` object with the conversation `id`, `agent_id`, title, rounds, and the rest of the saved conversation.
  - **Availability**: Unavailable until the saved conversation has loaded. While the agent responds, the file contains the last saved conversation and can omit the round in progress.
- **Load trace from file**: Open a saved trace in the [trace flyout](#view-traces). Refer to [Load a trace from a file](#load-a-trace-from-a-file).

In [sidebar mode](standalone-and-flyout-modes.md#sidebar-mode), the menu also includes **Open in full screen**. The following image shows the sidebar mode menu:

:::{image} images/more-actions-menu-options-9.6-sidebar.png
:screenshot:
:alt: Options menu in sidebar mode showing Agent details, Open in full screen, GenAI Settings, Download conversation, and Load trace from file
:width: 250px
:::

In [standalone mode](standalone-and-flyout-modes.md#standalone-mode), the options menu in the conversation header includes only **Download conversation** and **Load trace from file**. Open agent details from **Overview** in the [**Customize**](#customize-your-agent) accordion. The following image shows the standalone mode menu:

:::{image} images/more-actions-menu-options-9.6-standalone.png
:screenshot:
:alt: Options menu in standalone mode showing Download conversation and Load trace from file
:width: 250px
:::

::::

::::{applies-item} serverless: ga

In [standalone mode](standalone-and-flyout-modes.md#standalone-mode), the options menu in the conversation header provides access to the following actions:

- **Chat details**: View the conversation's title, author, creation and last edited times, visibility, members, and type.
- **Activity log**: View a timeline of events, such as when the chat was created and when its title changed.
- **Download chat**: Save the conversation as a JSON file named after the conversation title.
- **Delete**: Permanently delete the conversation after you confirm. You can't undo this action.
- **Feedback**: Open a form to send feedback about the chat.

The following image shows the standalone mode menu:

:::{image} images/more-actions-menu-options-serverless.png
:screenshot:
:alt: Options menu in standalone mode showing Chat details, Activity log, Download chat, Delete, and Feedback
:width: 250px
:::

In [sidebar mode](standalone-and-flyout-modes.md#sidebar-mode), the options menu provides access to **Agent details**, **Open in full screen**, **GenAI Settings**, and **Download conversation**. {{serverless-short}} doesn't include **Load trace from file**.

::::

::::{applies-item} { stack: ga =9.3 }

This menu provides links to key actions and management pages, including agent management, tool management, agent editing, and duplication. The following image shows the options menu:

:::{image} images/more-actions-menu-options.png
:screenshot:
:alt: Options menu showing agent management, tool management, agent editing, and duplication
:width: 250px
:::

::::

:::::

:::{tip}
:applies_to: { stack: ga 9.4+, serverless: ga }

To manage agents and tools, use the [**Manage components**](#manage-components) link at the bottom of the left sidebar, or the [**Customize**](#customize-your-agent) accordion to configure the current agent.
:::

### Find conversation history

Use the chat history panel to access previous conversations.

:::{image} images/agent-builder-chat-history.png
:screenshot:
:alt: Search chats panel with search field and conversation list
:width: 450px
:::

### Pin conversations
```{applies_to}
stack: ga 9.6+
serverless: ga
```

Pin conversations that you want to access quickly. Pinned conversations appear in the **Pinned** section above **Chats** and remain pinned after you reload the page.

You can pin or unpin a conversation in either of the following ways:

- Drag the conversation from **Chats** to **Pinned** to pin it. Drag it back to **Chats** to unpin it.
- Click the **Open conversation menu** icon {icon}`boxes_vertical`, then select **Pin** or **Unpin**.

:::{image} images/pinned-conversations.gif
:screenshot:
:alt: Animated Agent Builder sidebar showing a conversation dragged from Chats to Pinned and the Unpin action in the conversation menu
:width: 450px
:::

### Share a conversation [share-a-conversation]
```{applies_to}
stack: ga 9.6+
serverless: ga
```

Conversations are private to you by default. As the owner of a conversation, you can share it with specific users or make it public. Users you share a conversation with can read its full history and continue it. For details about who can do what, refer to [Conversation access control](permissions.md#conversation-access-control).

You can share a conversation in standalone mode only. The sharing button doesn't appear in [sidebar mode](standalone-and-flyout-modes.md#sidebar-mode).

To share a conversation:

1. Open the conversation. The sharing button appears after you send the first message.
2. In the conversation header, click the sharing button. It shows the {icon}`users` icon and the number of users with access, including you.
3. Under **General access**, select **Restricted** (the default) to share with specific users, or **Public** to share with any user who can access the conversation's agent.
4. If you selected **Restricted**, enter a name in the **Search for users to add** field, then select a user. The user appears under **Current members**, listed alphabetically after you, the **Author**.

Your changes save immediately. If a change fails, the popover shows the error "Failed to update sharing settings" and reverts the change.

The user search includes users who can log in to the current space, but a member can open the conversation only if they can also access its agent. You can't add users who have never logged in to {{kib}}.

{applies_to}`serverless: unavailable` Service accounts don't appear in this search. To add one as a member, use the API as described in [Service accounts in conversations](permissions.md#service-account-conversations). A service account that is only a member doesn't appear under **Current members** or **Participants**, but the user count on the sharing button includes it. A service account that owns the conversation appears as the author. To remove it, update the access control with the API or switch the conversation to **Public**.

To remove a member, click the **Remove member** icon {icon}`cross` next to their name. Switching to **Public** removes all members, and switching back to **Restricted** doesn't restore them.

When a conversation is public, the sharing button shows the {icon}`globe` icon and **Public**.

The following example shows a restricted conversation shared with two users:

:::{image} images/agent-builder-share-conversation.png
:screenshot:
:alt: Sharing popover with General access set to Restricted, the owner listed as Author, and two members under Current members
:width: 450px
:::

#### Conversations shared with you

Conversations shared with you appear in the chat history panel with your own conversations, along with public conversations for agents you can access. The panel lists conversations for the selected agent only, so select the conversation's agent to find it. You can read the full history and send new messages.

Only the owner can add or remove members, change the access mode, rename the conversation, or delete it. A user whose role grants all {{kib}} application privileges, such as the `superuser` role or the **Admin** role in {{serverless-short}}, can also rename or delete a public conversation they don't own. This doesn't give them access to private conversations. Like any other user, they can open a private conversation only if they own it or it's shared with them.

To view a conversation's details, click its title in the conversation header. **Visibility** shows **Private** if only the owner can access the conversation, **Restricted** if it's shared with specific users, or **Public** if any user who can access the agent can open it. In the sharing popover, both **Private** and **Restricted** conversations appear under **Restricted**, which the API calls `private`.

For a restricted conversation, click the sharing button to view the **Participants** list. Public conversations that you don't own don't show a sharing button. The following example shows the **Participants** list as a member sees it:

:::{image} images/agent-builder-conversation-participants.png
:screenshot:
:alt: Participants popover showing the conversation owner labeled Author and the other members
:width: 450px
:::

#### Post without running the agent

In a shared or public conversation, you can post a message for the other participants without asking the agent to respond. In the chat input, click **Include agent**, select **Skip agent**, then send your message. While **Skip agent** is selected, the input shows **Leaving a post to the team** and the model selector doesn't appear. The agent doesn't respond, but your message is saved to the conversation and included in the agent's context the next time it runs.

The selector appears only in shared and public conversations, for everyone who can open them. Your choice applies only to the current conversation. If a conversation stops being shared, new messages run the agent again.

The following example shows the chat input with **Skip agent** selected:

:::{image} images/agent-builder-skip-agent.png
:screenshot:
:alt: Chat input with Skip agent selected and the Leaving a post to the team header
:width: 650px
:::

#### Updates from other participants

An open shared or public conversation refreshes about every five seconds, so messages from other participants appear shortly after they're sent, not instantly. It doesn't refresh while the browser tab is in the background.

The chat history panel doesn't refresh on a timer. A conversation that someone shares with you appears the next time the list refreshes, for example when you return to the browser tab or reload the page.

#### Messages from a service account [messages-from-a-service-account]

```{applies_to}
stack: ga 9.6+
serverless: unavailable
```

Scripts and other programmatic clients can post to a conversation as a [service account](permissions.md#service-accounts) through the [{{kib}} API](kibana-api.md#chat-as-a-service-account). By default, Agent Chat shows these messages with the account username, such as `kibana/automation`, instead of a person's name. A workflow that runs as a service account can set `author_name` on an [`ai.agent`](/explore-analyze/workflows/steps/ai-steps.md#ai-agent) or [`ai.conversation.add_user_message`](/explore-analyze/workflows/steps/ai-steps.md#ai-conversation-add-user-message) step to show a different name, such as the workflow name.

If the service account created the conversation, **Author** in the conversation details shows the account username.

### Track conversation status
```{applies_to}
stack: ga 9.5+
serverless: ga
```

The chat history panel shows the status of each conversation at a glance, so you can keep track of what your agents are doing across conversations:

| Icon | Status | Meaning |
|------|--------|---------|
| ![In progress spinner](images/agent-builder-status-in-progress.svg "=20x20") | **In progress** | The agent is generating a response. |
| ![Awaiting your input icon](images/agent-builder-status-awaiting.svg "=20x20") | **Awaiting your input** | The agent paused and needs you to respond before it can continue, for example to answer a [human-in-the-loop prompt](#human-in-the-loop-prompts). |
| ![Unread icon](images/agent-builder-status-unread.svg "=20x20") | **Unread** | The agent finished responding in a conversation you weren't viewing.<br>{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` Each user has their own read status. In a [shared or public conversation](#share-a-conversation), any new message, including one posted with **Skip agent**, marks the conversation as unread for everyone who can open it and isn't viewing it. |
| ![Error icon](images/agent-builder-status-error.svg "=20x20") | **Error** {applies_to}`stack: ga =9.5, removed 9.6+` {applies_to}`serverless: removed` | The agent stopped because of an error. |

For example, the following chat history panel shows one conversation in progress and another with unread activity:

:::{image} images/agent-builder-conversation-status.png
:screenshot:
:alt: Chat history panel showing conversation status indicators, including In progress and Unread
:width: 450px
:::

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` There's no status for stopped or failed responses. If a response stops or fails in a conversation you aren't viewing, that conversation shows as **Unread**, like any other new activity. To see the stopped response or the error, open the conversation. For more information, refer to [Stopped and failed responses](#stopped-and-failed-responses).

Opening a conversation marks it as read. To change the read status of a conversation:

1. In the chat history panel, hover over the conversation and select the **Open conversation menu** icon {icon}`boxes_vertical`.
2. Select **Mark as read** or **Mark as unread**. The menu shows **Mark as read** when the conversation is unread, and **Mark as unread** otherwise.

If you mark the conversation you're viewing as unread, it switches back to read right away, or as soon as the agent finishes responding. To keep a conversation unread, open a different conversation first, then mark it as unread.

Conversations run independently, so you can work in several at the same time: start an agent in one conversation, switch to another while the first keeps working, and come back later without interrupting either one. New conversations appear in the panel as soon as you start them, before the agent finishes its first response.

#### Where the agent's progress appears

The agent's progress appears only in the chat where you sent the message or answered a [human-in-the-loop prompt](#human-in-the-loop-prompts), and only while that chat stays open. The agent keeps working if you reload the page, close the sidebar, or open the conversation in another browser tab or in the other [chat mode](standalone-and-flyout-modes.md). In those cases, the conversation doesn't show **In progress** and doesn't update while the agent works. After the agent finishes, its steps and response appear when you switch back to that browser tab, reopen the conversation, or reload the page.

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` The agent also keeps working without showing progress if you go to another app from standalone mode. After the agent finishes, its steps and response appear the next time you interact with the conversation, for example, when you reopen the sidebar, come back from another app, or select another conversation and return. In a [shared or public conversation](#share-a-conversation), the conversation also updates automatically a few seconds after the agent finishes, in any browser tab.

### Conversation templates [conversation-templates]

```{applies_to}
stack: preview 9.6+
serverless: preview
```

A conversation can be created from a built-in template. A template defines the structured metadata that the conversation stores, such as its status, severity, and assignees. The conversation shows the template name next to its title. You can’t create or edit templates, or switch a conversation to a different template.

You don’t usually create these conversations yourself. Features such as [{{alertzero}}](/solutions/security/alertzero/index.md) create them and use the template to keep track of their work. Workflows can also create them.

In standalone mode, select **Chat info** in the header of a templated conversation to open a flyout with the details that the template defines, such as the summary and proposed actions. **Chat info** doesn't appear in [sidebar mode](/explore-analyze/ai-features/agent-builder/standalone-and-flyout-modes.md#sidebar-mode). To copy a link that opens the conversation with **Chat info** open, select the **Copy link** icon {icon}`link`.

What you can change in **Chat info** depends on your privileges. For details, refer to the documentation for the feature that created the conversation. To create templated conversations, or to read and update their metadata from a workflow, refer to [Conversation metadata steps](/explore-analyze/workflows/steps/ai-steps.md#ai-conversation-metadata-steps).


### Inspect tool calls and reasoning

::::{note}
:applies_to: { stack: ga 9.5+, serverless: ga }

Inline reasoning events replace the [Reasoning panel](glossary.md#reasoning-panel).
::::

The agent runs tools in a loop until it achieves its goal or [exceeds the maximum conversation length](limitations-known-issues.md#conversation-length-exceeded).

{applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` Agent responses show reasoning, tool calls, and the final response inline as a single sequence. Events appear in the order they happen, so you can follow how the agent handles your request in context.

Tool call events show whether a tool is still running or has returned a response. How you inspect tool calls and reasoning depends on your version:

:::::{applies-switch}

::::{applies-item} { stack: ga 9.6+, serverless: ga }

Each tool call shows the tool ID followed by its status: **running…**, **ran**, or **stopped** if the response [stopped or failed](#stopped-and-failed-responses) before the tool returned. A tool call that returned an error appears in red.

When the agent runs two or more tools in a row, the chat groups them under a label such as **3 tools ran**. Groups are collapsed by default. Expand a group to see its tool calls.

Select a tool call to open a flyout with its details. The flyout title shows the tool ID, and the flyout has the following sections:

- **Parameters**: The parameters the agent sent to the tool.
- **Execution**: Progress messages that the tool reported while it ran. This section appears only for tools that report progress and for sub-agent calls.
- **Result**: The tool's response, including any error. This section appears after the tool returns.

For example, the following flyout shows the details of a `platform.core.search` tool call:

:::{image} images/agent-builder-tool-call-flyout.png
:screenshot:
:alt: Flyout for a platform.core.search tool call, showing the Parameters, Execution, and Result sections next to the tool call in the conversation
:width: 650px
:::

For a sub-agent call, the **Execution** section shows a **Sub-agent execution** link followed by the execution ID. Select the link to open the sub-agent's execution in another flyout, with its own **Parameters**, **Execution**, and **Result** sections. Its **Execution** section shows the sub-agent's reasoning and tool calls, and you can select a tool call to inspect it. Select **Back** to return to the previous flyout.

For example, the following flyout shows a sub-agent's execution, opened from a tool call's **Sub-agent execution** link:

:::{image} images/agent-builder-sub-agent-execution-flyout.png
:screenshot:
:alt: Sub-agent execution flyout with a Back button, the execution ID, and the sub-agent's Parameters, Execution, and Result sections
:width: 450px
:::

::::

::::{applies-item} stack: ga =9.5

Expand a tool call to inspect **Parameters sent** and **Response returned**. Some results render inline; other results provide **View JSON** or **View execution** links for more detail.

For example, the following response shows inline reasoning events and tool calls:

:::{image} images/reasoning-steps.png
:screenshot:
:alt: Inline reasoning events showing tool calls and execution steps in Agent Chat
:width: 650px
:::

::::

::::{applies-item} stack: preview =9.2, ga 9.3-9.4

Select **Completed reasoning** in the agent's response to open the **Reasoning** panel. While the agent is still working, the label shows the agent's current step or **Thinking…**. The panel lists the agent's reasoning steps and tool calls in the order they happen.

- Expand a tool call to view the **Parameters** the agent sent.
- Generated {{esql}} queries, query results, and errors appear in the panel. For other results, select **Inspect response** to open the tool response in a flyout.
- Select **View JSON** to inspect the raw response for the round.

{applies_to}`stack: preview =9.2` Reasoning appears in an accordion labeled **Thinking completed**, tool calls don't show their parameters, and **View raw response** replaces **View JSON**.

For example, the following **Reasoning** panel shows a tool call with its **Inspect response** link:

:::{image} images/reasoning-panel.png
:screenshot:
:alt: Reasoning panel showing a tool call, its Inspect response link, and the View JSON button
:width: 650px
:::

::::

:::::

{applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` After the agent finishes responding, use the response metadata menu to view timing and token usage details, or select **View response JSON**, which opens a flyout titled **Raw response**. For more information, refer to [Monitor token usage](monitor-usage.md).

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` The JSON includes `conversation_id` and `agent_id`, and an `execution` object for that response.

### Rate a response [rate-a-response]
```{applies_to}
stack: ga 9.6+
serverless: ga
```

After the agent finishes responding, you can rate the response with the **Good response** icon {icon}`thumbUp` or the **Bad response** icon {icon}`thumbDown`. The icons appear with the other response actions, such as **Copy response**.

Only the conversation owner can view the icons, so they don't appear when you view a [shared or public conversation](#share-a-conversation) that you don't own. The icons also stay hidden when:

- The agent is still responding.
- The response has [stopped or failed](#stopped-and-failed-responses).
- The conversation is read-only. Conversations created through the API as read-only show a **Read-Only** badge and have no chat input.

To rate a response, select the **Good response** or **Bad response** icon. Your rating is saved right away and stays on the response when you reload the page. What happens next depends on the rating:

- **Good response**: **Glad it helped!** and **Tell us more** replace the icons. To keep the rating without adding details, select the **Dismiss** icon {icon}`cross`.
- **Bad response**: The **What went wrong?** dialog opens so you can add details.

#### Add details to a rating

To tell Elastic more about a rating:

1. Open the feedback dialog. For a good rating, select **Tell us more** to open the **What worked well?** dialog. For a bad rating, the **What went wrong?** dialog is already open.
2. Select the options that apply. You can select more than one.
   - **What worked well?**: **Accurate**, **Useful**, and **Well explained**
   - **What went wrong?**: **Inaccurate**, **Incomplete**, and **Didn't follow instructions**
3. Optional: In the **Add comment** field, enter a comment of up to 500 characters.
4. Select **Submit**. The response actions briefly show **Thank you for your feedback**.

To keep the rating without adding details, select **Cancel** or close the dialog.

For example, the following **What went wrong?** dialog has one option selected and a comment:

:::{image} images/agent-builder-rate-response-dialog.png
:screenshot:
:alt: The What went wrong? dialog with the Incomplete option selected and a comment entered
:width: 400px
:::

#### Change or remove a rating

- To change a rating, select the other icon. If **Glad it helped!** is showing, select the **Dismiss** icon {icon}`cross` first to bring the icons back. Changing the rating also deletes any options and comment you submitted for the previous rating.
- To remove a rating, select the highlighted icon again. Removing the rating also deletes any options and comment you submitted.

#### Data shared with Elastic

Both feedback dialogs show this notice: "Your comment and metadata will be shared with Elastic." When [telemetry](kibana://reference/configuration-reference/telemetry-settings.md) is turned on, Elastic receives the following each time you rate a response or submit details:

- The rating, good or bad
- The options you select
- Your comment, when you add one
- The conversation ID, the response ID, and the trace ID
- The agent ID
- The connector and the model
- The input and output token counts
- The number of model calls

When you remove a rating, Elastic receives the same information without the rating, options, and comment.

Elastic doesn't receive the text of your messages or of the agent's responses. In {{serverless-full}}, telemetry is always on. For details, refer to the [Elastic Privacy Statement](https://www.elastic.co/legal/privacy-statement).

### Stopped and failed responses [stopped-and-failed-responses]
```{applies_to}
stack: ga 9.6+
serverless: ga
```

To stop the agent while it responds, click the **Stop** icon {icon}`stop_filled` in the chat input. **Stop** replaces the **Submit** icon after the agent starts working on your message.

**Stop** is available only in the chat where you sent the message or responded to a [human-in-the-loop prompt](#human-in-the-loop-prompts), and only while that chat stays open. You can't stop a response that's already running if you:

- Reload the page.
- Close the sidebar or leave the standalone chat.
- Open the conversation in another tab or [chat mode](standalone-and-flyout-modes.md).
- Didn't start the response yourself, for example in a [shared conversation](#share-a-conversation).

When you stop a response, the conversation keeps your message, its attachments, and the steps the agent has taken so far, but discards any partial answer. Your message doesn't return to the chat input.

The end of the response shows why it ended:

- **Response stopped by** and a user name: That user stopped the response.
- **Response stopped**: {{kib}} stopped the response, for example because it ran for more than 20 minutes.
- **An error occurred**: An error interrupted the agent. Select it to expand the error details.

Stopped and failed responses:

- Stay in the conversation when you reload the page or open another conversation.
- Don't include the **Copy response** icon, the response metadata menu, the [View Trace icon](#view-traces), or the [**Good response** and **Bad response** icons](#rate-a-response).
- Can't be retried. To try again or change your request, send a new message. The agent can see the steps and any error from the stopped or failed response.

### Call a specific API operation [call-a-specific-api-operation]
```{applies_to}
stack: ga 9.6+
serverless: ga
```

Agents can call {{es}} and {{kib}} APIs through the built-in [HTTP API tools](tools/builtin-tools-reference.md#http-api-tools). When [API discovery](tools/builtin-tools-reference.md#api-discovery) is off, an agent can call only operations whose identifier it already knows. To have the agent use a specific operation, include the operation's [identifier](tools/builtin-tools-reference.md#api-operation-identifiers) in your message. For example:

```text
Use the indices.get_mapping Elasticsearch API to show the mapping of the logs-web index.
```

### View traces for a conversation round [view-traces]
```{applies_to}
stack: ga 9.5+
serverless: ga
```

Each conversation round can record OpenTelemetry traces of how the agent ran. To inspect them, select the **View Trace** icon {icon}`chart_waterfall` on the round. A **Trace** flyout opens with a waterfall of the round's spans, including model calls and tool calls.

The flyout is titled with the trace id and reports the span count and total duration. Each row in the waterfall shows the span's kind and duration, and model calls also show their input and output token counts.

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` The header includes the **Download trace** icon {icon}`download`. Select it to save the spans as a JSON file:

- **File name**: `trace-` followed by the trace id in lowercase, plus `.json`. When the flyout has no trace id, the file is named `trace-trace.json`.
- **Contents**: A `spans` array. When the flyout has a trace id, the file also includes `trace_id`.

Select a span to open its details, including its generative AI attributes and any captured input and output. Message content appears only when the matching [trace privacy settings](collect-traces.md#trace-privacy-settings) are on. Otherwise the span reports that no input or output data is available.

The **View Trace** icon appears only when trace collection is enabled and the conversation round has a trace. If trace collection is off, or the round produced no trace, the icon doesn't appear.

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` The icon also doesn't appear on [stopped or failed responses](#stopped-and-failed-responses), even when the round has a trace.

To learn how traces are collected, configured, and secured, refer to [Collect agent traces](collect-traces.md).

#### Load a trace from a file [load-a-trace-from-a-file]

```{applies_to}
stack: ga 9.6+
```

To load a trace from a file:

1. Select **Load trace from file** in the [options menu](#access-key-actions).
2. Select a JSON file.

A valid file is either of the following:

- A JSON array of spans.
- An object with a `spans` array, and optionally a string `trace_id`. A file saved with **Download trace** uses this format.

Each span must include `span_id`.

The trace flyout opens and shows the callout "Viewing a trace loaded from a file." You can load a file when trace collection is off, or when the round has no **View Trace** icon. The following image shows the flyout:

:::{image} images/trace-flyout-loaded-from-file.png
:screenshot:
:alt: Trace flyout with the callout "Viewing a trace loaded from a file." above the span list
:width: 600px
:::

If the file is not valid JSON or is not a valid trace, an error toast titled **Could not load trace file** shows the error `The file does not contain a valid trace. Expected a JSON array of spans or an object with a "spans" array.`

### Human-in-the-loop prompts
```{applies_to}
stack: ga 9.4+
serverless: ga
```

At certain points an agent pauses and hands control back to you before it continues. This pattern is known as human-in-the-loop (HITL). While a conversation is paused this way, it shows an **Awaiting your input** status in the [chat history panel](#track-conversation-status).

{{agent-builder}} uses different prompts depending on why the agent needs your input:

| Prompt | When it appears | Available responses |
| --- | --- | --- |
| Tool confirmation | A tool or skill requires approval before it performs an action | Confirm the action or deny it |
| Connector authorization {applies_to}`stack: preview 9.5+` {applies_to}`serverless: preview` | An external connector needs access to continue | Authorize access or deny it |
| Clarifying question {applies_to}`stack: preview 9.5+` {applies_to}`serverless: preview` | The agent needs more information to continue | Answer or skip the question |

These prompts don't replace role-based access control or grant additional privileges. Actions still run with your existing permissions.

These prompts require an interactive conversation, so [a subagent that another agent starts can't answer them](limitations-known-issues.md#human-in-the-loop-prompts-require-an-interactive-conversation).

#### Confirm a change

Some tools and skills pause for confirmation before they perform consequential actions. Elastic-built tools and skills decide for themselves when to ask.

{applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` For custom tools, you decide when the agent asks by setting **Require user confirmation** to **Never**, **Once**, or **Always**: in the UI for workflow and MCP tools, or through the API for any custom tool type. For details, refer to [Require confirmation before a tool runs](tools/custom-tools.md#require-confirmation-before-a-tool-runs).

The prompt you get depends on the tool:

* **Change preview**: Some Elastic-built tools and skills show the proposed change before it takes effect. Review the preview, then confirm the action to proceed or deny it to cancel. The preview format and the button labels vary by tool or skill.
* {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` **API confirmation**: The built-in `execute_api` tool shows an API confirmation prompt. Refer to [Confirm an API operation](#confirm-an-api-operation).
* **Generic prompt**: Other tools, including all custom tools, show a prompt that names the tool and asks whether to proceed. Click **Allow** to proceed or **Deny** to cancel. The prompt identifies the tool by its ID and doesn't show the parameters that the agent passes to it, so give custom tools [descriptive IDs](tools/custom-tools.md#naming-conventions).

When an agent updates a workflow, it shows the proposed change as a diff and waits for your review before applying it, as in the following screenshot:

:::{image} images/agent-builder-preview-changes.png
:screenshot:
:alt: Preview panel showing proposed changes from an agent action before they are applied.
:width: 700px
:::

{applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` The following screenshot shows the Streams management skill previewing the configuration of a new stream:

:::{image} images/agent-builder-confirm-create-stream.png
:screenshot:
:alt: Confirmation prompt previewing a new logs.otel.checkout stream and its routing condition
:width: 700px
:::

For irreversible actions, the prompt highlights the consequences before you proceed.

{applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` The following screenshot shows the Streams management skill prompting you to delete a stream:

:::{image} images/agent-builder-confirm-delete-stream.png
:screenshot:
:alt: Confirmation prompt warning that the logs.otel.checkout stream and its data will be permanently deleted
:width: 700px
:::

The following screenshot shows the generic prompt for a custom tool that cancels an order. The prompt names the tool, but not the order:

:::{image} images/agent-builder-tool-confirmation-prompt.png
:screenshot:
:alt: Generic confirmation prompt asking permission to call the tool ecommerce.cancel_order, with Deny and Allow buttons
:width: 700px
:::

#### Confirm an API operation [confirm-an-api-operation]
```{applies_to}
stack: ga 9.6+
serverless: ga
```

The built-in [`execute_api` tool](tools/builtin-tools-reference.md#http-api-tools) asks for confirmation before each call to an {{es}} or {{kib}} API operation that can change or delete existing data, unless the agent [auto-approves the operation](custom-agents.md#auto-approve-api-operations-optional).

Whether you see a prompt depends on the operation, not on its HTTP method:

* Most write and delete operations require confirmation, including bulk indexing, document updates, and index deletion.
* Read operations, including searches, run without a prompt.
* Some operations that only create something new also run without a prompt, such as creating an index or an API key.

The prompt shows the HTTP method, path, and whether the call goes to {{es}} or {{kib}}. It doesn't show the request body.

Click **Approve** to proceed or **Deny** to cancel the call. Approving one call doesn't approve later ones.

An agent can also ask you to approve operations before it starts a subagent. For approval scope and what happens when no one can respond to a prompt, refer to [Human-in-the-loop limitations](limitations-known-issues.md#human-in-the-loop-prompts-require-an-interactive-conversation).

#### Authorize a connector
```{applies_to}
stack: preview 9.5+
serverless: preview
```

When an agent uses a [connector](connectors.md) to reach an external service that requires authorization, the chat pauses so you can grant access. Click **Authorize** to complete the sign-in flow for the connector, or **Deny** to decline. After you authorize, the agent retries the tool call and continues.

For example, the following screenshot shows the prompt from an agent that needs to read your Notion workspace:

:::{image} images/agent-builder-authorization-prompt.png
:screenshot:
:alt: Authorization prompt with Authorize and Deny buttons
:width: 650px
:::

#### Answer a clarifying question
```{applies_to}
stack: preview 9.5+
serverless: preview
```

When your request is ambiguous, an agent can pause and ask you up to five multiple-choice questions instead of guessing. For each question, select one of the options, or select the custom option and enter your own answer. Some questions let you select more than one option. To move on without answering, click **Skip question**.

When there's more than one question, click **Back** and **Continue** to move between them, then click **Submit** on the last question. After you respond, the agent resumes. The agent's questions and your answers stay in the conversation, so you can revisit what was asked and how you responded.

For example, the following screenshot shows the agent asking which sample data set to use before it creates a dashboard:

:::{image} images/agent-builder-clarifying-question.png
:screenshot:
:alt: Clarifying question prompt showing multiple-choice options, a custom answer field, and a Skip question button
:width: 650px
:::

## Create skills and workflows in chat [create-skills-and-workflows-directly-from-chat]

```{applies_to}
stack: ga 9.5+
serverless: ga
```

In addition to answering questions and analyzing data, agents can help you create reusable skills and Elastic Workflows without leaving the conversation. Describe what you want to build in natural language:

- **Skills**: For example, "Create a skill that handles production alerts using our incident runbook."
- **Workflows**: For example, "Create a workflow that checks for failed payments every five minutes and sends a Slack notification."

Creating a resource from chat is a [human-in-the-loop](#human-in-the-loop-prompts) process:

1. The agent gathers the requirements from your request. If important information is missing or ambiguous, it pauses to ask [clarifying questions](#answer-a-clarifying-question).
2. The agent generates a draft and presents it in the conversation. You can review the configuration and ask for changes in natural language.
3. When the draft is ready, confirm creation from the preview:
   - For skills, select **Create skill**.
   - For workflows, select **Preview**, review the definition, then select **Save**. If you are replacing an existing workflow, select **Override**.

   The resource is not created until you complete this step.

When you create a workflow, include details such as its trigger, inputs, data sources, conditions, and connectors. The agent asks for any missing information, generates and validates the workflow YAML, and shows the proposed changes for you to review. You can continue refining the draft in the conversation before you open the preview.

For example, the following screenshot shows a response that includes the generated workflow definition and a summary of its trigger and steps. Select **Preview** to review and save the workflow:

:::{image} images/create-workflow-from-chat.png
:screenshot:
:alt: Agent Chat showing a workflow request, generated YAML diff, workflow summary, and Preview button
:width: 720px
:::

For example, the following screenshot shows a skill draft that you can review before selecting **Create skill**:

:::{image} images/create-skill-from-chat.png
:screenshot:
:alt: Skill draft in Agent Chat showing its description, instructions preview, associated tool references, and a Create skill button
:width: 750px
:::

You can also ask the agent to view or edit a custom skill in your library, then review the changes and save them from the conversation. For the steps, refer to [Edit a custom skill from Agent Chat](custom-skills.md#edit-a-skill-from-chat).

You need the same privileges that are required to create or update the resource in its management UI. For resource-specific fields, limitations, and alternative creation methods, refer to:

- [Create and manage custom skills](custom-skills.md#create-a-skill-from-chat)
- [Edit a custom skill from Agent Chat](custom-skills.md#edit-a-skill-from-chat)
- [Create and manage workflows](/explore-analyze/workflows.md)

## Customize your agent [customize-your-agent]

```{applies_to}
stack: ga 9.4+
```

The **Customize** accordion in the left sidebar provides agent-scoped configuration for the currently selected agent. Expand it to access the following pages:

**Overview**
:   Displays a summary of the selected agent, including the total count of assigned skills and tools. Use the quick links to edit the agent's instructions or settings. The page also shows a row of agent metadata that includes the agent's ID, followed by the access control level for custom agents or a **Read-only** badge for built-in agents. Select the copy icon {icon}`copy` to copy the ID.

    {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` The row begins with **Created by** and, when available, **Updated by**. These values correspond to the **Created by** and **Last updated by** columns in the [agent list](#manage-components). If a timestamp is available, a relative time is shown. Point to or focus on it to view the exact date and time. **Created by** displays **Unknown** if no creator was recorded.

**Skills**
:   Lists the skills assigned to the current agent. Click a skill to open a read-only detail panel on the right side. To assign new skills, click **Add skill**. To view and manage all skills across the deployment, click **Manage all skills**. Skills you import into the library must be turned on with their toggle in this list before the agent can use them. For how skills work and how to manage them, refer to [Skills in {{agent-builder}}](skills.md).

**Plugins** {applies_to}`stack: preview 9.4+` {applies_to}`serverless: preview`
:   Lists the plugins assigned to the current agent. Each plugin bundles a set of related skills that install together. To assign a plugin, click **Add plugins**. To view and manage all plugins, click **Manage all plugins**. 

:::{note}
The **Plugins** option is hidden until you turn on the `agentBuilder:experimentalFeatures` [advanced setting](get-started.md#enable-experimental-features-optional) in {{kib}}.
:::

**Connectors** {applies_to}`stack: preview 9.6+` {applies_to}`serverless: preview`
:   Lists the [connectors](connectors.md) assigned to the current agent. Select a connector to open a detail panel that shows its sub-actions. To assign a connector, select **Add connector**. To view and manage the connectors library, select **Manage all connectors**. For details, refer to [Assign connectors to an agent](connectors.md#assign-connectors-to-an-agent).

**Tools**
:   Lists the [tools](tools.md) assigned to the current agent. Click a tool to open a read-only detail panel. To view and manage all tools, click **Manage all tools**.

    {applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` Click **Add tool** to import an existing tool from the tool library, or to create a tool and attach it to the agent. Refer to [Assign tools to agents](tools/custom-tools.md#assign-tools-to-agents) and [Create and attach a tool](tools/custom-tools.md#create-and-attach-a-tool).

    {applies_to}`stack: ga =9.4` Click **Add tool** to assign tools from the tool library. Refer to [Assign tools to agents](tools/custom-tools.md#assign-tools-to-agents).

The following image shows the **Customize** section of the left sidebar:

:::{image} images/customize-your-agent-accordion.png
:screenshot:
:alt: Customize accordion in the agent sidebar listing Overview, Skills, Connectors, and Tools
:width: 200px
:::

## Manage components [manage-components]

```{applies_to}
stack: ga 9.4+
```

The **Manage components** link at the bottom of the left sidebar exits the single-agent view. It provides an overview of the agents, skills, plugins, connectors, and tools available across the deployment.

**Agents**
:   View the agents available in the current {{kib}} space. The list displays each agent's name and access control level (**Public**, **Shared**, or **Private**), a **Read-only** badge for built-in agents, and any labels. From this page, you can create new agents, edit existing ones, or start a chat.

    {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` The list doesn't include [hidden agents](agent-builder-agents.md#hidden-agents) until you turn on **Show hidden agents**.

    {applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` Agents that individual users have been granted access to also show a badge with the number of those users.

    {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` The list also includes **Created by** and **Last updated by** columns. When available, each column displays the user's name and a relative time, such as **3 months ago**. Point to or focus on the relative time to view the exact date and time. If the user's full name is unavailable, their username appears instead. The default agent and other agents installed automatically by {{kib}} display **Elastic**. Read-only built-in agents display a dash in both columns because no creator or editor is recorded for them. If only one value is recorded, only the corresponding column displays a value.

    {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` The [space default agent](agent-builder-agents.md#space-default-agent), if one is set, shows a **Space default** badge.

**Skills**
:   View and manage all skills available in the deployment. Create new skills or edit existing ones.

**Plugins** {applies_to}`stack: preview 9.4+` {applies_to}`serverless: preview`
:   View and install plugins across the deployment. Install a plugin from a URL or by uploading a ZIP file. Each plugin bundles related skills that you can assign to agents.

:::{note}
The **Plugins** option is hidden until you turn on the `agentBuilder:experimentalFeatures` [advanced setting](get-started.md#enable-experimental-features-optional) in {{kib}}.
:::

**Connectors** {applies_to}`stack: preview 9.4+` {applies_to}`serverless: preview`
:   View and manage the {{agent-builder}} connectors library, which gives agents access to external data sources and systems.

    {applies_to}`stack: preview 9.6+` {applies_to}`serverless: preview` To let an agent use a connector, [assign it to the agent](connectors.md#assign-connectors-to-an-agent).

    {applies_to}`stack: preview 9.4-9.5` The **Connectors** option is hidden until you turn on the `agentBuilder:experimentalFeatures` [advanced setting](get-started.md#enable-experimental-features-optional) in {{kib}}.

**Tools**
:   View and manage all tools. The global Tools page includes a search bar, **Labels** filter, **Manage MCP** dropdown, **Manage agents** link, and **+ New tool** button.

:::{image} images/manage-components.png
:alt: Manage component menu
:width: 350px
:::

:::{tip}
You can also reach the global agents list from the **Manage agents** button in the [agent selector](#select-a-different-agent) dropdown.
:::

## Dashboards and visualizations

Agents can create and manage dashboards and visualizations directly in the conversation. To learn more, refer to [Dashboards and visualizations in chat](agent-builder-dashboards-and-visualizations.md).

{applies_to}`stack: experimental 9.6+` {applies_to}`serverless: experimental` Agents can also show matching documents in an interactive **Discover** table in the conversation. Refer to [Discover tables in chat](agent-builder-discover-tables.md).

## Agent Chat API

The Agent Chat API provides programmatic access to chat functionality through REST endpoints.

### Quick overview

For a quick overview of the REST API for conversations, refer to [Chat and conversations API](kibana-api.md#chat-and-conversations).

### API reference

For the complete API reference, refer to the [{{kib}} API reference]({{kib-apis}}operation/operation-get-agent-builder-conversations).
