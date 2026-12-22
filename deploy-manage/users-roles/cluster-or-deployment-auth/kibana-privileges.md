---
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/kibana-privileges.html
applies_to:
  stack: all
  serverless: ga
products:
  - id: kibana
---

# {{kib}} privileges [kibana-privileges]

{{kib}} privileges grant users access to features within {{kib}}. Roles have privileges to determine whether users have write or read access.

To learn how to assign privileges to a role, refer to [Define roles in {{stack}} deployments](/deploy-manage/users-roles/cluster-or-deployment-auth/defining-roles.md) or [{{serverless-short}} project custom roles](/deploy-manage/users-roles/serverless-custom-roles.md).

Available features and privilege groups depend on the deployment type and, in {{serverless-short}}, the project type.

## Base privileges [_base_privileges]

Assigning a base privilege applies the same access level across all feature groups instead of setting a level for each feature.

:::{note}
Some features and sub-feature privileges are excluded from base privileges and must be granted individually.
:::

$$$kibana-privileges-all$$$

* **All**: Grants full read-write access.
* **Read**: Grants read-only access.
* **Customize**: Allows you to set the access level for each feature separately.



### Assigning base privileges [_assigning_base_privileges]

From the role management screen in {{stack}} deployments:

:::{image} /deploy-manage/images/kibana-assign-base-privilege.png
:alt: Assign base privilege
:screenshot:
:::

Using the [role APIs]({{kib-apis}}group/endpoint-roles):

```js
PUT /api/security/role/my_kibana_role
{
  "elasticsearch": {
    "cluster" : [ ],
    "indices" : [ ]
  },
  "kibana": [
    {
      "base": ["all"],
      "feature": {},
      "spaces": ["marketing"]
    }
  ]
}
```



## Feature privileges [kibana-feature-privileges]

Assigning a feature privilege grants access to a specific feature. For each feature, select the type of access you want to allow:

:::{include} /deploy-manage/_snippets/feature-privilege-access-levels.md
:::

:::{note}
Some features don't have a **Read** privilege.
:::

In role management, features are organized into the following groups.

% TODO: Elasticsearch row: link to the Elasticsearch catalog (issue 1704).

:::{table}
:widths: description

