---
navigation_title: "Quickstart"
description: Hands-on tutorial for creating reusable context from existing Elasticsearch data and testing it with an Agent Builder agent.
type: tutorial
applies_to:
  stack: experimental 9.7
  serverless: experimental
products:
  - id: elasticsearch
  - id: kibana
  - id: observability
  - id: security
---

# Quickstart: Build your first AI index with {{context-engine}}

:::{include} _snippets/hidden-docs-notice.md
:::

In this tutorial, you follow the complete {{kib}} and {{agent-builder}} path from data already stored in {{es}} to knowledge documents that an agent can retrieve. You can use your own data or the {{kib}} sample ecommerce data.

Suppose an agent regularly answers questions about an {{es}} index. Without reusable context, it might first inspect the mapping, interpret the fields, and construct suitable queries. This tutorial generates knowledge documents that give the agent that orientation and query guidance up front.

## Tutorial outcome

By the end of this tutorial, an {{agent-builder}} agent can retrieve knowledge documents generated from your selected {{es}} data. The knowledge documents describe what the data contains and how to query it with verified {{esql}}.

An automation, implemented as a workflow in [Elastic Workflows](/explore-analyze/workflows.md), generates the knowledge documents and can refresh them when the source changes.

## Before you begin

You need:

- An {{stack}} 9.7 deployment with an Enterprise license, or an {{serverless-full}} project.
- Permission to change Advanced Settings in the current Kibana space.
- Permission to [create and run workflows](/explore-analyze/workflows/get-started/setup.md) and manage {{context-engine}} AI indices.
- Elasticsearch data that you can read. If you do not have suitable data, install the [**Sample eCommerce orders** data](https://www.elastic.co/docs/manage-data/ingest/sample-data#add-sample-data-sets), which creates the `kibana_sample_data_ecommerce` index.

Starting with existing data matters. An AI index does not ingest source data by itself. Its sources identify the data that an automation can use to generate knowledge documents.

## 1. Enable {{context-engine}}

Turn on {{context-engine}} for the current Kibana space:

1. In Kibana, open **Stack Management** → **Advanced Settings**.
2. Search for **{{context-engine}}**.
3. Turn on **{{context-engine}}** (`contextEngine:enabled`).
4. Open **Context** from the Kibana navigation.

This setting applies to the current Kibana space.

## 2. Create an AI index [context-engine-create-ai-index]

An AI index stores knowledge documents for a particular purpose. Its name and description also help agents decide whether it is relevant to a question.

Create the AI index:

1. Select **Create AI Index**.
2. Enter a name that identifies the knowledge the AI index will contain. For example, enter `ecommerce-orders` if you are using the sample data.
3. Select **Create AI index**.

   If memory is enabled, the **Set up dreaming** page opens. Select **Skip for now**, because this tutorial doesn't use dreaming.

4. Open the **Settings** tab. In the **General** section, enter a **Description** that identifies the data and the questions it should support. For example:

   > Context about ecommerce orders, including customers, products, order value, and sales trends. It should help answer questions about revenue, top products, and customer activity. It does not contain inventory, fulfillment, returns, or payment data.

5. Select **Save changes**.

The AI index initially has no sources, automations, or knowledge documents. You must add a source before you can create an automation.

## 3. Add the source data

A source identifies the data that the automation can analyze. For this tutorial, select one {{es}} index, data stream, or alias.

Add a source to the AI index:

1. Open the **Sources** tab. In the **Elasticsearch data** panel, select **Add Elasticsearch data**.
2. In **Index, data stream or alias**, start typing the name of an index, data stream, or alias. If you are using the ecommerce sample data, enter `kibana_sample_data_ecommerce`.
3. Select the matching result.
4. Select **Add source**.

Selecting an index, data stream, or alias creates an {{esql}} source in the form `FROM <name>`. You can select **Use ES|QL instead** to define a narrower source, but that is not necessary for this tutorial.

Adding the source also adds an Index/Table Metadata automation for it. The automation has a manual trigger, so it doesn't run until you run it.

## 4. Create the automation

This tutorial uses the guided route, where an agent creates the automation for you. Because the AI index already has an automation from the previous step, the agent asks what you want before it builds another one.

Create the automation:

1. On the **Settings** tab, in **Automations**, select **Add automation** → **Create with AI Agent**. This starts a conversation with the {{context-engine}} agent with the message **Suggest an automation for this AI index.**
2. When the agent asks what you'd like to add, select **Cumulative / Wiki-style**, then select **Submit**.

   The agent recommends a strategy based on your data:

   ![The agent's question listing the four automation strategies, with Cumulative / Wiki-style recommended](images/quickstart-strategy-question.png)

What happens next depends on the strategy:

- **Index/Table Metadata, Bottom-Up, Cumulative / Wiki-style, and Targeted KI**: The agent installs a template and attaches the workflow. The install has no confirmation prompt. If it asks which entity to profile, or which strategy to use, answer that question first.
- **Other strategies**: The agent doesn't build them. Build the workflow in the Workflows editor, then ask the agent to attach it to the AI index.

Installing the automation does not run it. For each path, refer to [Create an automation with Agent Builder](create-and-manage-automations.md#create-an-automation-with-agent-builder).

:::{note}
**Add automation** → **Create workflow** is the manual route. It opens a new, disabled workflow in the [Workflows YAML editor](/explore-analyze/workflows/authoring-techniques/use-yaml-editor.md) with a manual trigger and generic starter YAML. Use it when you intend to author the knowledge document-generation workflow yourself.
:::

## 5. Run the automation and inspect the knowledge documents

Run the automation and inspect its output:

1. If the run would write more than five items, such as documents or profiled units, select **Run pilot**. **Cancel** is the other button. Targeted KI automations skip the pilot.
2. When the agent asks to start the full run, select **Run automation**. The agent then summarizes the automation and estimates how long the full run takes.
3. If the pilot fails, or doesn't write a knowledge document for each item, the agent reports the problem and stops.
4. The full run continues in the background. Ask the agent for a progress update until the run completes.
5. Return to the AI index in **Context**, then open **Knowledge documents**.
6. Open the knowledge documents that the run wrote and confirm that they describe the intended data and include useful {{esql}} access patterns.

   For example, the Cumulative / Wiki-style automation writes one profile per customer:

   ![The Knowledge documents tab listing customer profiles, with one profile open](images/quickstart-knowledge-documents.png)

For a detailed review process, refer to [Evaluate and improve knowledge documents](evaluate-and-improve-knowledge-documents.md).

## 6. Make the AI index available to an agent

Add the populated AI index to an Agent Builder agent:

1. Open **Agent Builder**.
2. Create an agent or edit an existing one.
3. In **AI Indices**, add the AI index under **Additional indices**.
4. Save the agent.

The assignment makes the AI index available to the agent. {{agent-builder}} provides the retrieval tools and instructions automatically through a hidden skill. The AI index name and description help the agent decide when to retrieve its knowledge documents. For details about retrieval, source-data access, and custom instructions, refer to [Use {{context-engine}} with {{agent-builder}}](use-context-engine-with-agent-builder.md).

## 7. Test how the agent uses the knowledge documents

Ask the agent questions that exercise both kinds of context:

1. Ask a question that a knowledge document can answer from its distilled content.
2. Ask for current or detailed information that requires a verified {{esql}} query from one of the knowledge documents.

For the ecommerce sample data, ask about something a knowledge document describes, then ask for a current revenue breakdown by manufacturer. Check whether the agent answers from a knowledge document or queries the source data. Which one it uses depends on the strategy {{agent-builder}} chose.

Confirm that the agent:

- Selects the relevant AI index
- Retrieves a knowledge document as context
- Answers directly when the knowledge document contains the required knowledge
- Uses targeted {{esql}} against the source when current detail is required

Knowledge documents can reduce the time and model tokens agents spend exploring source data. They provide reusable knowledge and tested query guidance while preserving access to current source data.

## Next steps

After completing this tutorial, you can:

- [Add or refine sources](add-and-manage-sources.md) to control the data that automations analyze.
- [Create, run, and schedule automations](create-and-manage-automations.md) that use other generation strategies.
- [Evaluate and improve the generated knowledge documents](evaluate-and-improve-knowledge-documents.md).
- [Use the AI index](use-an-ai-index.md) through APIs or another agent integration.
