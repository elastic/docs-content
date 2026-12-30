---
navigation_title: Anomaly detection jobs with AI
description: Create anomaly detection jobs with an AI agent in Elastic Agent Builder, and ask it what caused an anomaly, why a score changed, or why a job stopped.
applies_to:
  serverless:
    elasticsearch: experimental
    observability: experimental
    security: experimental
  stack: experimental 9.6
type: how-to
products:
  - id: machine-learning
  - id: kibana
---

# Create and investigate {{anomaly-jobs}} with AI

If you have time series data and want to catch unusual behavior in it, but you're not sure how to set up an {{anomaly-job}}, you can describe your data and your goal to an AI agent in {{agent-builder}}. The agent asks follow-up questions in everyday language, tests a proposed setup on your historical data, and creates real-time jobs only after you've reviewed the results.

For any {{anomaly-job}}, including ones you set up yourself, you can also ask the agent what caused an anomaly, why a score changed, or why a job stopped. It reads your jobs, their results, and your source data to answer, and it can fix a job for you, for example by raising its memory limit.

Because the agent uses a large language model, its questions, answers, and proposed setups can vary between conversations. When you create jobs, nothing runs in real time, and no job is deleted, until you approve it. Changes to an existing job, such as a fix, a calendar, or a reverted model, don't wait for an approval.

## Before you begin

