---
navigation_title: Manage cases
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/manage-cases.html
  - https://www.elastic.co/guide/en/security/current/cases-open-manage.html
  - https://www.elastic.co/guide/en/observability/current/manage-cases.html
  - https://www.elastic.co/guide/en/serverless/current/security-cases-open-manage.html
  - https://www.elastic.co/guide/en/serverless/current/observability-create-a-new-case.html
applies_to:
  stack: ga
  serverless:
    observability: ga
    security: ga
products:
  - id: kibana
  - id: security
  - id: observability
  - id: cloud-serverless
description: Edit case details, run workflows on cases and observables, perform bulk actions, and export or import cases between spaces or across stack upgrades.
---

# Manage cases [manage-cases]

Browse the case list, edit case details, run workflows on cases, and perform bulk actions like deleting or updating multiple cases. You can also export and import cases between spaces or when upgrading to a new stack version.

## View and organize the case list [view-case-list]

```{applies_to}
stack: ga 9.5
```

The **Cases** page lists all the cases you can access. A summary at the top of the page shows counts for open, in-progress, and closed cases, along with the average time to close.

Use the view toggle to switch between two layouts:

- **List view** (default): Shows each case as a card with its ID, title, severity, status, alert count, assignees, author, last updated date, and comment count.
- **Table view**: Shows cases in rows and columns.

The following controls are shared across both views:

- **Sort**: In List view, order cases by newest or oldest first.
- **Fields** (List view) or **Columns** (Table view): Select which optional details to show. Options include tags, category, comments, alerts, events, dates, connector, external incident, description, and custom or template fields. You can also drag to reorder them.
- **Search and filters**: Narrow the list by text, status, severity, tags, categories, assignees, solution, or date range.

## Edit case details [edit-case-details]

To view a case, go to the **Cases** page and select its name. From the case details page you can:

- Edit the description.
- Add or edit comments. 
- {applies_to}`stack: ga 9.2+` Paste images directly into comments using {kbd}`cmd+v` (Mac) or {kbd}`ctrl+v` (Windows/Linux). Pasted images are preformatted in Markdown.
- Update assignees, status, and severity.
- Add or change connectors and push updates to external systems.
- {applies_to}`stack: ga 9.5` Edit the case title inline from the header.
- {applies_to}`stack: ga 9.5` [Send the case to an AI chat conversation](analyze-cases-with-ai.md) to summarize it or use it as context.

To attach alerts, files, observables, or visualizations to a case, refer to [Attach objects to cases](attach-objects-to-cases.md).

### Work with the case details view [case-details-view]

```{applies_to}
stack: ga 9.5
```

The case details page organizes information into editable sections:

- The **description** appears in its own panel that you can collapse or expand. An indicator shows when you have unsaved draft changes.
- A collapsible sidebar groups case attributes into sections you can edit in place, each with confirm and cancel controls:
  - **Attributes**: Assignees, severity, participants, tags, and category.
  - **Template fields**: Custom and template fields. When you apply a template, this section's title changes to the template's name (for example, **Compromised Account**).
  - **{{connectors-ui}}**: The external system the case is pushed to.

  Collapse the sidebar to give the main case content more room.

### Filter the activity feed [filter-case-activity]

```{applies_to}
stack: ga 9.5
```

The activity feed tracks a case's comments and history. To find specific entries, use the search box, filter by **Type** (**Comments** or **History**) or **Author**, and sort by **Newest first** or **Oldest first**. Select **Show more** to load additional entries, or **Clear filters** to return to the full feed.

#### See how an action started [case-activity-source]

```{applies_to}
serverless: ga
stack: ga 9.6+
```

Activity entries show which actions started outside the Cases UI. For those actions, the entry adds **via** and a source name after the username, for example *username* **via API**. The source can be one of the following:

- **Agent**: An [{{agent-builder}}](analyze-cases-with-ai.md) agent ran the action. If you can access that chat, the agent name is a link that opens it.
- **Workflow**: A [workflow](/explore-analyze/workflows.md) ran the action. If you can access workflows, the workflow name is a link to the workflow or its execution.
- **Rule**: A rule ran the action.
- **Attack Discovery**: [Attack Discovery](/solutions/security/ai/attack-discovery/index.md) ran the action.
- **API**: A request to the Cases API ran the action.

To limit the feed to certain sources, use the **Source** filter. Along with the sources in the previous list, you can select **User** to find actions taken directly in the Cases UI. Those entries don't show **via**. Select **Not recorded** to find entries with no recorded source, such as activity from before {{kib}} started recording sources. You can select more than one source, for example **Agent** and **Workflow** to see only changes that agents and workflows made.

## Apply a template to a case [apply-case-template]

