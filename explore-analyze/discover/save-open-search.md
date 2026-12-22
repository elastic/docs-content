---
navigation_title: Save and manage sessions
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/save-open-search.html
applies_to:
  stack: ga
  serverless: ga
type: how-to
products:
  - id: kibana
description: Save a Discover session to reuse its queries, filters, and view. Find, open, import, duplicate, and delete sessions, or restore an earlier version of one.
---

# Save and manage Discover sessions [save-open-search]

When an exploration is worth coming back to, save it as a Discover session. The session keeps your queries, filters, columns, and view, so you can reopen the same exploration later or put it on a dashboard.

{{kib}} stores every saved session in the *library*, the place that the **Open session** list in **Discover** and the dashboards that use your sessions read from.

## Before you begin [save-search-requirements]

The privileges you need depend on what you do on this page:

- **Save a session, or save it as a new session:** The **All** privilege for the **Discover** feature in {{product.kibana}}. If you don't have it, **Discover** shows a **Read only** badge in the header and the **Save** button isn't visible.
- **Add the session to a dashboard when you save it:** The privileges to access and create dashboards, in addition to the **All** privilege for **Discover**. Without them, the **Add to dashboard** option isn't available.
- **Open a saved session:** Access to **Discover**.
- **Rename or delete saved sessions:** Edit or delete access to saved objects, which the {{saved-objects-app}} feature grants. You reach this from the **Open Discover session** flyout, where you open sessions.
- **Import a session, delete the open session, or restore an earlier version:** {applies_to}`serverless: ga` {applies_to}`stack: ga 9.7+` The **All** privilege for the **Discover** feature. Without it, **Import session** and **Delete session** aren't available, and **History** lets you view and compare versions but not restore one.