* Turn on the `agentBuilder:experimentalFeatures` [advanced setting](/explore-analyze/ai-features/agent-builder/get-started.md#enable-experimental-features-optional). The `anomaly-detection` skill doesn't appear without it.
* Use an agent that has the [`anomaly-detection` skill](/explore-analyze/ai-features/agent-builder/builtin-skills-reference.md#agent-builder-anomaly-detection-skill). The default Elastic AI Agent has it because [Elastic capabilities](/explore-analyze/ai-features/agent-builder/agent-builder-agents.md#elastic-capabilities) are on by default. For a custom agent, turn on Elastic capabilities or assign the skill to the agent.
* Make sure your user has the {{kib}} and {{es}} privileges to create and run {{anomaly-jobs}}. You also need them for the agent to fix or change a job. To only ask about existing jobs and their results, privileges to view {{anomaly-jobs}} are enough. Refer to [Setting up machine learning](../setting-up-machine-learning.md#setup-privileges).
* Have time series data in {{es}}, such as logs or metrics, with a timestamp field, and read access to it. The agent reads this data to explore it before it proposes a job, and to confirm the cause of an anomaly.

## Create jobs with the agent

1. [Start a chat](/explore-analyze/ai-features/agent-builder/chat.md) with an agent that has the `anomaly-detection` skill. Describe what you want to detect and where your data is. For example: `Detect unusual error rates per host in my nginx access logs.`

   The agent first checks which fields and time range your data has, and starts from a prebuilt {{ml}} configuration if one matches.

2. Answer the agent's questions. They're about your goal, not {{ml}} settings, for example what a bad day looks like, how fast you need to know about a problem, and whether planned events such as deployments would look unusual. The agent turns your answers into a job configuration.

3. Review the proposed setup. The agent validates it, estimates the memory it needs, and summarizes the time range, record count, and expected run time in plain language, along with the full job and {{dfeed}} definitions. It then asks whether to run the setup on your historical data first. A test run lets you review the results and adjust the setup before anything goes live.

4. If you agree to the test run, wait while the agent analyzes your historical data. It then summarizes what it found, such as the number of anomalies, the highest score, and the time and entity behind the strongest one. It also shows a swim lane, anomaly charts, and a single metric viewer in the conversation, with a link that opens the jobs in the **Anomaly Explorer**.

   The charts are interactive. For what you can do with them, refer to [See anomalies as charts](#ml-ai-charts).

   :::{image} /explore-analyze/images/machine-learning-ad-agent-builder-single-metric-viewer.png
   :alt: A conversation with a single metric viewer chart that has a time range picker, model bounds and annotations options, and the View in Single Metric Viewer and Save to dashboard buttons, followed by a table that describes the job
   :width: 650px
   :screenshot:
   :::

   If the agent finds no anomalies, it says so and offers to widen the time range, try a different field or function, or adjust the sensitivity. That can mean your data is very consistent or that the setup needs adjusting.

5. Tell the agent whether the results look right.

   * **If they do**, the agent creates a second set of jobs with the same configuration that runs on incoming data from now on. These jobs get new IDs, such as the original ID plus `-realtime`, so they don't replace the historical ones. The agent then offers to delete the historical jobs, which it does only after you confirm, and to [create an alerting rule](#alerting-rules).
   * **If they don't**, tell the agent what looked wrong, such as too many false alerts, the wrong entities, missing events, or the wrong time scale. The agent adjusts the setup and runs it again.

To check the outcome, open the **Anomaly Detection Jobs** page. It lists the new real-time jobs, open with their {{dfeeds}} started, and the historical jobs until you delete them. The model keeps learning what's normal for your data, and the results improve over time.

## Temporary jobs and cleanup

The test run uses temporary jobs. The agent adds them to a job group named `ml-agent-scratch`, a label that lets you refer to several jobs at once, for example in calendars or alerting rules, so it can tell them apart from your other jobs. The real-time jobs don't carry that group.

When you approve the results, the agent names every historical job it wants to delete and deletes only jobs in that group, after you confirm. If you decline, the jobs stay in place. You can delete them yourself later, or keep them to review the historical results.

## Alerting rules

If you accept the agent's offer to set up alerting, it creates a [{{alerting-v1-system}}](/explore-analyze/alerting/alerts.md) rule and lets you pick one of two rule types:

* **{{anomaly-detect-cap}}**: Notifies you when a job's results match the conditions you define. The agent proposes a default severity threshold of 75 and asks whether you want to change it.
* **{{anomaly-detect-cap}} jobs health**: Notifies you when a job has an operational problem, such as a stopped {{dfeed}} or a memory limit error.

Refer to [Generating alerts for {{anomaly-jobs}}](ml-configuring-alerts.md) to learn how these rules work.

## Investigate anomalies and troubleshoot jobs [ml-ai-investigate-troubleshoot]

When a job flags something you can't explain or stops producing results, you can ask the agent about it in your own words.

1. [Start a chat](/explore-analyze/ai-features/agent-builder/chat.md) with an agent that has the `anomaly-detection` skill and describe what you see. If you know which job, entity, or time range you mean, include it. For ideas, use the example prompts in the following sections with your own job names, entities, and times.
2. Wait while the agent looks up your jobs and queries their results. When it's done, it answers in the chat.

   If the agent finds no jobs or results where you expect some, it checks your privileges, because missing privileges are the most common reason for empty results. To get the privileges you need, refer to [Setting up machine learning](../setting-up-machine-learning.md#setup-privileges).
3. Ask follow-up questions, or ask the agent to fix what it found. Requests that change a job don't go through an approval step, so the agent can change the job as soon as you ask. To review a fix first, ask the agent what it would change, then ask it to apply the fix.

   To check the result of a fix, go to the **Anomaly Detection Jobs** page in the navigation menu, or use the [global search field](../../find-and-organize/find-apps-and-objects.md). The page shows whether each job is open and whether its {{dfeed}} is started.

### Find the cause of an anomaly [ml-ai-find-cause]

Whether one job or several flagged a problem, the agent can look for the entity behind it and check your source data for the cause.

| Example prompt | What the agent can do |
|---|---|
| Something caused a spike in our error rate at 2 PM. What broke? | Find the jobs and entities with anomalies around that time, work out which entity showed anomalies first, check the cause in your source documents, and summarize the likely cause, the affected jobs, the timeline, and recommended actions. |
| Which hosts are anomalous in more than one job? | Rank the entities that appear in several jobs. The agent treats those entities as likely causes, and entities that appear in only one job as likely affected by the problem. |
| What changed in our log messages when the anomalies started? | For a job that [groups log messages into categories](ml-configuring-categories.md), compare the categories and example messages from before and during the anomalies. |

### Understand a score or a missed anomaly [ml-ai-explain-score]

The agent explains a score from the actual and typical values, the score the anomaly had when the job detected it, and the job's settings. For how scores are calculated and why they change, refer to [Anomaly score explanation](ml-ad-explain.md).

| Example prompt | What the agent can do |
|---|---|
| My anomaly score went from 90 to 55. Did the model change? | Show the score at detection time next to the current score, and explain that scores can drop when the model later sees bigger anomalies. |
| Why didn't the checkout job flag Monday's outage? | Check whether the job has enough history to learn weekly patterns, whether it reached its memory limit or missed data that arrived late, and whether its settings fit the problem, such as the [bucket span](ml-ad-run-jobs.md#ml-ad-bucket-span) or the detector function. |

### See anomalies as charts [ml-ai-charts]

The agent can show a swim lane, anomaly charts, or a single metric viewer in the conversation. The charts are interactive. You can change the time range a chart shows, select **View in Anomaly Explorer** or **View in Single Metric Viewer** to continue in the full app, or select **Save to dashboard** to add the chart to a new or existing dashboard. The app and the saved panel open with the period you set, and saving needs permission to edit dashboards.

| Example prompt | What the agent can do |
|---|---|
| Show me last week's anomalies for the web-traffic job | Show a swim lane of the job's anomalies over time, then offer a breakdown by entity. |
| Chart the actual values against the model for host web-03 | Show a single metric viewer with the actual values, the model bounds, and the anomalies for that entity. |

### Fix a job problem [ml-ai-fix-job]

When a job stops, runs out of memory, or misses data, the agent checks the job's state, messages, and memory use, explains the problem, and can fix it. If a job has both a memory problem and missing data, the agent deals with memory first, because a job at its memory limit gives unreliable results.

To change a memory limit or a query delay, the agent stops the {{dfeed}} and closes the job, applies the change, then opens the job and starts the {{dfeed}} again. While the job is closed, it doesn't produce new results.

| Example prompt | What the agent can do |
|---|---|
| Our job's {{dfeed}} stopped. Find out why and start it again. | Check the job and {{dfeed}} state and the job messages, explain why the {{dfeed}} stopped, and start it again. |
| The checkout job reached its memory limit. Raise the limit to what the job needs. | Check the model's memory use and how many distinct entities the job tracks, estimate the memory the job needs, and raise its memory limit. The new limit applies once the job reopens. To fill in what the job missed while it was at its limit, [recreate the job](anomaly-detection-scale.md#set-model-memory-limit) with the higher limit. |
| I'm getting delayed data warnings for the checkout job. Fix the query delay. | Look for buckets with missing documents, estimate how long your data takes to arrive in {{es}}, and set a longer query delay. For background, refer to [Handling delayed data](ml-delayed-data-detection.md). |

### Add calendars, revert snapshots, and start jobs [ml-ai-manage-jobs]

The agent can also prepare jobs for planned events, revert a job's model, or start a job for you.

| Example prompt | What the agent can do |
|---|---|
| Add a Black Friday calendar to jobs A and B for November 27 | Check the calendars the jobs already use, then create one calendar with the event and attach it to both jobs. The jobs don't flag anomalies during the event. Refer to [Calendars and scheduled events](ml-ad-run-jobs.md#ml-ad-calendars). |
| Revert the nginx job to a snapshot from before last Tuesday's outage | List the job's model snapshots and revert the job's model to an earlier one, for example to undo the effect of a one-off event. The agent doesn't delete the results the job recorded after the snapshot. To replay your data from the snapshot time instead, revert from the **Model snapshots** tab in the job details on the **Anomaly Detection Jobs** page. Refer to [Reverting to a model snapshot](ml-reverting-model-snapshot.md). |
| Open the checkout job and start its {{dfeed}} in real time | Open the job and start its {{dfeed}} on incoming data. To analyze a past period instead, give the agent a time range. |

## Next steps

* To adjust a job the agent created, or to explore its results, open it in the **Anomaly Explorer**. Refer to [View the results](ml-ad-view-results.md).

## Related pages

* [Run a job](ml-ad-run-jobs.md)
* [Tutorial: Getting started with {{anomaly-detect}}](ml-getting-started.md)
* [Skills in {{agent-builder}}](/explore-analyze/ai-features/agent-builder/skills.md)
* [Anomaly investigation in {{elastic-sec}}](/solutions/security/ai/agent-builder/skills-use-cases.md#anomaly-investigation-with-ml)