| Group | What it contains |
| --- | --- |
| **Analytics** | Privileges for the features you use to explore and visualize data. Refer to [Privileges in the Analytics group](#kibana-privileges-analytics). |
| **Universal Alerting** {applies_to}`observability: ga` {applies_to}`stack: ga 9.6+` | Privileges for {{alerting-v2-system}}. Refer to [Configure access to {{alerting-v2-system}}](/explore-analyze/alerting/esql/manage/configure-access.md). |
| **Elasticsearch** | Privileges for {{es}} features. |
| **Observability** | Privileges for Elastic {{observability}} features. Refer to [Observability {{kib}} privileges](/solutions/observability/get-started/observability-kibana-privileges.md). |
| **Security** | Privileges for {{elastic-sec}} features. Refer to [Security {{kib}} privileges](/solutions/security/manage/security-kibana-privileges.md). |
| **Management** | Privileges for the features you use to administer {{kib}} and your data. Refer to [Privileges in the Management group](#kibana-privileges-management). |
:::

### Sub-feature privileges [_sub_feature_privileges]

Some features allow for finer access control than the **All** and **Read** privileges. On {{stack}} deployments, this additional level of control is a [subscription feature](https://www.elastic.co/subscriptions).


### Assigning feature privileges [_assigning_feature_privileges]

From the role management screen in {{stack}} deployments:

:::{image} /deploy-manage/images/kibana-assign-subfeature-privilege.png
:alt: Assign feature privilege
:screenshot:
:width: 60%
:::

Using the [role APIs]({{kib-apis}}group/endpoint-roles):

```js
PUT /api/security/role/my_kibana_role
{
  "elasticsearch": {
    "cluster" : [ ],
    "indices" : [ ]
  },
  "kibana": [
    {
      "base": [],
      "feature": {
        "visualize_v2": ["all"],
        "dashboard_v2": ["read", "url_create"]
      },
      "spaces": ["marketing"]
    }
  ]
}
```

## Privileges in the Analytics group [kibana-privileges-analytics]

Each of the following privileges controls access to a different feature.

:::{table}
:widths: description

| Privilege | What it allows |
| --- | --- |
| **Discover** | Access [Discover](/explore-analyze/discover.md), and save and manage Discover sessions. Turn on **Customize sub-feature privileges** to grant individual Discover privileges. For the full list, refer to [Discover sub-feature privileges](#kibana-privileges-discover-subfeatures). |
| **Dashboard** | Access [dashboards](/explore-analyze/dashboards.md), and create and edit them. To add new visualizations or maps to a dashboard, users also need the **Visualize library** or **Maps** privilege. Turn on **Customize sub-feature privileges** to grant individual dashboard privileges. For the full list, refer to [Dashboard sub-feature privileges](#kibana-privileges-dashboard-subfeatures). |
| **Canvas** {applies_to}`serverless: unavailable` | Access [Canvas](/explore-analyze/visualize/canvas.md), and create and edit workpads. Turn on **Customize sub-feature privileges** to grant the reporting privilege. For details, refer to [Canvas sub-feature privileges](#kibana-privileges-canvas-subfeatures). |
| **Maps** | Access [Maps](/explore-analyze/visualize/maps.md), create and edit maps, and add maps to dashboards. |
| **Machine Learning** | Access [{{ml}}](/explore-analyze/machine-learning.md), and create and manage jobs and trained models.<br> {applies_to}`serverless: ga` {applies_to}`stack: ga 9.7+` **Read** also gives read access to saved {{data-sources}}, dashboards, Discover sessions, and visualizations. By default, **All** also gives write access. To learn what that allows and how to remove it, refer to [Machine Learning sub-feature privileges](#kibana-privileges-ml-subfeatures).<br> {applies_to}`stack: ga 9.0-9.6` This privilege grants the same access level to {{data-sources}}, dashboards, Discover sessions, and visualizations. |
| **Graph** {applies_to}`serverless: unavailable` | Access [Graph](/explore-analyze/visualize/graph.md), and create and edit graphs. |
| **Visualize library** | Access the [Visualize library](/explore-analyze/visualize.md), create and edit visualizations, and add visualizations to dashboards. Turn on **Customize sub-feature privileges** to grant individual Visualize library privileges. For the full list, refer to [Visualize library sub-feature privileges](#kibana-privileges-visualize-subfeatures). |
| **Agent Builder** {applies_to}`stack: ga 9.2+` | Access [{{agent-builder}}](/explore-analyze/ai-features/elastic-agent-builder.md), including agents, tools, and conversations.<br> {applies_to}`stack: ga 9.4+` Turn on **Customize sub-feature privileges** to grant individual {{agent-builder}} privileges. For the full list, refer to [{{agent-builder}} permissions](/explore-analyze/ai-features/agent-builder/permissions.md). |
| **Context Engine** {applies_to}`stack: experimental 9.6+` {applies_to}`serverless: experimental` | Access [{{context-engine}}](/explore-analyze/ai-features/context-engine.md). **Read** allows viewing AI indices and retrieving context. **All** also allows creating, editing, and deleting AI indices. Users need separate {{es}} index privileges to access backing indices and source data. |
| **Agent Builder - Semantic Metadata Layer (SML)** {applies_to}`stack: ga 9.5+` | Access the semantic metadata that {{agent-builder}} uses to interpret your data.<br> {applies_to}`stack: ga =9.5` This privilege is called **Agent Context Layer**. |
| **Workflows** {applies_to}`stack: ga 9.3+` | Access [Workflows](/explore-analyze/workflows.md), and create, edit, and run workflows. Turn on **Customize sub-feature privileges** to grant individual workflow privileges. For the full list, refer to [Workflows sub-feature privileges](#kibana-privileges-workflows-subfeatures). |
| **Proposed Actions** {applies_to}`stack: preview 9.6+` {applies_to}`serverless: preview` | View {{az-proposed-actions}}, which are recommendations an agent makes for a user to decide on. **All** also allows users to approve or decline them. |
| **Agentic Investigations** {applies_to}`stack: preview 9.6+` {applies_to}`serverless: preview` | View {{az-investigations}} and {{az-escalations}}. Turn on **Customize sub-feature privileges** to grant individual {{az-investigation}} and {{az-escalation}} privileges. For the full list, refer to [Agentic Investigations sub-feature privileges](#kibana-privileges-agentic-investigations-subfeatures). |
:::

### Discover sub-feature privileges [kibana-privileges-discover-subfeatures]

These privileges control specific actions in Discover. Selecting **All** includes everything in the following table.

:::{table}
:widths: description

| Privilege | What it allows |
| --- | --- |
| **Create Short URLs** | Create short URLs for Discover sessions, so that they can be shared. |
| **Store Background search** | Save the results of a long-running search, so that they can be viewed again without rerunning the search.<br> {applies_to}`stack: ga 9.0-9.1` This privilege is called **Store Search Sessions**. |
| **Generate CSV reports** | Export the results of a Discover session as a CSV file. |
:::

### Dashboard sub-feature privileges [kibana-privileges-dashboard-subfeatures]

These privileges control specific actions on dashboards. Selecting **All** includes everything in the following table.

:::{table}
:widths: description

| Privilege | What it allows |
| --- | --- |
| **Create Short URLs** | Create short URLs for dashboards, so that they can be shared. |
| **Store Background search** | Save the results of a long-running search, so that they can be viewed again without rerunning the search.<br> {applies_to}`stack: ga 9.0-9.1` This privilege is called **Store Search Sessions**. |
| **Generate PDF or PNG reports** | Export a dashboard as a PDF or PNG file. |
| **Generate CSV reports from Discover session panels** | Export the data behind a Discover session panel as a CSV file. |
:::

### Canvas sub-feature privileges [kibana-privileges-canvas-subfeatures]
```{applies_to}
serverless: unavailable
```

This privilege controls a specific action in Canvas. Selecting **All** includes everything in the following table.

:::{table}
:widths: description

| Privilege | What it allows |
| --- | --- |
| **Generate PDF reports** | Export a workpad as a PDF file. |
:::

### Machine Learning sub-feature privileges [kibana-privileges-ml-subfeatures]

```yaml {applies_to}
serverless: ga
stack: ga 9.7+
```

This privilege controls whether **Machine Learning** lets users save {{data-sources}}, dashboards, saved Discover sessions, and visualizations. Selecting **All** includes everything in the following table, so existing roles with **All** keep this access.

:::{table}
:widths: description

| Privilege | What it allows |
| --- | --- |
| **Manage data views, dashboards, saved Discover sessions and visualizations** | Save the dashboards, visualizations, and saved Discover sessions that come with a [supplied anomaly detection configuration](/explore-analyze/machine-learning/anomaly-detection/ootb-ml-jobs.md). Import these objects and {{data-sources}}, including over existing ones, with the [import saved objects API]({{kib-apis}}operation/operation-post-saved-objects-import). |
:::

To remove this access, turn on **Customize sub-feature privileges** and clear the checkbox. Users can still create jobs. With a supplied configuration, {{kib}} warns them that it creates the jobs only. You can also add this privilege to a **Read** role.

This privilege doesn't give access to the **Dashboards** or **Discover** apps. To create a {{data-source}} from the {{dfanalytics}} wizard, users also need **Data Views Management: All**. Access that other features grant still applies.

### Visualize library sub-feature privileges [kibana-privileges-visualize-subfeatures]

These privileges control specific actions in the Visualize library. Selecting **All** includes everything in the following table.

:::{table}
:widths: description

| Privilege | What it allows |
| --- | --- |
| **Create Short URLs** | Create short URLs for visualizations, so that they can be shared. |
| **Generate PDF or PNG reports** | Export a visualization as a PDF or PNG file. |
:::

### Workflows sub-feature privileges [kibana-privileges-workflows-subfeatures]

```yaml {applies_to}
stack: ga 9.3+
```

These privileges control specific actions on workflows. Selecting **All** includes every privilege in the following table except **Update managed workflows**, which you grant separately.

:::{table}
:widths: description

| Privilege | What it allows |
| --- | --- |
| **Create** | Create workflows. |
| **Update** | Edit existing workflows. |
| **Delete** | Delete workflows. |
| **Execute** | Run workflows. |
| **Read** | View workflows. |
| **Read Workflow Execution** | View the results of a workflow run, including its logs. |
| **Cancel Workflow Execution** | Stop a workflow that's currently running. |
| **Read managed workflows** {applies_to}`stack: ga 9.5+` | View the workflows that Elastic provides. |
| **Read managed workflow execution** {applies_to}`stack: ga 9.5+` | View the results of a managed workflow run. |
| **Update managed workflows** {applies_to}`stack: ga 9.5+` | Edit the workflows that Elastic provides. |
:::

:::{warning}
:applies_to: {"stack": "ga 9.6+", "serverless": "ga"}
When you edit a workflow that runs as a service account, subsequent runs continue to use that account's privileges. Your changes can therefore use privileges you don't personally have. Grant workflow edit access only to users you trust to use those privileges.

Adding, changing, or removing a service account assignment, and editing or deleting a workflow assigned to a service account, also require the `manage_security` cluster privilege. For account assignment instructions and required privileges, refer to [Run a workflow as a service account](/explore-analyze/workflows/authoring-techniques/run-workflow-as-service-account.md).
:::

### Agentic Investigations sub-feature privileges [kibana-privileges-agentic-investigations-subfeatures]

```yaml {applies_to}
stack: preview 9.6+
serverless: preview
```

These privileges control specific actions on {{az-investigations}} and {{az-escalations}}. Selecting **All** for **Agentic Investigations** includes **Manage investigations**, but not **Manage escalations**. Selecting **Read** includes only **View escalations**.

:::{table}
:widths: description

| Privilege | What it allows |
| --- | --- |
| **Manage investigations** | Assign {{az-investigations}} and change their status, including closing and reopening them. |
| **View escalations** | View {{az-escalations}}. |
| **Manage escalations** | Create {{az-escalations}}, add {{az-investigations}} to them, and change who is assigned to them. To close an {{az-escalation}}, you also need **Manage investigations**.|
:::

## Privileges in the Management group [kibana-privileges-management]

Each of the following privileges controls access to a different feature.

:::{table}
:widths: description

| Privilege | What it allows |
| --- | --- |
| **Streams** {applies_to}`stack: ga 9.1+` | Access [Streams](/solutions/observability/streams/streams.md), and change stream processing, retention, and routing.<br> {applies_to}`stack: ga =9.1` This privilege is in the **Observability** group. |
| **AI Anonymization** {applies_to}`stack: ga 9.4+` | Access [**GenAI Settings**](/explore-analyze/ai-features/manage-access-to-ai-assistant.md#genai-settings). This privilege doesn't control the anonymization of data sent to LLMs. |
| **Dev Tools** | Access [Console](/explore-analyze/query-filter/tools/console.md), {{searchprofiler}}, and Grok Debugger. Users also need the matching {{es}} cluster and index privileges for the requests they run. |
| **Advanced Settings** | Change the settings that control how {{kib}} behaves in a space, such as the default index pattern and date format. |
| **Data View Management** | Create and edit [{{data-sources}}](/explore-analyze/find-and-organize/data-views.md). |
| **Files Management** | Manage the files that other features store in {{kib}}. |
| **Shared images** | Upload and manage the images that other features reuse, such as dashboard panel images. |
| **Saved Objects Management** | Manage [saved objects](/explore-analyze/find-and-organize/saved-objects.md), including importing, exporting, and copying them between spaces. |
| **Saved Query Management** | Save and manage [queries](/explore-analyze/query-filter/tools/saved-queries.md) across all features that use them. |
| **Tag Management** | Create and edit [tags](/explore-analyze/find-and-organize/tags.md), and apply them to saved objects. |
| **Stack Rules** | Create and manage [{{stack}} rules](/explore-analyze/alerting.md), such as index threshold and {{es}} query rules. |
| **Stack Alerts** {applies_to}`stack: ga 9.5+` | View and manage the alerts that {{stack}} rules generate, without granting access to the rules themselves. |
| **Osquery** | Access [Osquery](/solutions/security/investigate/osquery.md), and run and save queries. Turn on **Customize sub-feature privileges** to grant individual Osquery privileges. For the full list, refer to [Osquery sub-feature privileges](#kibana-privileges-osquery-subfeatures). |
| **Actions and Connectors** | Create and manage [connectors](/deploy-manage/manage-connectors.md), and run the actions that rules and cases trigger. Turn on **Customize sub-feature privileges** to grant the endpoint security privilege. For details, refer to [Actions and Connectors sub-feature privileges](#kibana-privileges-actions-subfeatures). |
| **Cases** | Access [cases](/explore-analyze/cases.md), and create and edit them. Turn on **Customize sub-feature privileges** to grant individual case privileges. For the full list, refer to [Customize sub-feature privileges for cases](/explore-analyze/cases/control-case-access.md#cases-sub-feature-privileges). |
| **Inference Endpoints** | Create and manage [{{infer}} endpoints](/explore-analyze/elastic-inference/inference-api.md).<br> {applies_to}`stack: ga 9.0-9.3` This privilege is in the **Elasticsearch** group. |
| **Cloud Connect** {applies_to}`{stack: ga 9.3+, serverless: unavailable}` | Connect a cluster to {{ecloud}} services. This privilege appears on {{ece}} and self-managed clusters, but not on {{ech}}. |
| **Automatic Import** {applies_to}`stack: ga 9.4+` | Access [Automatic Import](/solutions/security/get-started/automatic-import.md), and create custom integrations from sample data. |
| **Data Set Quality** | Access the [Data Set Quality](/solutions/observability/data-set-quality-monitoring.md) page. Turn on **Customize sub-feature privileges** to grant individual data set quality privileges. For the full list, refer to [Data Set Quality sub-feature privileges](#kibana-privileges-data-set-quality-subfeatures). |
| **Fleet** | Access [{{fleet}}](/reference/fleet/manage-elastic-agents-in-fleet.md), and manage agents, agent policies, and {{fleet}} settings. Turn on **Customize sub-feature privileges** to grant individual {{fleet}} privileges. For the full list, refer to [{{fleet}} privileges and available actions](/reference/fleet/fleet-roles-privileges.md#fleet-roles-and-privileges-sub-features-table). |
| **Integrations** | Browse and install [integrations](/reference/fleet/manage-integrations.md). To install integrations or add them to agent policies, users also need [**All** for **Fleet** or its **Agent policies** sub-feature](/reference/fleet/fleet-roles-privileges.md#fleet-roles-and-privileges-integrations). |
| **Maintenance Windows** | Create and manage [maintenance windows](/explore-analyze/alerting/alerts/maintenance-windows.md), which suppress rule notifications for a scheduled period. |
| **Manage Scheduled Reports** {applies_to}`stack: ga 9.1+` | View and manage the [scheduled reports](/explore-analyze/report-and-share/automating-report-generation.md) of every user in the space. |
| **Query activity** {applies_to}`stack: ga 9.4+` | Access [Query activity](/deploy-manage/monitor/query-activity.md), and cancel long-running queries. |
| **Rules Settings** | Change the settings that apply to all rules in a space. Turn on **Customize sub-feature privileges** to grant individual rule settings privileges. For the full list, refer to [Rules Settings sub-feature privileges](#kibana-privileges-rules-settings-subfeatures). |
| **Stack Monitoring** {applies_to}`serverless: unavailable` | Access [{{stack}} monitoring](/deploy-manage/monitor/stack-monitoring.md). This privilege has no access levels to select: to grant access, assign the `monitoring_user` role. |
| **AI Assistant** {applies_to}`stack: removed 9.3+` | Change which AI Assistants are available, from the AI Assistant settings in {{stack}} Management.<br> {applies_to}`stack: ga =9.2` This privilege is called **AI Assistant Settings**. |
| **Setup guides** {applies_to}`stack: removed 9.2+` | Access the getting-started page that helps you ingest data and start using Search, {{observability}}, or Security. |
| **Entity Manager** {applies_to}`stack: removed 9.1+` | Access the Elastic Entity Model of hosts, containers, and services in {{observability}}. |
:::

### Osquery sub-feature privileges [kibana-privileges-osquery-subfeatures]

These privileges control specific parts of Osquery. Selecting **All** includes everything in the following table.

:::{table}
:widths: description

| Privilege | What it allows |
| --- | --- |
| **Live queries** | Run live queries against hosts, and view the results. **Read** allows viewing the results of queries that other users ran. Select **Run Saved queries** within this privilege to also allow running saved queries without being able to change them. |
| **Saved queries** | Create, edit, and delete saved queries. |
| **Packs** | Create, edit, and delete query packs, and schedule them to run against agent policies. |
:::

### Actions and Connectors sub-feature privileges [kibana-privileges-actions-subfeatures]

This privilege controls a specific action on connectors. Selecting **All** includes everything in the following table.

:::{table}
:widths: description

| Privilege | What it allows |
| --- | --- |
| **Execute** | Run the endpoint security connectors, which include SentinelOne, CrowdStrike, and Microsoft Defender for Endpoint. |
:::

### Data Set Quality sub-feature privileges [kibana-privileges-data-set-quality-subfeatures]

```yaml {applies_to}
stack: ga 9.1+
```

These privileges control specific actions on the **Data Set Quality** page. Selecting **All** includes everything in the following table.

:::{table}
:widths: description

| Privilege | What it allows |
| --- | --- |
| **Manage rules** | Create and edit the rules that alert on degraded documents. |
| **Manage alerts** | View and manage the alerts that those rules generate. |
:::

### Rules Settings sub-feature privileges [kibana-privileges-rules-settings-subfeatures]

These privileges control the settings that apply to all rules in a space. Selecting **All** includes everything in the following table.

:::{table}
:widths: description

| Privilege | What it allows |
| --- | --- |
| **Flapping detection** | Change the settings that control when an alert is treated as flapping between states. |
| **Alert deletion** {applies_to}`stack: ga 9.1+` | Change how long alerts are kept before they're deleted, and delete them on demand. |
:::




