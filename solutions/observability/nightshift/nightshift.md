---
applies_to:
  serverless:
    observability: preview
description: Learn what Elastic nightshift is, why you'd use it, how it works, and where to start.
products:
  - id: observability
  - id: cloud-serverless
---

# {{nightshift}} [nightshift-overview]

{{nightshift}} is an AI site reliability engineer (SRE) available in {{product.serverless-observability}}. When something goes wrong in production, {{nightshift}} investigates for you. It:

- Queries your logs, metrics, and traces.
- Reads your code, if you connect it.
- Tests possible explanations.
- Provides a likely cause, with evidence and proposed actions.

You decide what happens next.

{{nightshift}} learns your system as it works, and brings that knowledge to every investigation, chat, and detection. It can also watch your data for problems that none of your alerts catch.

:::{image} ../../images/nightshift-home.png
:alt: The Elastic nightshift home page, with investigations grouped by severity, including High investigations about inventory-api latency and Postgres lock timeouts
:screenshot:
:::

## Why use {{nightshift}} [nightshift-overview-why]

{{nightshift}} helps your team in the following ways:

- **It does the first pass of an incident.** You start from a summary instead of a blank dashboard.
- **It learns your system.** Knowledge of how your system fits together usually sits with a few engineers. A new SRE has the skills but not the knowledge, and AI models start with the same gap. {{nightshift}} builds and maintains that knowledge as it works, so it starts with the problem instead of learning your system.
- **It works with what you have.** Investigations use the data and alerts you already have, with no re-instrumenting and no rewritten rules.
- **It finds problems your alerts miss.** Detection starts once {{nightshift}} is on and a source is configured.

The following table shows how some common situations play out with and without {{nightshift}}:

| Situation | Without {{nightshift}} | With {{nightshift}} |
| --- | --- | --- |
| An alert fires | You piece together what changed from dashboards and traces. | An automation investigates it. You open the likely cause and evidence. Refer to [Automatically investigate your alerts](./use-cases/auto-investigate-alerts.md). |
| Something is wrong, but no alert fired | Users or a teammate tell you. | Detections group unusual changes into a significant event. Refer to [Detect problems your alerts miss](./use-cases/detect-problems.md). |
| The cause is in the code | You search your repositories for the change. | {{nightshift}} reads the relevant code and pull requests in a temporary sandbox, without copying or indexing them. Refer to [Set up GitHub](./investigation/set-up.md#nightshift-set-up-github). |
| Your team works in Slack | You copy charts and links into the channel. | You mention `@Elastic`, and the results appear in the thread. Refer to [Investigate in Slack](./use-cases/investigate-in-slack.md). |
| A problem comes back | You have to find someone who remembers the previous solution. | {{nightshift}} starts with context from previous investigations. Refer to [Review and manage Memory](./context/memory.md). |

## How it works [nightshift-overview-how]

:::{image} ../../images/nightshift-how-it-works.png
:alt: How an investigation flows from a trigger, through detection and context, to the proposed actions you decide on.
:::

1. **An investigation starts.** The trigger can be a question, selecting **Investigate** on an alert or significant event, or an automation.
1. **{{nightshift}} investigates.** It queries your data, reads connected code, and tests hypotheses, ranked by confidence.
1. **It uses and builds context.** It reads its Wiki and Memory first to get context, and saves what it learns.
1. **It proposes actions.** It provides a likely cause, the evidence, proposed actions, and what it was unsure of.
1. **You decide.** {{nightshift}} doesn't change your environment unless you let it run your workflows. Refer to [Remediate with workflows](./investigation/extend.md#nightshift-extend-remediate). You apply or decline each action. Administrators set run limits and can pause detection in [Settings and limits](./settings.md).

Conclusions can be wrong. Before you act, check the reasoning in the hypothesis tree. Refer to [How investigations work](./investigation/index.md#nightshift-investigations-accuracy).

## Get started [nightshift-overview-get-started]

To set up {{nightshift}} for the first time, follow the [Get started](./get-started.md) guide. It takes you from enabling {{nightshift}} to your first investigation in a few steps.

## What it costs [nightshift-overview-cost]

{{nightshift}} is billed by the model tokens it uses, and daily run limits keep spending predictable. Refer to [Cost and models](./cost-and-models.md).

## Availability [nightshift-overview-availability]

{{nightshift}} is available on {{obs-serverless}} projects on the Complete tier, in the default space only. Refer to [Limitations](./known-issues.md).

## Give feedback [nightshift-feedback]

On the {{nightshift}} home page, open the {icon}`boxes_vertical` menu and select **Feedback**.

## Learn more [nightshift-overview-start]

- [{{nightshift}} use cases](./use-cases/index.md): Follow step-by-step guides for investigating problems, automating investigations, and detecting problems.
- [How investigations work](./investigation/index.md): Read an investigation and check its reasoning.
- [How {{nightshift}} builds context](./context/index.md): Review or correct what {{nightshift}} learned in the Wiki, Memory, and Knowledge Indicators.
- [Cost and models](./cost-and-models.md): Find out what {{nightshift}} costs and how your data is used.
- [Reference architecture](./reference-architecture.md): Check what works with your deployment, whether {{serverless-short}}, {{ech}}, or self-managed.
