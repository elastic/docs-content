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
- {applies_to}`serverless: ga` {applies_to}`stack: ga 9.7+` **Import a session, delete the open session, or restore an earlier version:** The **All** privilege for the **Discover** feature. Without it, **Import session** and **Delete session** aren't available, and **History** lets you view and compare versions but not restore one.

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

If **Discover** reports a missing {{data-source}}, [recover the session](#recover-discover-session).

To rename, delete, or otherwise manage your saved sessions, select **Manage Discover sessions** in the flyout. The button opens the [{{saved-objects-app}}](../find-and-organize/saved-objects.md) page, filtered to Discover sessions. It appears if your role lets you edit or delete saved objects.


## Import a Discover session from a JSON file [import-discover-session]
```{applies_to}
serverless: ga
stack: ga 9.7+
```

To import a Discover session, you can use a JSON file that holds the session definition. To get the file, export the session with [**Export JSON**](export-discover-session.md#export-discover-session-json), or save only the `data` object of a [Discover sessions API]({{kib-apis}}group/endpoint-discover-sessions) response as a JSON file. The new session has the tabs, time filter, and refresh interval that the file includes.

If you have an NDJSON file from a saved objects export, import it from the [{{saved-objects-app}}](../find-and-organize/saved-objects.md) page instead.

1. In the application menu in Discover, select {icon}`ellipsis` **More** → **Open session**.
2. In the **Open Discover session** flyout, select {icon}`upload` **Import session**.
3. Under **Select a JSON file**, select your file. The file can be up to 1 MB. {{kib}} checks the file.
4. Review the messages in the flyout. If {{kib}} shows an error or a warning, refer to [Fix import errors and warnings](#import-discover-session-messages).
5. Select **Import**.

**Result:** The session is imported and already saved in your space, so you don't need to select **Save**. {{kib}} shows a confirmation message and opens the session. Importing never updates an existing session. Importing the same file again creates another session.

### Fix import errors and warnings [import-discover-session-messages]

{{kib}} checks the file as soon as you select it. If it finds an error, you can't import the file until you fix the file and select it again. If it finds only warnings, you can still import the file.

| Message | What it means | What to do |
|---|---|---|
| The selected file is too large. The maximum size is 1 MB. | The file is larger than 1 MB. | Export the session again with [**Export only the current tab**](export-discover-session.md#export-discover-session-json) turned on, one tab at a time, and import each file. Each file creates its own session. If a single tab is still too large, shorten its query or remove unneeded filters and columns before you export. |
| The selected file does not contain valid JSON. | The file has a syntax error, or it holds more than one JSON document, as an NDJSON file does. | Open the file in a text editor and look for a syntax error, such as a missing comma or a bracket that isn't closed. |
| The file could not be imported. | {{kib}} can't validate the file, for example because it isn't a full Discover session definition. | Select **Show details** to see why {{kib}} rejected the file, such as a missing property or a property that it doesn't recognize. Then correct that property in the file, or export the session again. A valid file comes from **Export JSON**, or holds only the `data` object of a Discover sessions API response. A file with the whole API response isn't valid. If **Show details** doesn't appear, check the file and try again later. If the error persists, contact your administrator. |
| Unsupported properties were removed. | The file has content that {{kib}} can't import, such as a control that isn't valid. {{kib}} leaves it out of the imported session. | Select **Show details** to see what {{kib}} removed. To keep it, correct it in the file and select the file again before you select **Import**. |
| Review import warnings. | The session refers to related items, such as data views or tags. {{kib}} imports only the session. This warning also lists any removed properties. | Select **Show details** to see the type and ID of each item. Make sure that these items exist in the space where you import. |

If the import fails after you select **Import**, {{kib}} shows an error notification and doesn't create a session. Try again later. If the error persists, contact your administrator.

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

You can browse the earlier versions of a session, compare them, and restore one. Each time you save a session and its content changes, {{kib}} records a new version with a number (v1, v2, and so on), the name of the user who saved it, and the time. This includes saves through the [Discover sessions API]({{kib-apis}}group/endpoint-discover-sessions). Saving without changing anything doesn't create a version, and changes saved before version history was available aren't recorded. By default, versions are kept indefinitely.

Before you restore, save any changes that you want to keep. Restoring replaces every tab of the open session and discards changes that you haven't saved. Saving first records those changes as a version that you can restore later.

To restore an earlier version:

1. In **Discover**, open the session. In the application menu, select {icon}`ellipsis` **More** → **History**. **History** is unavailable until you save the session for the first time.
2. In the **Version history** list, select a version to preview it. The preview shows the session definition as JSON, including every tab. The current version is marked with a **Current version** badge. To see exactly what changed, [compare it with another version](#compare-discover-session-versions).
3. Select **Restore**, or from the **Version actions** menu {icon}`boxes_vertical` on the version, select **Restore this version**. The current version has no restore option.
4. Confirm the restore. {{kib}} saves the restored version as a new version, which appears at the top of the list with a note such as **Restored from v3**. Restoring doesn't remove any version, including the ones saved after the version that you restore.

**Result:** The open session shows the restored version in every tab.

To leave without restoring anything, select **Back to Discover**.

**History** also isn't available when you edit a session from a dashboard. **Restore** isn't available if you don't have the **All** privilege for **Discover**, or if the session is managed by Elastic.

### Compare two versions of a Discover session [compare-discover-session-versions]

To see exactly what changed between two saved versions, for example before you restore one, open **History** and compare from the **Version history** list:

1. In the **Version history** list, select one of the two versions to preview it.
2. From the **Version actions** menu {icon}`boxes_vertical` on the other version, select **Compare to this version**. The current version has no **Version actions** menu. To compare an earlier version with the current one, select the current version in the previous step.

**Result:** {{kib}} shows the differences as JSON, with a **Comparing with** label for the version it's compared against. Use **Previous change** and **Next change** to step through the changes one at a time. To switch between **Unified** and **Split** views, select **Settings** {icon}`controls` and then a **Comparison mode**.

## Delete a Discover session [delete-discover-session]

To remove a session that you no longer need, delete it while it's open in **Discover**, or from the {{saved-objects-app}} page. Deleting is permanent. You can't recover a deleted session.

### Delete the open session [delete-open-discover-session]
```{applies_to}
serverless: ga
stack: ga 9.7+
```

1. In **Discover**, open the session that you want to delete.
2. In the application menu, select {icon}`ellipsis` **More** → {icon}`trash` **Delete session**.
3. In the confirmation dialog, select **Delete**.

**Result:** {{kib}} deletes the session, shows a confirmation message, and starts a new session in **Discover**.

**Delete session** isn't available for a session that you haven't saved yet, for a session that is managed by Elastic, or when you edit a session from a dashboard.

### Delete sessions from the Saved Objects page [delete-discover-sessions-saved-objects]

To delete one or several sessions, including sessions that aren't open, select **Manage Discover sessions** in the [**Open Discover session** flyout](#open-discover-session). The [{{saved-objects-app}}](../find-and-organize/saved-objects.md#saved-objects-view-and-delete) page opens, filtered to Discover sessions. Select the checkbox of each session that you want to delete, and then select **Delete**.

## Recover a Discover session when a data view is missing [recover-discover-session]

If a saved session uses a [deleted {{data-source}}](../find-and-organize/data-views/delete-data-view.md) in classic mode, the session stays in the library. How you recover it depends on your version.

::::{applies-switch}

:::{applies-item} { serverless: ga, stack: ga 9.7+ }
You can [open the session](#open-discover-session) and replace the missing {{data-source}} in each affected tab without losing its query or columns. {{esql}} tabs open as usual.

1. In each tab that shows **Data view not found**, open **Select a data view**.
2. Select a {{data-source}} that covers the indices and fields the tab uses. If none matches and you have the required privileges, select [**Create a data view**](../find-and-organize/data-views/create-data-view.md).
3. Check the filters and sort order in each affected tab. **Discover** disables scripted filters from the deleted {{data-source}}.
4. [Save the session](#_save_a_discover_session).

**Result:** When you reopen the session, each affected tab uses the {{data-source}} you selected.
:::

:::{applies-item} { stack: ga 9.0-9.6 }
**Discover** redirects you to **{{stack-manage-app}}** instead of opening the session. To reopen the session, recreate the missing {{data-source}} with its original ID:

1. Copy the {{data-source}} ID from the **Saved object is missing** warning.
2. When you [create a {{data-source}}](../find-and-organize/data-views/create-data-view.md#create-data-view-steps), use the original index pattern.
3. Select **Show advanced settings** and enter the ID you copied in **Custom data view ID**.
4. Save the {{data-source}} and [reopen the session](#open-discover-session).

**Result:** The session opens with the new {{data-source}}. {{kib}} doesn't restore the deleted {{data-source}}'s settings.

If you can't recreate the {{data-source}}, [save a new session](#_save_a_discover_session) with a different {{data-source}}.
:::

::::

## Next steps

- [Use Discover sessions in dashboards](use-sessions-in-dashboards.md): Add the session, its chart, or its table to a dashboard.
- [Export results and sessions from Discover](export-discover-session.md): Take the results or the session definition elsewhere.
- {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` [Discover sessions API reference]({{kib-apis}}group/endpoint-discover-sessions): Create, update, and deploy sessions from code.

## Related pages [save-open-search-related]

- [How Discover works](discover-get-started.md)
- [How to query in Discover's {{esql}} mode](use-esql.md)
