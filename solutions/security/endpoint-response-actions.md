---
mapped_pages:
  - https://www.elastic.co/guide/en/security/current/response-actions.html
  - https://www.elastic.co/guide/en/serverless/current/security-response-actions.html
applies_to:
  stack: all
  serverless:
    security: all
products:
  - id: security
  - id: cloud-serverless
---

# Endpoint response actions

The response console allows you to perform response actions on an endpoint using a terminal-like interface. You can enter action commands and get near-instant feedback on them. Actions are also recorded in the endpoint’s [response actions history](/solutions/security/endpoint-response-actions.md#actions-log) for reference.

Unless otherwise specified, response actions are supported on all endpoint platforms (Linux, macOS, and Windows).

::::{admonition} Requirements
* Response actions and the response console UI require the appropriate [subscription](https://www.elastic.co/pricing) in {{stack}} or [project feature tier](/deploy-manage/deploy/elastic-cloud/project-settings.md) in {{serverless-short}}.
* Endpoints must have {{agent}} version 8.4 or higher installed with the {{elastic-defend}} integration to receive response actions.
* Some response actions require:
  * In {{stack}}, specific [privileges](/solutions/security/configure-elastic-defend/elastic-defend-feature-privileges.md), indicated below.
  * In {{serverless-short}}, either a [predefined Security user role](/deploy-manage/users-roles/cloud-organization/user-roles.md#general-assign-user-roles) or a [custom role](/deploy-manage/users-roles/cloud-organization/user-roles.md) with a specific feature privilege, indicated below.

  These are required to perform actions both in the response console and in other areas of the {{security-app}} (such as isolating a host from a detection alert).
* Users must have the appropriate user role or privileges for at least one response action to access the response console.
* In addition to the privilege for each response action, users need at least **Read** access to the **Response Actions History** [privilege](/solutions/security/configure-elastic-defend/elastic-defend-feature-privileges.md) to view command output and status in the response console. Without it, running a response action in the console will create the action request, but the user won't be able to monitor its completion or view its results.
::::


:::{image} /solutions/images/security-response-console.png
:alt: Response console UI
:width: 90%
:screenshot:
:::

Launch the response console from any of the following places in {{elastic-sec}}:

* **Endpoints** page → **Actions** menu (**…**) → **Respond**
* Endpoint details flyout → **Take action** → **Respond**
* Alert details flyout → **Take action** → **Respond**
* Host details page → **Respond**
* {applies_to}`stack: ga 9.1` {applies_to}`serverless: ga` Event details flyout → **Take action** → **Respond** 

To perform an action on the endpoint, enter a [response action command](/solutions/security/endpoint-response-actions.md#response-action-commands) in the input area at the bottom of the console, then press **Return**. Output from the action is displayed in the console.

If a host is unavailable, pending actions will execute once the host comes online. Pending actions expire after two weeks and can be tracked in the response actions history.

::::{note}
Some response actions may take a few seconds to complete. Once you enter a command, you can immediately enter another command while the previous action is running.
::::


Activity in the response console is persistent, so you can navigate away from the page and any pending actions you’ve submitted will continue to run. To confirm that an action completed, return to the response console to view the console output or check the [response actions history](/solutions/security/endpoint-response-actions.md#actions-log).

::::{important}
:applies_to: stack: ga 9.0-9.1
Once you submit a response action, you can’t cancel it, even if the action is pending for an offline host.
::::


## Response action commands [response-action-commands]

The following response action commands are available in the response console.


### `cancel` [cancel]
```yaml {applies_to}
stack: ga 9.2+
serverless: ga
```

::::{note}
This response action is supported for:
* {applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` [{{elastic-defend}}](/solutions/security/configure-elastic-defend.md) and [Microsoft Defender for Endpoint](/solutions/security/endpoint-response-actions/third-party-response-actions.md#defender-response-actions) hosts.
* {applies_to}`stack: ga 9.2-9.4` Microsoft Defender for Endpoint–enrolled hosts only.
 
::::

Cancel a pending or in-progress action on the host. This allows you to force-cancel actions that were misfired or are taking too long, unblocking further use of the response console.

#### {{elastic-defend}} 
```yaml {applies_to}
stack: ga 9.5+
serverless: ga
```

For {{elastic-defend}}, you must include the following parameter to identify the action to cancel:

* `--action`: The response action to cancel. Select from a list of pending or in-progress actions.

You can also use this optional parameter:

* `--force`: Forcefully cancel an in-progress action.

::::{note}
For {{elastic-defend}}, only the following response actions can be canceled:
* `execute`
* `get-file`
* `memory-dump`
* `runscript`
* `scan`
* `upload`
::::

Required role or privilege: `cancel` doesn't have its own required role or privilege. To use it, you must have the same role or privilege that's required for the action you're canceling. For example, canceling a `runscript` action requires the **Execute Operations** privilege.

Example: `cancel --action="action-123-456-789" --force --comment="Force-canceling a script that is still running"`

#### Microsoft Defender for Endpoint
```yaml {applies_to}
stack: ga 9.2+
serverless: ga
```

For Microsoft Defender for Endpoint, you must include the following parameter to identify the action to cancel:

* `--action`: The response action to cancel. Select from a list of pending or in-progress actions.

Required role or privilege: `cancel` doesn't have its own required role or privilege. To use it, you must have the same role or privilege that's required for the action you're canceling. For example, canceling a `runscript` action requires the **Execute Operations** privilege.

Example: `cancel --action="copy.sh" --comment="Canceled because it is stuck"`

### `execute` [_execute]

Run a shell command on the host. The command’s output and any errors appear in the response console, up to 2000 characters. The complete output (stdout and stderr) are also saved to a downloadable `.zip` archive (password: `elastic`). Use these parameters:

* `--command` : (Required) A shell command to run on the host. The command must be supported by `bash` for Linux and macOS hosts, and `cmd.exe` for Windows.

    ::::{note}
    * Multiple consecutive dashes in the value must be escaped; single dashes do not need to be escaped. For example, to represent a directory named `/opt/directory--name`, use the following: `/opt/directory\-\-name`.
    * You can use quotation marks without escaping. For example:<br> `execute --command "cd "C:\Program Files\directory""`
    ::::

* `--timeout` : (Optional) How long the host should wait for the command to complete. Use `h` for hours, `m` for minutes, `s` for seconds (for example, `2s` is two seconds). If no timeout is specified, it defaults to four hours.

Predefined role (in {{serverless-short}}): **SOC manager** or **Endpoint operations analyst**

Required privilege (in {{stack}}) or custom role privilege (in {{serverless-short}}): **Execute Operations**

Example: `execute --command "ls -al" --timeout 2s --comment "Get list of all files"`

::::{warning}
This response action runs commands on the host using the same user account running the {{elastic-defend}} integration, which normally has full control over the system. Be careful with any commands that could cause irrevocable changes.
::::


### `get-file` [get-file]

Retrieve a file from a host. Files are downloaded in a password-protected `.zip` archive to prevent the file from running. Use password `elastic` to open the `.zip` in a safe environment.

::::{note}
Files retrieved from third-party-protected hosts require a different password. Refer to [](/solutions/security/endpoint-response-actions/third-party-response-actions.md) for your system’s password.
::::


You must include the following parameter to specify the file’s location on the host:

* `--path` : The file’s full path (including the file name).

  {applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` On {{elastic-defend}} hosts, you can:

  * Repeat `--path` up to 100 times in one action. The retrieved files are downloaded in one `.zip` archive.
  * Use [wildcards](#get-file-wildcards) in `--path` to retrieve all matching files.

You can also use this optional parameter:

* {applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` `--force` : ({{elastic-defend}} hosts on Windows only) Retrieve a file that the operating system has locked. {{elastic-defend}} reads the file from a snapshot of the disk volume that contains it. If the snapshot cannot be created, the file is not retrieved. `--force` does not download a file that exists only in cloud storage.

::::{note}
The regular {{agent}} 9.5.7 and 9.6.0 releases don't support retrieving multiple files, using wildcards, or using the `--force` parameter. To use these options, you need an [independent {{agent}} release](/reference/fleet/fleet-agent-release-process.md#independent-agent-releases) of 9.5.7 or 9.6.0.

Later regular {{agent}} releases support these options.
::::

Predefined role (in {{serverless-short}}): **Tier 3 analyst**, **SOC manager**, or **Endpoint operations analyst**

Required privilege (in {{stack}}) or custom role privilege (in {{serverless-short}}): **File Operations**

Examples:

`get-file --path "/full/path/to/file.txt" --comment "Possible malware"`

`get-file --path "/var/log/syslog" --path "/var/log/auth.log" --comment "Collect logs"`

`get-file --path "/var/log/*.log" --comment "Collect log files in /var/log"`

`get-file --path "C:\Windows\System32\config\SAM" --force --comment "Collect locked registry hive"`

::::{note}
:applies_to: stack: ga 9.0-9.2
The maximum file size that `get-file` can retrieve is `104857600` bytes, or 100 MB. This limitation doesn't apply to {{serverless-short}} projects.
::::

::::{tip}
You can use the [Osquery manager integration](/solutions/security/investigate/osquery.md) to query a host’s operating system and gain insight into its files and directories, then use `get-file` to retrieve specific files.
::::


::::{note}
When {{elastic-defend}} prevents file activity due to [malware prevention](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#malware-protection), the file is quarantined on the host and a malware prevention alert is created. To retrieve this file with `get-file`, copy the path from the alert’s **Quarantined file path** field (`file.Ext.quarantine_path`), which appears under **Highlighted fields** in the alert details flyout. Then paste the value into the `--path` parameter.
::::

#### Retrieve files with wildcards [get-file-wildcards]
```yaml {applies_to}
stack: ga 9.5+
serverless: ga
```

On {{elastic-defend}} hosts, you can use these wildcards in `--path`:

* `*` matches any number of characters within a single directory or file name (it doesn't cross `/` or `\`). You can use it in any part of the path. For example:
  * `/var/log/*.log` retrieves the files directly in `/var/log` whose names end in `.log`.
  * `/var/log/*` retrieves the files directly in `/var/log`.
  * `/home/*/.bash_history` retrieves the `.bash_history` file from each user's home directory. A home directory on another filesystem, such as NFS or ZFS, is skipped.
* `?` matches exactly one character within a single directory or file name. For example, `/var/log/syslog.?` retrieves `syslog.1` but not `syslog.10`. Like `*`, you can use it in any part of the path.
* `**` retrieves every file in a directory and all of its subdirectories. It must be the last part of the path, for example `/var/log/**`.

On Linux and macOS, file names can contain `*` and `?`. If a file exists at the exact path you enter, `get-file` treats `*` and `?` as literal characters and retrieves only that file. `*` and `?` work as wildcards only when no file exists at that path.

A directory path without a wildcard, such as `/var/log`, doesn't retrieve any files. To retrieve the files in a directory, add `/*` or `/**` to the path.

Character classes (`[...]`), regular expressions, and escapes aren't supported — those characters are matched literally. On Windows, wildcard and multi-path requests require drive-letter paths (UNC and device paths aren't supported).

Wildcards also match hidden files, whose names start with `.`. Matching ignores case on Windows and on macOS volumes that aren't case-sensitive. On Linux, matching is case-sensitive. A symbolic link that you pass as the whole `--path` is followed, and the file it points to is retrieved. A symbolic link that a wildcard matches is skipped.

The `.zip` archive includes a `manifest.json` file that lists each file, its SHA-256 hash and size, and whether it was retrieved. In multi-file and wildcard actions, items that can't be retrieved are listed with a reason instead. These include files locked by another process (unless you use `--force` on Windows), files stored only in cloud storage such as OneDrive or iCloud (which aren't downloaded), symbolic links matched by a wildcard, mount points, and pseudo-filesystems.

By default, one multi-file or wildcard action can include up to 10,000 entries (matched files and skipped items), 20 GiB of uncompressed file data in total, and subdirectories up to 32 levels deep from the wildcard root. If a request exceeds any of these limits, the action fails and no files are retrieved. Use a more specific path, then try again.


### `isolate` [_isolate]

[Isolate the host](/solutions/security/endpoint-response-actions/isolate-host.md), blocking communication with other hosts on the network.

Predefined role (in {{serverless-short}}): **Tier 3 analyst**, **SOC manager**, or **Endpoint operations analyst**

Required privilege (in {{stack}}) or custom role privilege (in {{serverless-short}}): **Host Isolation**

Example: `isolate --comment "Isolate host related to detection alerts"`


### `kill-process` [kill-process]

Terminate a process. You must include one of the following parameters to identify the process to terminate:

* `--pid` : A process ID (PID) representing the process to terminate.
* `--entityId` : An entity ID representing the process to terminate.

You can also use this optional parameter:

* {applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` `--kill-descendants` : ({{elastic-defend}} hosts only) Also terminate all descendant processes of the target process (the processes it started, and the processes those started in turn). Requires {{agent}} 9.6 or later on the host.

Predefined role (in {{serverless-short}}): **Tier 3 analyst**, **SOC manager**, or **Endpoint operations analyst**

Required privilege (in {{stack}}) or custom role privilege (in {{serverless-short}}): **Process Operations**

Example: `kill-process --pid 123 --comment "Terminate suspicious process"`

Example: `kill-process --pid 123 --kill-descendants --comment "Terminate suspicious process and its descendant processes"`

::::{note}
For SentinelOne-enrolled hosts, you must use the parameter `--processName` to identify the process to terminate. `--pid` and `--entityId` are not supported.

Example: `kill-process --processName cat --comment "Terminate suspicious process"`
::::


### `memory-dump` [memory-dump]
```yaml {applies_to}
stack: ga 9.3+
serverless: ga
```

Trigger a memory dump on a host. Use this action to capture volatile artifacts—such as in-memory malware, credentials, and injected payloads—for advanced forensic analysis.

::::{note}
This response action is supported for:
  - {applies_to}`stack: ga 9.4+` {applies_to}`serverless: ga` Windows and Linux endpoints
  - {applies_to}`stack: ga =9.3` Windows endpoints only
::::

The memory dump is stored on the endpoint's local disk. After running `memory-dump`, you must use the [`get-file`](#get-file) response action to download the dump from the endpoint.

Use one of the following parameters to specify the type of memory dump:

* `--kernel`: Generate a kernel-level memory dump. No other arguments are required when using this parameter.
  ::::{note}
  Kernel memory dumps are only supported on Windows endpoints. The host must have free disk space of at least twice the system's working set (the amount of physical memory in use).
  ::::

* `--process`: Generate a process-level memory dump. When using this parameter, you must also include one of the following to identify the process:
    * `--pid`: The process ID (PID) of the process to dump.
    * `--entityId`: The entity ID of the process to dump.

* {applies_to}`stack: ga 9.4+` {applies_to}`serverless: ga` `--raw`: Generate a raw dump of the host's physical memory. No other arguments are required when using this parameter.
  ::::{note}
  Raw memory dumps are only supported on Windows endpoints running {{agent}} 9.4.6 or later, except 9.5.0 and 9.5.1. The host must have free disk space of at least twice its physical RAM.
  ::::

Predefined role (in {{serverless-short}}): **SOC manager** or **Endpoint operations analyst**

Required privilege (in {{stack}}) or custom role privilege (in {{serverless-short}}): **Execute Operations**

Examples:

`memory-dump --process --entityId="jshks0fhksh"`

`memory-dump --kernel --comment "Dumping kernel memory for investigation"`

`memory-dump --raw --comment "Dumping raw memory for investigation"`


### `processes` [processes]

Show a list of all processes running on the host. This action might take a minute or so to complete.

Predefined role (in {{serverless-short}}): **Tier 3 analyst**, **SOC manager**, or **Endpoint operations analyst**

Required privilege (in {{stack}}) or custom role privilege (in {{serverless-short}}): **Process Operations**

::::{tip}
Use this command to get current PID or entity ID values, which are required for other response actions such as `kill-process` and `suspend-process`.

Entity IDs might be more reliable than PIDs, because entity IDs are unique values on the host, while PID values can be reused by the operating system.
::::


::::{note}
Running this command on third-party-protected hosts might return the process list in a different format. Refer to [](/solutions/security/endpoint-response-actions/third-party-response-actions.md) for more information.
::::


### `release` [_release]

Release an isolated host, allowing it to communicate with the network again.

Predefined role (in {{serverless-short}}): **Tier 3 analyst**, **SOC manager**, or **Endpoint operations analyst**

Required privilege (in {{stack}}) or custom role privilege (in {{serverless-short}}): **Host Isolation**

Example: `release --comment "Release host, everything looks OK"`


### `runscript` [runscript]

::::{note}
This response action is supported for:
  - {applies_to}`stack: ga 9.4+` {applies_to}`serverless: ga` [{{elastic-defend}}](/solutions/security/configure-elastic-defend.md) hosts and hosts enrolled in [third-party endpoint protection systems](/solutions/security/endpoint-response-actions/third-party-response-actions.md)
  - {applies_to}`stack: ga 9.0-9.3` Hosts enrolled in third-party endpoint protection systems only
::::

Run a script on a host. 

#### CrowdStrike

For CrowdStrike, you must include one of the following parameters to identify the script you want to run:

* `--Raw`: The full script content provided directly as a string.
* `--CloudFile`: The name of the script stored in a cloud storage location.

   {applies_to}`stack: ga 9.1` {applies_to}`serverless: ga` When using this parameter, select from a list of saved custom scripts.

* `--HostPath`: The absolute or relative file path of the script located on the host machine.

You can also use these optional parameters:

* `--CommandLine`: Additional command-line arguments passed to the script to customize its execution.
* `--Timeout`: The maximum duration, in seconds, that the script can run before it’s forcibly stopped. If no timeout is specified, it defaults to 60 seconds.

Predefined role (in {{serverless-short}}): **SOC manager** or **Endpoint operations analyst**

Required privilege (in {{stack}}) or custom role privilege (in {{serverless-short}}): **Execute Operations**

Examples:

`runscript --CloudFile="CloudScript1.ps1" --CommandLine="-Verbose true" --Timeout=180`

` runscript --Raw=```Get-ChildItem.``` `

`runscript --HostPath="C:\temp\LocalScript.ps1" --CommandLine="-Verbose true"`

#### {{elastic-defend}} [runscript-defend]
```yaml {applies_to}
stack: ga 9.4+
serverless: ga
```

For {{elastic-defend}}, you must include the following parameter to identify the script you want to run:

* `--script`: The name of the script to run. Select from a list of scripts available for the host's OS type. You can manage these scripts in the [script library](/solutions/security/endpoint-response-actions/script-library.md).

You can also use these optional parameters:

* `--inputParams`: Additional command-line arguments passed to the script to customize its execution.
* `--timeout`: The maximum duration that the host should wait for the script to complete. Use `h` for hours, `m` for minutes, or `s` for seconds (for example, `37m`). If no timeout is specified, it defaults to four hours.

Predefined role (in {{serverless-short}}): **SOC manager** or **Endpoint operations analyst**

Required privilege (in {{stack}}) or custom role privilege (in {{serverless-short}}): **Execute Operations**

Example: `runscript --script="copy.sh" --inputParams="~/logs/log.txt /tmp/log.backup.txt"`

#### Microsoft Defender for Endpoint
```yaml {applies_to}
stack: ga 9.1
serverless: ga
```

For Microsoft Defender for Endpoint, you must include the following parameter to identify the script you want to run:

* `--ScriptName`: The name of the script stored in a cloud storage location. Select from a list of saved custom scripts.

You can also use this optional parameter:

* `--Args`: Additional command-line arguments passed to the script to customize its execution.
  :::{note}
  The response console does not support double-dash (`--`) syntax within the `--Args` parameter.
  :::

Predefined role (in {{serverless-short}}): **SOC manager** or **Endpoint operations analyst**

Required privilege (in {{stack}}) or custom role privilege (in {{serverless-short}}): **Execute Operations**

Example: `runscript --ScriptName="Script2.sh" --Args="-Verbose true"`

#### SentinelOne
```yaml {applies_to}
stack: ga 9.2
serverless: ga
```
For SentinelOne, you must include the following parameter to identify the script you want to run:

* `--script`: The name of the script to run. Select from a list of saved custom scripts.

You can also use this optional parameter:

* `--inputParams`: Additional command-line arguments passed to the script to customize its execution.

Predefined role (in {{serverless-short}}): **SOC manager** or **Endpoint operations analyst**

Required privilege (in {{stack}}) or custom role privilege (in {{serverless-short}}): **Execute Operations**

Example: `runscript --script="copy.sh" --inputParams="~/logs/log.txt /tmp/log.backup.txt"`


### `scan` [_scan]

Scan a specific file or directory on the host for malware. This uses the [malware protection settings](/solutions/security/configure-elastic-defend/configure-an-integration-policy-for-elastic-defend.md#malware-protection) (such as the protection level and whether the blocklist is enabled) as configured in the host’s associated {{elastic-defend}} integration policy. Use these parameters:

* `--path` : (Required) The absolute path to a file or directory to be recursively scanned.

Predefined role (in {{serverless-short}}): **Tier 3 Analyst**, **SOC Manager**, or **Endpoint Operations Analyst**

Required privilege (in {{stack}}) or custom role privilege (in {{serverless-short}}): **Scan Operations**

Example: `scan --path "/Users/username/Downloads" --comment "Scan Downloads folder for malware"`

::::{note}
Scanning can take longer for directories containing a lot of files.
::::


### `status` [_status]

Show information about the host’s status, including: {{agent}} status and version, the {{elastic-defend}} integration’s policy status, and when the host was last active.


### `suspend-process` [_suspend_process]

Suspend a process. You must include one of the following parameters to identify the process to suspend:

* `--pid` : A process ID (PID) representing the process to suspend.
* `--entityId` : An entity ID representing the process to suspend.

Predefined role (in {{serverless-short}}): **Tier 3 analyst**, **SOC manager**, or **Endpoint operations analyst**

Required privilege (in {{stack}}) or custom role privilege (in {{serverless-short}}): **Process Operations**

Example: `suspend-process --pid 123 --comment "Suspend suspicious process"`


### `upload` [_upload]

Upload a file to the host. The file is saved to the location on the host where {{elastic-endpoint}} is installed. After you run the command, the full path is returned in the console for reference. Use these parameters:

* `--file` : (Required) The file to send to the host. As soon as you type this parameter, a popup appears — select it to navigate to the file, or drag the file onto the popup.
* `--overwrite` : (Optional) Overwrite the file on the host if it already exists.

Predefined role (in {{serverless-short}}): **Tier 3 analyst**, **SOC manager**, or **Endpoint operations analyst**

Required privilege (in {{stack}}) or custom role privilege (in {{serverless-short}}): **File Operations**

Example: `upload --file --comment "Upload remediation script"`

::::{tip}
You can follow this with the `execute` response action to upload and run scripts for mitigation or other purposes.
::::


::::{note}
The file size maximum is configurable in [`kibana.yml`](/deploy-manage/stack-settings.md) with the `xpack.securitySolution.maxUploadResponseActionFileBytes` setting. You must enter the value in bytes. For default and maximum values, refer to [Security Solution settings in Kibana](kibana://reference/configuration-reference/security-solution-settings.md#elastic-defend-settings).

Setting this value too high could cause timeouts, depending on your cluster's setup and resources.
::::


## Supporting commands and parameters [supporting-commands-parameters]


### `--comment` [_comment]

Add to a command to include a comment explaining or describing the action. Comments are included in the response actions history.


### `--help` [_help]

Add to a command to get help for that command.

Example: `isolate --help`


### `clear` [_clear]

Clear all output from the response console.


### `help` [_help_2]

List supported commands in the console output area.

::::{tip}
You can also get a list of commands in the [Help panel](/solutions/security/endpoint-response-actions.md#help-panel), which stays on the screen independently of the output area.
::::


## Help panel [help-panel]

Click {icon}`question` **Help** in the upper-right to open the **Help** panel, which lists available response action commands and parameters as a reference.

::::{note}
This panel displays only the response actions that you have the user role or privileges to perform.
::::


You can use this panel to build commands with less typing. Click the add icon (![Add icon](/solutions/images/security-add-command-icon.png "title =20x20")) to add a command to the input area, enter any additional parameters or a comment, then press **Return** to run the command.

If the endpoint is running an older version of {{agent}}, some response actions may not be supported, as indicated by an informational icon and tooltip. [Upgrade {{agent}}](/reference/fleet/upgrade-elastic-agent.md) on the endpoint to be able to use the latest response actions.

:::{image} /solutions/images/security-response-console-unsupported-command.png
:alt: Unsupported response action with tooltip
:width: 65%
:screenshot:
:::


## Response actions history [actions-log]

Click **Response actions history** to display a log of the response actions performed on the endpoint, such as isolating a host or terminating a process. You can filter the information displayed in this view. Refer to [](/solutions/security/endpoint-response-actions/response-actions-history.md) for more details.

:::{image} /solutions/images/security-response-actions-history-console.png
:alt: Response actions history with a few past actions
:width: 85%
:screenshot:
:::