```{applies_to}
stack: ga 9.5+
serverless: ga
```

You can apply a different [case template](manage-case-templates.md) to an existing case. Open the case, select **Apply template** from the case actions menu, then choose an enabled template. Applying a template updates the case's fields. It doesn't change the case's existing connector.

## Run a workflow on cases [run-workflow-from-case]

```{applies_to}
stack: ga 9.6+
serverless: ga
```

Run an [Elastic workflow](/explore-analyze/workflows.md) on cases, observables, or attached alerts and events without leaving the case. For example, enrich an IP address observable or start a response on a host. The case's activity feed records who ran which workflow, and on what.

Before you begin, make sure that:

- You meet the [workflows prerequisites](/explore-analyze/workflows/get-started/build-your-first-workflow.md#workflows-prerequisites).
- Your role has **Cases: All** for every case you select. If you lack it for any selected case, the workflow doesn't run on any of them.
- Your role has the **Execute** [Workflows sub-feature privilege](/deploy-manage/users-roles/cluster-or-deployment-auth/kibana-privileges.md#kibana-privileges-workflows-subfeatures). **Cases: All** doesn't include it.

If you're missing any of these, **Run workflow** doesn't appear.

To run a workflow:

1. Select what you want the workflow to act on:

    * **A case**: Open the case, then select **Run workflow** from the case actions menu.
    * **Up to 10 cases**: On the **Cases** page, select the cases, then select **Bulk actions** → **Run workflow**. For one case, you can also select **Run workflow** from the case's row actions.
    * **Observables**: In the case's **Observables** section, select **Run workflow** from an observable's actions menu {icon}`boxes_vertical`. For several observables, select their checkboxes, then select **Bulk actions** → **Run workflow**. Observables require the appropriate [subscription](/explore-analyze/cases/attach-objects-to-cases.md#add-case-observables).
    * **Attached alerts or events**: In an {{elastic-sec}} case, select **Run workflow** from an attached alert's or event's actions menu. For several, select them, then select **Run workflow** from the bulk actions menu.

2. In the **Select workflow** dialog, select an enabled workflow. If your administrator set [available workflow tags](/explore-analyze/cases/configure-case-settings.md#cases-workflow-tags), the list shows only workflows with those tags.
3. Select **Run workflow**. If the workflow has required inputs, {{kib}} asks for them first.

The workflow runs once for everything you selected, not once per case. To follow its progress, select **View workflow execution** in the confirmation message. The workflow gets the IDs of the selected items in `event`. For the fields it can use, refer to [Data from Run workflow actions](/explore-analyze/workflows/triggers/manual-triggers.md#manual-triggers-run-workflow-data).

Each selected case gets an activity entry that names the workflow and what it ran on, such as *username* ran *workflow name* on 2 observables. If your role has the **Read** and **Read Workflow Execution** Workflows privileges, the workflow name links to the execution.

Running a workflow from the {{elastic-sec}} **Alerts** page doesn't add a case activity entry, even if the alert is attached to a case. To record the run on the case, run the workflow from inside the case.

A case can hold up to 10,000 activity entries. When a case reaches that limit, the workflow doesn't run. If the workflow starts but {{kib}} can't add the activity entry, a warning tells you so. The workflow still runs.

## Bulk-manage cases [bulk-manage-cases]

From the **Cases** page, select one or more cases to perform bulk actions such as deleting cases or changing their status, severity, assignees, or tags. {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` To run a workflow on up to 10 selected cases, refer to [Run a workflow on cases](#run-workflow-from-case).

## Export and import cases [export-import-cases]

Use export and import to move cases between {{kib}} spaces. Exports are saved as newline-delimited JSON (`.ndjson`) files and include user actions, text string comments, and any attached Lens visualizations, dashboards, maps, or Discover sessions that reference a saved object.

:::{note}
Files, alerts, and Timelines attached to the case are **not** included. You must re-add them after importing. 

Before importing cases, also ensure that any referenced saved objects (such as Lens visualizations, dashboards, maps, or Discover sessions) already exist in the destination space, otherwise those references won't work.
:::

### Export cases [cases-export]

1. Find **Saved Objects** in the navigation menu or by using the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).
2. Filter by type or search by case title to find the cases you want to export.
3. Select one or more cases, then click **Export**.
4. In the export dialog, keep **Include related objects** enabled to include connectors, then click **Export**.

### Import cases [cases-import]

1. Find **Saved Objects** in the navigation menu or by using the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md), then click **Import**.
2. Select the `.ndjson` file containing the exported cases.
3. Configure the import options and click **Import**.
4. Review the import log, then click **Done**.

If the imported case had connectors attached, you'll be prompted to re-authenticate them. Click **Go to connectors** and complete the required steps.