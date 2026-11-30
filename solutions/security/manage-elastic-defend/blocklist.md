---
mapped_pages:
  - https://www.elastic.co/guide/en/security/current/blocklist.html
  - https://www.elastic.co/guide/en/serverless/current/security-blocklist.html
applies_to:
  stack: all
  serverless:
    security: all
products:
  - id: security
  - id: cloud-serverless
---

# Blocklist


The blocklist allows you to prevent specified applications from running on hosts, extending the list of processes that {{elastic-defend}} considers malicious. This helps ensure that known malicious processes aren’t accidentally executed by end users.

The blocklist is not intended to broadly block benign applications for non-security reasons; only use it to block potentially harmful applications. To compare the blocklist with other endpoint artifacts, refer to [](/solutions/security/manage-elastic-defend/optimize-elastic-defend.md).

::::{admonition} Requirements
* In addition to configuring specific entries in the **Blocklist** UI, you must also ensure that the blocklist is enabled on the {{elastic-defend}} integration policy in the [Malware protection settings](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#malware-protection). This setting is enabled by default.
* You must have the **Blocklist** [privilege](/solutions/security/configure-elastic-defend/elastic-defend-feature-privileges.md) or the appropriate user role to access this feature.
::::


By default, a blocklist entry is recognized globally across all hosts running {{elastic-defend}}. You can also assign a blocklist entry to specific {{elastic-defend}} integration policies, which blocks the process only on hosts assigned to that policy.

## Add a blocklist entry [add-blocklist-entry]

To add a blocklist entry:

1. Depending on your version, do one of the following:

   ::::{applies-switch}
   :display: list

   :::{applies-item} { serverless: ga, stack: ga 9.4+ }
   Go to the **Artifacts** page using the navigation menu or the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md), then select the **Blocklist** tab.
   :::

   :::{applies-item} stack: ga 9.0-9.3
   Go to the **Blocklist** page using the navigation menu or the global search field.
   :::
   ::::
 
2. Click **Add blocklist entry**. The **Add blocklist** flyout appears.
3. Fill in these fields in the **Details** section:

    1. `Name`: Enter a name to identify the application in the blocklist.
    2. `Description`: Enter a description to provide more information on the blocklist entry (optional).

4. In the **Conditions** section, enter the following information about the application you want to block:

    1. `Select operating system`: Select the appropriate operating system from the drop-down.
    2. `Field`: Select a field to identify the application being blocked:

        * `Hash`: The MD5, SHA-1, or SHA-256 hash value of the application’s executable.
        * {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` `File name`: The name of the application’s executable, without its directory path (for example, `setup.exe`).
        * `Path`: The full file path of the application’s executable.
        * `Signature`: (Windows only) The name of the application’s digital signer.

            ::::{tip}
            To find the signer’s name for an application, go to **Discover** and query the process name of the application’s executable. For example, for a McAfee security binary, enter `FROM logs-endpoint.events.* | WHERE process.name == "mctray.exe"` in {{esql}} mode, or `process.name : "mctray.exe"` in classic mode. Then, search the results for the `process.code_signature.subject_name` field, which contains the signer’s name (for example, `McAfee, Inc.`).
            ::::

    3. `Operator`: Select how the condition matches the value:

        * `is one of`: Matches any of the values you enter. This is the only operator available for `Hash` conditions.
        * `is`: Matches one exact value. Available for `Signature` conditions only.
        * {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` `matches`: Matches one value that can include wildcards, such as `C:\Program Files\*\setup.exe`. This operator is available for `Path` and `File name` conditions only. Available wildcards are `?` (match one character) and `*` (match zero or more characters).

            ::::{note}
            Blocklist entries don’t require escaping special characters. Enter paths and file names exactly as they appear on the host (for example, `C:\Windows\explorer.exe`).
            ::::

            ::::{important}
            Using wildcards can affect {{elastic-endpoint}} performance, so make them as specific as possible.
            ::::

    4. `Value`: Enter the value for the selected field. With the `is one of` operator, you can enter multiple values (such as a list of known malicious hash values) individually or paste a comma-delimited list, then press **Return**. The other operators accept a single value.

        ::::{note}
        Hash values must be valid to add them to the blocklist.
        ::::

5. Select an option in the **Assignment** section to assign the blocklist entry to a specific integration policy:

    * `Global`: Assign the blocklist entry to all {{elastic-defend}} integration policies.
    * `Per Policy`: Assign the blocklist entry to one or more specific {{elastic-defend}} integration policies. Select each policy where you want the blocklist entry to apply.

        ::::{note}
        You can also select the `Per Policy` option without immediately assigning a policy to the blocklist entry. For example, you could do this to create and review your blocklist configurations before putting them into action with a policy.
        ::::

6. Click **Add blocklist**. The new entry is added to the **Blocklist** UI.
7. When you’re done adding entries to the blocklist, ensure that the blocklist is enabled for the {{elastic-defend}} integration policies that you just assigned:

    1. Go to the **Policies** page, then click on an integration policy.
    2. On the **Policy settings** tab, ensure that the **Malware protections** and **Blocklist** toggles are switched on. Both settings are enabled by default.

::::{tip}
:applies_to: { stack: ga 9.4+, serverless: ga }

To add multiple blocklist entries at once, you can import an NDJSON file instead. Refer to [Import and export blocklist entries](#import-export-blocklist).
::::


## View and manage the blocklist [manage-blocklist]

The **Blocklist** UI displays all the blocklist entries that have been added to the {{security-app}}. To refine the list, use the search bar to search by name, description, or field value.

:::{image} /solutions/images/security-blocklist.png
:alt: blocklist
:screenshot:
:::


### Import and export blocklist entries [import-export-blocklist]

```{applies_to}
stack: ga 9.4+
serverless: ga
```

::::{admonition} Requirements
* To export blocklist entries, you need the **Blocklist: Read** [privilege](/solutions/security/configure-elastic-defend/elastic-defend-feature-privileges.md).
* To import per-policy items, you need the **Blocklist: All** privilege.
* To import global items, you need the **Blocklist: All** and the **Global artifact management: All** privilege.
* To import items to a different space, you need the **Global artifact management: All** privilege.
::::

You can import and export blocklist entries as NDJSON files:

- **When the list is empty**: Click **Import blocklist entries**.
- **When the list has entries**: Click the actions menu {icon}`boxes_vertical`, then select **Import blocklist entries** or **Export blocklist entries**.

::::{note}
The imported file must be an NDJSON file exported from {{kib}}. Files exported from third-party software are not supported.
::::

When you import an NDJSON file, the imported blocklist entries are appended to your existing entries — existing entries are not removed or overwritten.

Items are processed individually on import — per-policy items that are not visible in the current space are skipped, while the remaining items are imported.

If an imported per-policy item is assigned to a policy that doesn't exist in the current environment, the item is imported with the policy assignment removed.


### Edit a blocklist entry [edit-blocklist-entry]

You can individually modify each blocklist entry. You can also change the policies that a blocklist entry is assigned to.

To edit a blocklist entry:

1. Click the actions menu (**…**) for the blocklist entry you want to edit, then select **Edit blocklist**.
2. Modify details as needed.
3. Click **Save**.


### Delete a blocklist entry [delete-blocklist-entry]

You can delete a blocklist entry, which removes it entirely from all {{elastic-defend}} policies. This allows end users to access the application that was previously blocked.

To delete a blocklist entry:

1. Click the actions menu (**…**) for the blocklist entry you want to delete, then select **Delete blocklist**.
2. On the dialog that opens, verify that you are removing the correct blocklist entry, then click **Delete**. A confirmation message displays.
