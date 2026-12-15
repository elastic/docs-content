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

{{nightshift}} is an AI site reliability engineer (SRE) available in {{product.serverless-observability}} that helps you detect, investigate, and resolve problems in your production systems:

- **It finds problems your alerts miss.** It analyzes your logs to detect problems that you'd otherwise find too late.
- **It automatically investigates problems.** It picks up your alerts, including alerts that other tools post in Slack, and gives your team a summary of what happened, the impact, and what to do next.
- **It knows your systems.** Give it access to your code, your runbooks, and your other tools, and it investigates like an SRE who knows your systems.
- **It learns.** After each investigation, it saves what it learned, including what worked and which paths were dead ends, so the next investigation starts further ahead.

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

To learn more about each part, refer to:

- [Investigations](./investigation/index.md): Where investigations start, and how to read one and check its reasoning.
- [Detection](./detection/index.md): How {{nightshift}} analyzes your logs and groups unusual changes into significant events.
- [Context](./context/index.md): What {{nightshift}} knows about your systems, and how to review or correct it.

## Get started [nightshift-overview-get-started]

To set up {{nightshift}} for the first time, follow the [Get started](./get-started.md) guide. It takes you from enabling {{nightshift}} to your first investigation in a few steps.

## Example use cases [nightshift-overview-why]

You can use {{nightshift}} in the following ways. For step-by-step guides, refer to [{{nightshift}} use cases](./use-cases/index.md).

- [Detect problems your alerts miss](./use-cases/detect-problems.md): Turn on detection, and {{nightshift}} analyzes your logs and groups unusual changes into a significant event before your users tell you.
- [Automatically investigate your alerts](./use-cases/auto-investigate-alerts.md): Have an automation pick up each alert when it fires, so a summary of what happened, the impact, and what to do next is ready when you open it.
- [Investigate your alerts](./use-cases/investigate-alerts.md): Select **Investigate** on an alert, instead of piecing together what changed from dashboards and traces.
- [Investigate anything](./use-cases/investigate-anything.md): Ask a question about your system. {{nightshift}} queries your data, tests explanations, and gives you a likely cause with evidence.
- [Investigate in Slack](./use-cases/investigate-in-slack.md): Mention `@Elastic` in a channel, and get the answer in the thread instead of copying charts and links.
- [Set up GitHub](./investigation/set-up.md#nightshift-set-up-github): Give {{nightshift}} access to your repositories, and it reads the relevant code and pull requests in a temporary sandbox, without copying or indexing them.

## What it costs [nightshift-overview-cost]

{{nightshift}} is billed by the model tokens it uses, and daily run limits keep spending predictable. Refer to [Cost and models](./cost-and-models.md).

## Availability [nightshift-overview-availability]

{{nightshift}} is available on {{obs-serverless}} projects on the Complete tier, in the default space only. Refer to [Limitations](./known-issues.md).

## Give feedback [nightshift-feedback]

On the {{nightshift}} home page, open the {icon}`boxes_vertical` menu and select **Feedback**.

## Learn more [nightshift-overview-start]

- [Reference architecture](./reference-architecture.md): Check what works with your deployment, whether {{serverless-short}}, {{ech}}, or self-managed.
- [The home page](./homepage.md): Find your investigations, sorted by severity, so you know what to look at first.
- [Connect data and tools to your {{nightshift}} investigations](./investigation/set-up.md): Connect your {{es}} data, GitHub code, other APIs, and Slack.
- [Automations](./investigation/automations.md): Start investigations when an alert fires, when a message arrives in a Slack channel, or on a schedule.
- [Grant access to {{nightshift}}](./privileges.md): Give each person on your team the access their work needs.