For more information, refer to [Granting access to {{kib}}](elasticsearch://reference/elasticsearch/roles.md).

The following screenshot shows the **Read only** badge:

:::{image} /explore-analyze/images/kibana-read-only-badge.png
:alt: Example of Discover's read only access indicator in the {{product.kibana}} header
:screenshot:
:::

## Save a Discover session [_save_a_discover_session]

When you save, all open [tabs](work-with-tabs.md) are saved to the session.

1. When you've created a view worth saving, select **Save** in the application menu.
2. Enter a **Title** for the session.
3. Optional: Enter a **Description**, and add [**Tags**](../find-and-organize/tags.md).
4. Optional: If the session's data has a time field, turn on **Store time with Discover session** to save the current time filter and refresh interval with it.
5. {applies_to}`serverless: ga` {applies_to}`stack: ga 9.5` Optional: When you save a new session, use **Add to dashboard** to also add the session as a panel on a dashboard. Select **New** to create a dashboard, **Existing** to select one, or **None** to skip. The session is saved to the library in all cases.
6. Select **Save**.

**Result:** The session is saved and appears in the **Open Discover session** flyout. To reload it later, refer to [Open a saved Discover session](#open-discover-session).

A Discover session stores the following elements for each of its tabs:

- The query mode ({{esql}} or classic)
- The query text and filters
- The {{data-source}}
- If you turned on **Store time with Discover session**, the selected time filter and refresh interval
- The current view of **Discover**, including the document table layout, the chart, and any {{esql}} [variable controls](esql-variable-controls.md)
- {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` The **JSON** view of the document table, including how each tree is displayed. Refer to [View documents as JSON](document-explorer.md#document-explorer-view-mode).
- {applies_to}`serverless: preview` {applies_to}`stack: preview 9.6+` The {icon}`bolt` **Fast mode** setting in {{esql}} mode. Refer to [Use Fast mode](/explore-analyze/query-filter/languages/esql-kibana.md#esql-kibana-fast-mode-toggle).

To work with the tabs of a session, refer to [Run multiple explorations with tabs in Discover](work-with-tabs.md).

## Open a saved Discover session [open-discover-session]

To go back to a session you saved, or to find one that a teammate saved, open it from **Discover**.

1. In the application menu, select {icon}`ellipsis` **More** → **Open session**. The **Open Discover session** flyout lists the saved sessions.
2. To find a session, enter part of its title in the search box, or filter the list by tag. When the search box is empty, you can also sort the list by selecting the **Title** column header.
3. Select the session.

**Result:** The session opens in **Discover**. If it uses a different {{data-source}} than the one currently selected, **Discover** switches to it. The query mode that the session used is also selected automatically.

To rename, delete, or otherwise manage your saved sessions, select **Manage Discover sessions** in the flyout. The button opens the [{{saved-objects-app}}](../find-and-organize/saved-objects.md) page, filtered to Discover sessions. It appears if your role lets you edit or delete saved objects.


## Import a Discover session from a JSON file [import-discover-session]
```{applies_to}
serverless: ga
stack: ga 9.7+
```

To copy a Discover session into another space or deployment, import a JSON file that holds the session definition. You can get one with [**Export JSON**](export-discover-session.md#export-discover-session-json), or from the `data` object in a response of the [Discover sessions API]({{kib-apis}}group/endpoint-discover-sessions). The new session has the tabs, time filter, and refresh interval that the file includes. If you export with **Export only the current tab** on, that's one tab. {{kib}} also checks the file before it imports it, so you can see what it leaves out.

1. In the application menu, select {icon}`ellipsis` **More** → **Open session**.
2. In the **Open Discover session** flyout, select {icon}`upload` **Import session**.
3. Under **Select a JSON file**, select your file. The file can be up to 1 MB. {{kib}} checks it right away.
4. Review the messages in the flyout. If {{kib}} shows an error, select a different file. If it shows a warning, review it before you continue.
5. Select **Import**.

**Result:** {{kib}} creates a new session from the file, shows a confirmation message, and opens the session. Importing doesn't update an existing session.

An error keeps **Import** unavailable. This can happen when the file is too large, isn't valid JSON, or isn't a full session definition. For a file that {{kib}} can't import, select **Show details** to see why.

A warning leaves **Import** available:

- **Unsupported properties were removed:** The file has properties that a Discover session doesn't support, and {{kib}} leaves them out. Select **Show details** to see them.
- **Review import warnings:** The session refers to items such as data views or tags, which must exist in your space. Select **Show details** to see the type and ID of each item. This warning also lists any removed properties.

If you have an NDJSON file from a saved objects export, import it from the [{{saved-objects-app}}](../find-and-organize/saved-objects.md) page instead.

## Rename a Discover session [rename-discover-session]
```{applies_to}
serverless: ga
stack: ga 9.6+
```

This does not apply to {{kib}} spaces that use the **Classic** solution view.

To rename a session:

1. In **Discover**, select the session title at the top of the page. The title becomes a text field.
2. Enter the new title.
3. Press {kbd}`enter` or select outside the field to confirm the new title. To keep the current title, press {kbd}`esc` instead.
4. If the session isn't saved yet, the **Save Discover session** dialog opens with your title in the **Title** field. Select **Save** to save the session.

A session that you've already saved takes the new title right away, and changes in your open tabs that you haven't saved stay unsaved. If you close the dialog without saving a new session, the title goes back to **New session**.

## Duplicate a Discover session [_duplicate_a_discover_session]

To start a new session from an existing one, save a copy under a new title. The steps depend on your version.

::::{applies-switch}

:::{applies-item} { stack: ga 9.4+, serverless: ga }
1. In **Discover**, open the Discover session that you want to duplicate.
2. In the application menu, from the menu next to **Save**, select **Save as**. The **Save Discover session** dialog opens.
3. Enter a **Title** for the new session, and optionally a **Description** and [**Tags**](../find-and-organize/tags.md).
4. {applies_to}`serverless: ga` {applies_to}`stack: ga 9.5` Optional: In **Add to dashboard**, decide whether to also add the session as a panel on a dashboard. Select **New** to create a dashboard, **Existing** to select one, or **None** to skip. The session is saved to the library in all cases.
5. Select **Save**.
:::

:::{applies-item} { stack: ga 9.0-9.3 }
1. In **Discover**, open the Discover session that you want to duplicate.
2. In the application menu, select **Save**.
3. Enter a new name for the session.
4. Turn on **Save as new Discover session**.
5. Select **Save**.
:::

::::

**Result:** A new Discover session is saved with the title you entered.

## Restore an earlier version of a Discover session [restore-discover-session]
```{applies_to}
serverless: ga
stack: ga 9.7+
```

If a change that you saved turns out to be a mistake, you can go back to an earlier version of the session. Each time you save a session and its content changes, {{kib}} records a new version with a number (v1, v2, and so on), the name of the user who saved it, and the time. This includes saves through the [Discover sessions API]({{kib-apis}}group/endpoint-discover-sessions). Saving without changing anything doesn't create a version, and changes saved before version history was available aren't recorded.

Before you restore, save any changes that you want to keep. Restoring replaces every tab of the open session, including changes that you haven't saved, and **History** doesn't warn you about them. Saving first records those changes as a version that you can restore later.

To restore an earlier version:

1. In **Discover**, open the session. In the application menu, select {icon}`ellipsis` **More** → **History**.
2. In the **Version history** list, select a version to preview it. The preview shows the session definition as JSON, including every tab. The current version is marked with a **Current version** badge. To see exactly what changed, [compare it with another version](#compare-discover-session-versions).
3. Select **Restore**, or from the **Version actions** menu {icon}`boxes_vertical` on the version, select **Restore this version**.
4. Confirm the restore. {{kib}} saves the restored version as a new version, which appears at the top of the list with a note such as **Restored from v3**. Restoring never rewinds the history. The earlier versions stay in the list.

**Result:** The open session shows the restored version in every tab. To close **History** and return to the session, select **Back to Discover**.

**History** isn't available for a session that you haven't saved yet, or when you edit a session from a dashboard. The current version has no restore option. **Restore** also isn't available if you don't have the **All** privilege for **Discover**, or if the session is managed by Elastic.

### Compare two versions of a Discover session [compare-discover-session-versions]

To see exactly what changed between two saved versions, for example before you restore one, open **History** and compare from the **Version history** list:

- Select the changes link on a version, such as **3 changes**, to compare it with the version before it.
- To compare the selected version with a different one, from the **Version actions** menu {icon}`boxes_vertical` on that other version, select **Compare to this version**.

**Result:** {{kib}} shows the differences as JSON, with a **Comparing with** label for the version it's compared against. Use **Previous change** and **Next change** to step through the changes one at a time. To switch between **Unified** and **Split** views, select **Settings** {icon}`controls` and then a **Comparison mode**.

## Delete a Discover session [delete-discover-session]
```{applies_to}
serverless: ga
stack: ga 9.7+
```

To remove a session that you no longer need, delete it while it's open in **Discover**. Deleting is permanent. You can't recover a deleted session.

1. In **Discover**, open the session that you want to delete.
2. In the application menu, select {icon}`ellipsis` **More** → {icon}`trash` **Delete session**.
3. In the confirmation dialog, select **Delete**.

**Result:** {{kib}} deletes the session, shows a confirmation message, and starts a new session in **Discover**.

**Delete session** isn't available for a session that you haven't saved yet, for a session that is managed by Elastic, or when you edit a session from a dashboard. To delete several sessions at once, or sessions that aren't open, use **Manage Discover sessions** in the [**Open Discover session** flyout](#open-discover-session).

## Next steps

- [Use Discover sessions in dashboards](use-sessions-in-dashboards.md): Add the session, its chart, or its table to a dashboard.
- [Export results and sessions from Discover](export-discover-session.md): Take the results or the session definition elsewhere.
- {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` [Discover sessions API reference]({{kib-apis}}group/endpoint-discover-sessions): Create, update, and deploy sessions from code.

## Related pages [save-open-search-related]

- [How Discover works](discover-get-started.md)
- [How to query in Discover's {{esql}} mode](use-esql.md)
