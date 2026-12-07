---
mapped_pages:
  - https://www.elastic.co/guide/en/security/current/configure-endpoint-integration-policy.html
  - https://www.elastic.co/guide/en/serverless/current/security-configure-endpoint-integration-policy.html
applies_to:
  stack: all
  serverless:
    security: all
products:
  - id: security
  - id: cloud-serverless
---

# Configure an integration policy for {{elastic-defend}}

After the {{agent}} is installed with the {{elastic-defend}} integration, several protections features — including preventions against malware, ransomware, memory threats, and malicious behavior — are automatically enabled on protected hosts. To meet your organization’s security needs, you can update the integration policy to configure:

* Protection settings
* Event collection
* Antivirus settings
* Trusted applications
* {applies_to}`serverless: ga` {applies_to}`stack: ga 9.2+` Trusted devices
* Event filters
* Host isolation exceptions
* Blocked applications 
* {applies_to}`serverless: ga` {applies_to}`stack: ga 9.4+` {{elastic-endpoint}} exceptions
* {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` Custom YARA signatures

You can also create multiple {{elastic-defend}} integration policies to maintain unique configuration profiles. To create an additional {{elastic-defend}} integration policy, find **Integrations** in the navigation menu or by using the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md), then follow the steps for [adding the {{elastic-defend}} integration](/solutions/security/configure-elastic-defend/install-elastic-defend.md#add-security-integration).

::::{admonition} Requirements
To configure an integration policy:
* In {{stack}}, you must have the **{{elastic-defend}} Policy Management : All** [privilege](/solutions/security/configure-elastic-defend/elastic-defend-feature-privileges.md).
* In {{serverless-short}}, you must have the appropriate user role.
::::


::::{tip}
In addition to configuring an {{elastic-defend}} policy through the {{elastic-sec}} UI, you can create and customize an {{elastic-defend}} policy [through the API](/solutions/security/configure-elastic-defend/create-an-elastic-defend-policy-using-api.md).
::::

## How {{elastic-defend}} protections work [understand-endpoint-protections]

{{elastic-defend}} is an endpoint security solution with multiple layers of protections that work in tandem to detect and stop threats. This differs from traditional antivirus software, which typically relies on a single layer of pre-execution file scanning.

{{elastic-defend}}'s protection layers include:

* **Pre-execution protections**: Some layers, like [malware protection](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#malware-protection), operate before execution — as soon as a threat is introduced to the file system, it's scanned and can be blocked before it ever runs.

* **Post-execution protections**: Most layers operate after a threat launches or executes. These include [memory threat protection](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#memory-protection) and [malicious behavior protection](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#behavior-protection), which monitor running processes for suspicious activity and in-memory threats that can evade traditional file-based detection.

This layered approach means that even if a threat bypasses one protection layer, other layers can still detect and stop it once it runs. In a realistic attack scenario, {{elastic-defend}} comprehensively detects and stops the attack in its tracks, even when malicious activity begins after a user interacts with a threat.


## Configure policy settings [configure-policy-settings]

To configure an integration policy:

1. Find **Policies** in the navigation menu or by using the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).
2. Select the integration policy you want to configure. The integration policy configuration page appears.
3. On the **Policy settings** tab, review and configure the following settings as appropriate:

    * [Malware protection](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#malware-protection)
    * [Ransomware protection](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#ransomware-protection)
    * [Memory threat protection](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#memory-protection)
    * [Malicious behavior protection](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#behavior-protection)
    * [Attack surface reduction](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#attack-surface-reduction)
    * [AI data collection](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#ai-data-collection)
    * [Device control](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#device-control)
    * [Event collection](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#event-collection)
    * [Register {{elastic-sec}} as antivirus (optional)](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#register-as-antivirus)
    * [Advanced policy settings (optional)](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#adv-policy-settings)
    * [Save the general policy settings](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#save-policy)

4. To review the endpoint policy artifacts assigned to this integration policy, click the following tabs:

    * [Trusted applications](/solutions/security/manage-elastic-defend/trusted-applications.md)
    * {applies_to}`serverless: ga` {applies_to}`stack: ga 9.2+` [Trusted devices](/solutions/security/manage-elastic-defend/trusted-devices.md)
    * [Event filters](/solutions/security/manage-elastic-defend/event-filters.md)
    * [Host isolation exceptions](/solutions/security/manage-elastic-defend/host-isolation-exceptions.md)
    * [Blocklist](/solutions/security/manage-elastic-defend/blocklist.md) 
    * {applies_to}`serverless: ga` {applies_to}`stack: ga 9.4+` [Endpoint exceptions](/solutions/security/manage-elastic-defend/elastic-endpoint-exceptions.md)
    * {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` [Custom YARA signatures](/solutions/security/manage-elastic-defend/custom-yara-signatures.md)
 
   On these tabs, you can:

    * Expand and view an artifact: Click the arrow next to its name.
    * View an artifact’s details: Click the actions menu (**…**), then select **View full details**.
    * Unassign an artifact: Click the actions menu (**…**), then select **Remove from policy**. This does not delete the artifact; this just unassigns it from the current policy.
    * Assign an existing artifact: Click **Assign *x* to policy**, then select an item from the flyout. This view lists any existing artifacts that aren’t already assigned to the current policy.

    ::::{note}
    You can’t create a new endpoint policy artifact while configuring an integration policy. To create a new artifact, go to: 
    * {applies_to}`serverless: ga` {applies_to}`stack: ga 9.4+`  The **Artifacts** page, then select the tab for the artifact you want to create.
    * {applies_to}`stack: ga 9.0-9.3` The artifact's dedicated page (for example, to create a new trusted application, go to the **Trusted applications** page).
    ::::

5. Click the **Protection updates** tab to configure how {{elastic-defend}} receives updates from Elastic with the latest threat detections, malware models, and other protection artifacts. Refer to [Configure updates for protection artifacts](/solutions/security/configure-elastic-defend/configure-updates-for-protection-artifacts.md) for more information.

### Set protections for each operating system [per-os-policy-settings]
```yaml {applies_to}
stack: ga 9.6+
serverless: ga
```

You can configure protections differently for each operating system in a single policy, so you don't need separate policies for your Windows, macOS, and Linux hosts. For example, you can prevent malware on Windows hosts and only detect it on Linux hosts.

Each protection shows a row for every operating system it supports, so you can set a separate protection level for each operating system. Options in a row, such as **Notify user** and **Blocklist**, apply only to that operating system.

To turn a protection on or off for all operating systems at once, use the protection's main toggle, such as the **Malware protections** toggle.


## Malware protection [malware-protection]

{{elastic-defend}} malware prevention detects and stops malicious attacks by using a machine learning model that looks for static attributes to determine if a file is malicious or benign.

By default, malware protection is enabled on Windows, macOS, and Linux hosts. To disable malware protection, turn off the **Malware protections** toggle.

::::{admonition} Requirements
:class: note
In {{serverless-short}}, malware protection requires the Endpoint Protection Essentials [project feature tier](/deploy-manage/deploy/elastic-cloud/project-settings.md).
::::

Malware protection levels are:

* {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` **Disable**: Turns off malware protection for the operating system.
* **Detect**: Detects malware on the host and generates an alert. The agent will **not** block malware. You must pay attention to and analyze any malware alerts that are generated.
* **Detect & prevent** or **Prevent**, depending on your version (Default): Detects malware on the host, blocks it from executing, and generates an alert.

These additional options are available for malware protection:

* **Blocklist**: Enable or disable the [blocklist](/solutions/security/manage-elastic-defend/blocklist.md) for hosts associated with this {{elastic-defend}} policy. The blocklist allows you to prevent specified applications from running on hosts, extending the list of processes that {{elastic-defend}} considers malicious.
* **Scan files upon modification**: By default, {{elastic-defend}} scans files every time they’re modified, which can be resource-intensive on hosts where files are frequently modified, such as servers and developer machines. Turn off this option to only scan files when they’re executed. {{elastic-defend}} will continue to identify malware as it attempts to run, providing a robust level of protection while improving endpoint performance.

Select **Notify user** to send a push notification in the host operating system when activity is detected or prevented. Notifications are enabled by default when {{elastic-defend}} is set to block malware.

::::{tip}
If you have the appropriate license or project feature tier, you can customize these notifications using the `Elastic Security {action} {filename}` syntax.
::::


### Manage quarantined files [manage-quarantined-files]

When {{elastic-defend}} is set to block malware, it will quarantine any malicious file it finds (this includes files defined in the [blocklist](/solutions/security/manage-elastic-defend/blocklist.md)). Specifically, {{elastic-defend}} will remove the file from its current location, apply a rolling XOR with the key `ELASTIC`, move it to a different folder, and rename it as a GUID string, such as `318e70c2-af9b-4c3a-939d-11410b9a112c`.

The quarantine folder location varies by operating system:

* macOS: `/System/Volumes/Data/.equarantine`
* Linux: `.equarantine` at the root of the mount point of the file being quarantined
* Windows:
    * Quarantined file: `[DriveLetter:]\.equarantine` on the same volume as the original file (for example, `C:\.equarantine`)
    * Quarantine metadata (`.mdata`): `C:\Program Files\Elastic\Endpoint\state` for files from every volume

To restore a quarantined file to its original state and location, [add an exception](/solutions/security/detect-and-alert/add-manage-exceptions.md) to the rule that identified the file as malicious. If the exception would’ve stopped the rule from identifying the file as malicious, {{elastic-defend}} restores the file.

You can access a quarantined file by using the `get-file` [response action command](/solutions/security/endpoint-response-actions.md#response-action-commands) in the response console. To do this, copy the path from the alert’s **Quarantined file path** field (`file.Ext.quarantine_path`), which appears under **Highlighted fields** in the alert details flyout. Then paste the value into the `--path` parameter. This action doesn’t restore the file to its original location, so you will need to do this manually.

::::{important}
When you retrieve a quarantined file using `get-file`, the XOR obfuscation is automatically reversed, and the original malicious file is retrieved.
::::

::::{note}
* In {{stack}}, response actions and the response console UI are [Enterprise subscription](https://www.elastic.co/pricing) features.
* In {{serverless-short}}, response actions and the response console UI are Endpoint Protection Complete [project features](/deploy-manage/deploy/elastic-cloud/project-settings.md).
::::


## Ransomware protection [ransomware-protection]

Behavioral ransomware prevention detects and stops ransomware attacks by analyzing data from low-level system processes. It is effective across an array of widespread ransomware families — including, on Windows, those targeting the system’s master boot record.

Ransomware protection is available on:

- {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` Windows, macOS, and Linux systems
- {applies_to}`stack: ga 9.0-9.5` Windows systems only

::::{note}
:applies_to: {"stack": "ga 9.6+", "serverless": "ga"}
New policies have ransomware protection turned on for all supported operating systems. Existing policies keep it turned off for macOS and Linux until you turn it on.
::::

::::{admonition} Requirements
:class: note
* In {{stack}}, ransomware protection is enabled by default if you have a [Platinum or Enterprise license](https://www.elastic.co/pricing). If you upgrade to a Platinum or Enterprise license from Basic or Gold, ransomware protection will be disabled by default.
* In {{serverless-short}}, ransomware protection requires the Endpoint Protection Essentials [project feature tier](/deploy-manage/deploy/elastic-cloud/project-settings.md).
::::


Ransomware protection levels are:

* {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` **Disable**: Turns off ransomware protection for the operating system.
* **Detect**: Detects ransomware on the host and generates an alert. {{elastic-defend}} will **not** block ransomware. You must pay attention to and analyze any ransomware alerts that are generated.
* **Detect & prevent** or **Prevent**, depending on your version (Default): Detects ransomware on the host, blocks it from executing, and generates an alert.

When ransomware protection is enabled, canary files placed in targeted locations on your hosts provide an early warning system for potential ransomware activity. When a canary file is modified, {{elastic-defend}} immediately generates a ransomware alert. If {{elastic-defend}} is set to block ransomware, it terminates the process that modified the file.

Select **Notify user** to send a push notification in the host operating system when activity is detected or prevented. Notifications are enabled by default when {{elastic-defend}} is set to block ransomware.

::::{tip}
If you have the appropriate license or project feature tier, you can customize these notifications using the `Elastic Security {action} {filename}` syntax.
::::


## Memory threat protection [memory-protection]

Memory threat protection detects and stops in-memory threats, such as shellcode injection, which are used to evade traditional file-based detection techniques.

::::{admonition} Requirements
:class: note
* In {{stack}}, memory threat protection is enabled by default if you have a [Platinum or Enterprise license](https://www.elastic.co/pricing). If you upgrade to a Platinum or Enterprise license from Basic or Gold, memory threat protection will be disabled by default.
* In {{serverless-short}}, memory threat protection requires the Endpoint Protection Essentials [project feature tier](/deploy-manage/deploy/elastic-cloud/project-settings.md).
::::


Memory threat protection levels are:

* {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` **Disable**: Turns off memory threat protection for the operating system.
* **Detect**: Detects memory threat activity on the host and generates an alert. {{elastic-defend}} will **not** block the in-memory activity. You must pay attention to and analyze any alerts that are generated.
* **Detect & prevent** or **Prevent**, depending on your version (Default): Detects memory threat activity on the host, forces the process or thread to stop, and generates an alert.

Select **Notify user** to send a push notification in the host operating system when activity is detected or prevented. Notifications are enabled by default when {{elastic-defend}} is set to prevent threats.

::::{tip}
If you have the appropriate license or project feature tier, you can customize these notifications using the `Elastic Security {action} {rule}` syntax.
::::


{applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` Select **Apply custom YARA signatures in detection mode** to have {{elastic-endpoint}} evaluate your [custom YARA signatures](/solutions/security/manage-elastic-defend/custom-yara-signatures.md) against process memory on hosts that use this policy. This setting is available only when memory threat protection is turned on. Custom YARA signatures only detect threats and generate alerts. They never block activity, even when the protection level is **Prevent**.


## Malicious behavior protection [behavior-protection]

Malicious behavior protection detects and stops threats by monitoring the behavior of system processes for suspicious activity. Behavioral signals are much more difficult for adversaries to evade than traditional file-based detection techniques.

::::{admonition} Requirements
:class: note
* In {{stack}}, malicious behavior protection is enabled by default if you have a [Platinum or Enterprise license](https://www.elastic.co/pricing). If you upgrade to a Platinum or Enterprise license from Basic or Gold, malicious behavior protection will be disabled by default.
* In {{serverless-short}}, malicious behavior protection requires the Endpoint Protection Essentials [project feature tier](/deploy-manage/deploy/elastic-cloud/project-settings.md).
::::


Malicious behavior protection levels are:

* {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` **Disable**: Turns off malicious behavior protection for the operating system.
* **Detect**: Detects malicious behavior on the host and generates an alert. {{elastic-defend}} will **not** block the malicious behavior. You must pay attention to and analyze any alerts that are generated.
* **Detect & prevent** or **Prevent**, depending on your version (Default): Detects malicious behavior on the host, forces the process to stop, and generates an alert.

Select whether you want to use **Reputation service** for additional protection. Elastic’s reputation service leverages our extensive threat intelligence knowledge to make high confidence real-time prevention decisions. For example, reputation service can detect suspicious downloads of binaries with low or malicious reputation. Endpoints communicate with the reputation service directly at [https://cloud.security.elastic.co](https://cloud.security.elastic.co).

::::{note}
In {{stack}}, reputation service requires an active [Platinum or Enterprise subscription](https://www.elastic.co/pricing) and is available on cloud deployments only.
::::


Select **Notify user** to send a push notification in the host operating system when activity is detected or prevented. Notifications are enabled by default when {{elastic-defend}} is set to block malicious behavior.

::::{tip}
If you have the appropriate license or project feature tier, you can customize these notifications using the `Elastic Security {action} {rule}` syntax.
::::


## Attack surface reduction [attack-surface-reduction]

This section helps you reduce vulnerabilities that attackers can target on Windows endpoints.

::::{admonition} Requirements
:class: note
In {{serverless-short}}, attack surface reduction requires the Endpoint Protection Essentials [project feature tier](/deploy-manage/deploy/elastic-cloud/project-settings.md).

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` Registry credential hardening also requires an Enterprise subscription in {{stack}}, or the Endpoint Protection Complete [project feature tier](/deploy-manage/deploy/elastic-cloud/project-settings.md) in {{serverless-short}}.
::::

**Credential hardening**: Prevents attackers from stealing credentials stored in Windows system process memory. Turn on the toggle to remove any overly permissive access rights that aren’t required for standard interaction with the Local Security Authority Subsystem Service (LSASS). This feature enforces the principle of least privilege without interfering with benign system activity that is related to LSASS.

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` **Registry credential hardening**: Blocks attempts to save the Security Account Manager (`SAM`), `SECURITY`, and `SYSTEM` registry hives on Windows endpoints, a common credential dumping technique. [Trusted applications](/solutions/security/manage-elastic-defend/trusted-applications.md) are still allowed to save these hives. New policies have this turned on by default, while existing policies stay off until you turn on the toggle.


## AI data collection [ai-data-collection]
```yaml {applies_to}
stack: preview 9.6+
serverless: preview
```

{{elastic-defend}} can identify AI tools running on your hosts and add that context to the events it collects from them, which improves visibility into AI activity on your hosts.

In the **AI data collection** section, turn on **AI event enrichment** for each operating system where you want {{elastic-defend}} to add this context.

New policies have this setting turned on for every operating system by default. Existing policies don't collect AI data until you turn this on for the operating systems you want.

::::{note}
For AI event enrichment to take effect on a host, the host must be running {{elastic-endpoint}} version 9.6 or later.
::::


## Device control [device-control]

```yaml {applies_to}
stack: ga 9.2
serverless: ga
```

Device control helps protect your Windows and Mac endpoints from data loss, malware, and unauthorized access by managing which devices can connect to your computers. Specifically, it restricts which external USB storage devices can connect to hosts that have {{elastic-defend}} installed. 

::::{important}
Device control only affects external USB storage devices. It does not affect other peripherals such as Yubikeys, webcams, or keyboards.
::::

To configure device control for one or more hosts, edit the {{elastic-defend}} policy that affects those hosts. Your policy specifies which operations these devices are allowed to take on a host. You can create [trusted devices](/solutions/security/manage-elastic-defend/trusted-devices.md) to define exceptions to your policy for specific devices. 


By default, each {{kib}} instance includes a Device Control dashboard. When at least one of your {{elastic-defend}} policies has device control enabled, the dashboard displays data about attempted device connections and their outcomes. To access it and review information about blocked connections, search for `device control` in the **Dashboards** page's **Custom Dashboards** section.

:::{important} 
To collect device control data, {{elastic-defend}} must be updated to at least version 9.2.0. Until you update it to this version, the device control dashboard will not appear and device control events will not be ingested. Device control blocking will still work. 
:::

### Access levels for Windows devices
```yaml {applies_to}
stack: ga 9.4+
serverless: ga
```

Device control supports the following USB storage access levels:

* **Allow all**
* **Read only**
* **Block execute**
* **Block all**

These access levels apply fully to native Windows volumes (USB mass storage devices), such as USB flash drives and external hard drives. However, Windows Portable Devices, such as smartphones and digital cameras, use a transfer protocol that doesn't support granular access control. For these devices, device control maps access levels as follows:

| Configured access level | Behavior for Windows Portable Devices |
|-------------------------|---------------------------------------|
| Allow all               | Allow all                             |
| Read only               | Block all                             |
| Block execute           | Block all                             |
| Block all               | Block all                             |

This means that if you want to allow any access to Windows Portable Devices, you must select **Allow all**. The **Read only** and **Block execute** options block these devices entirely to maintain security when granular control isn't possible.

## Event collection [event-collection]

In the **Settings** section, select which categories of events to collect on each operating system. {{elastic-defend}} collects most categories by default.

| Event category | Windows | macOS | Linux |
|---|---|---|---|
| **API** | ✓ | — | — |
| **DLL and Driver Load** | ✓ | — | — |
| **DNS** | ✓ | ✓ | {applies_to}`serverless: ga` {applies_to}`stack: ga 9.3+` ✓ |
| **File** | ✓ | ✓ | ✓ |
| **Network** | ✓ | ✓ | ✓ |
| **Process** | ✓ | ✓ | ✓ |
| **Registry** | ✓ | — | — |
| **Security** | ✓ | ✓ | — |

On Linux, DNS events are only available with eBPF-based event collection. You can also select **Collect session data** to capture the extended process data that [Session View](/solutions/security/investigate/session-view.md) uses. This option requires **Process** events. To also record terminal output, such as the commands users run, select **Capture terminal output**. Terminal output capture only works on hosts that support eBPF.

{{elastic-defend}} doesn't capture every system event in these categories, and it might aggregate, truncate, or deduplicate the events it collects. To learn which events it doesn't capture and how to collect them with other integrations, refer to [Event capture and {{elastic-defend}}](/solutions/security/manage-elastic-defend/event-capture-elastic-defend.md).

## Register {{elastic-sec}} as antivirus (optional) [register-as-antivirus]

You can register {{elastic-sec}} as your hosts' antivirus software by enabling **Register as antivirus**.

::::{note}
Windows Server versions are not supported. Antivirus registration requires Windows Security Center, which is not included in Windows Server operating systems.
::::


By default, **Sync with malware protection level** is selected to automatically set antivirus registration to match how you’ve configured {{elastic-defend}}'s [malware protection](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#malware-protection). If {{elastic-defend}} is set to block malware on Windows, antivirus registration will also be enabled; in any other case, antivirus registration will be disabled.

If you don’t want to sync antivirus registration, you can set it manually with **Enabled** or **Disabled**.

## Advanced policy settings (optional) [adv-policy-settings]

Users with unique configuration and security requirements can select **Show advanced settings** while configuring an {{elastic-defend}} integration policy to support advanced use cases. Hover over each setting to view a short description or refer to [](/reference/security/defend-advanced-settings.md) for more detailed explanations.

::::{note}
Advanced settings are not recommended for most users.
::::


This section includes:

* [Turn off diagnostic data for {{elastic-defend}}](/solutions/security/configure-elastic-defend/turn-off-diagnostic-data-for-elastic-defend.md)
* [Configure self-healing rollback for Windows endpoints](/solutions/security/configure-elastic-defend/configure-self-healing-rollback-for-windows-endpoints.md)
* [Configure Linux file system monitoring](/solutions/security/configure-elastic-defend/configure-linux-file-system-monitoring.md)
* [Configure data volume](/solutions/security/configure-elastic-defend/configure-data-volume-for-elastic-endpoint.md)


## Save the general policy settings [save-policy]

After you have configured the general settings on the **Policy settings** tab, click **Save**. A confirmation message appears.
