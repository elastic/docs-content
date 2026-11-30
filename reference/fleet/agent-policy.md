---
navigation_title: Policies
description: Create and manage Elastic Agent policies with Fleet. Add integrations, apply policies to agents, and configure outputs, monitoring, upgrades, logging, and other agent settings.
mapped_pages:
  - https://www.elastic.co/guide/en/fleet/current/agent-policy.html
applies_to:
  stack: ga
  serverless: ga
products:
  - id: fleet
  - id: elastic-agent
---

# {{agent}} policies [agent-policy]


A policy is a collection of inputs and settings that defines the data to be collected by an {{agent}}. Each {{agent}} can only be enrolled in a single policy.

Within an {{agent}} policy is a set of individual integration policies. These integration policies define the settings for each input type. The available settings in an integration depend on the version of the integration in use.

{{fleet}} uses {{agent}} policies in two ways:

* Policies are stored in a plain-text YAML file and sent to each {{agent}} to configure its inputs.
* Policies provide a visual representation of an {{agent}}s configuration in the {{fleet}} UI.


## Policy benefits [policy-benefits]

{{agent}} policies have many benefits that allow you to:

* Apply a logical grouping of inputs aimed for a particular set of hosts.
* Maintain flexibility in large-scale deployments by quickly testing changes before rolling them out.
* Provide a way to group and manage larger swaths of your infrastructure landscape.

For example, it might make sense to create a policy per operating system type: Windows, macOS, and Linux hosts. Or, organize policies by functional groupings of how the hosts are used: IT email servers, Linux servers, user work-stations, and so on. Or perhaps by user categories: engineering department, marketing department, and so on.


## Policy types [agent-policy-types]

In most use cases, {{fleet}} provides complete central management of {{agent}}s. However some use cases, like running in Kubernetes or using {{ecloud}}, require {{agent}} infrastructure management outside of {{fleet}}. With this in mind, there are two types of {{agent}} policies:

* **regular policy**: The default use case, where {{fleet}} provides full central management for {{agent}}s. Users can manage {{agent}} infrastructure by adding, removing, or upgrading {{agent}}s. Users can also manage {{agent}} configuration by updating the {{agent}} policy.
* **hosted policy**: A policy where *something else* provides central management for {{agent}}s. For example, in Kubernetes, adding, removing, and upgrading {{agent}}s should be configured directly in Kubernetes. Allowing {{fleet}} users to manage {{agent}}s would conflict with any Kubernetes configuration.

    ::::{tip}
    Hosted policies also apply when using {{ech}}. {{ecloud}} is responsible for hosting {{agent}}s and assigning them to a policy. Platform operators, who create and manage Elastic deployments can add, upgrade, and remove {{agent}}s through the {{ecloud}} console.
    ::::


Hosted policies display a lock icon in the {{fleet}} UI, and actions are restricted. The following table illustrates the {{fleet}} user actions available to different policy types:

| {{fleet}} user action | Regular policy | Hosted policy |
| --- | --- | --- |
| [Create a policy](#create-a-policy) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Add an integration](#add-integration) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Apply a policy](#apply-a-policy) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Edit or delete an integration](#policy-edit-or-delete) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Copy a policy](#copy-policy) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Edit or delete a policy](#policy-main-settings) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Add custom fields](#add-custom-fields) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Include agent tags in events](#agent-policy-include-agent-tags) {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Configure agent monitoring](#change-policy-enable-agent-monitoring) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Configure an automatic {{agent}} upgrade](#agent-policy-automatic-agent-upgrade) {applies_to}`serverless: ga` {applies_to}`stack: ga 9.1+` | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Change the output of a policy](#change-policy-output) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Add a {{fleet-server}} to a policy](#add-fleet-server-to-policy) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Configure secret values in a policy](#agent-policy-secret-values) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Set the maximum CPU usage](#agent-policy-limit-cpu) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Set the {{agent}} log level](#agent-policy-log-level) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Configure log file rotation and retention](#agent-policy-log-file-rotation-retention) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Change the {{agent}} binary download location](#agent-binary-download-settings) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Set the {{agent}} host name format](#fleet-agent-hostname-format-settings) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |
| [Set an unenrollment timeout for inactive agents](#fleet-agent-unenrollment-timeout) | ![yes](images/green-check.svg "") | ![no](images/red-x.svg "") |

See also the [recommended scaling options](#agent-policy-scale) for an {{agent}} policy.


## Create a policy [create-a-policy]

To manage your {{agent}}s and the data they collect, create a new policy:

In {{fleet}}, open the **Agent policies** tab and click **Create agent policy**.

1. Name your policy. All other fields are optional and can be modified later. By default, each policy enables the *system* integration, which collects system information and metrics.
2. Create the agent policy:

    * To use the UI, click **Create agent policy**.
    * To use the {{fleet}} API, click **Preview API request** and run the request.


Also see [Create an agent policy without using the UI](/reference/fleet/create-policy-no-ui.md).


## Add an integration to a policy [add-integration]

An {{agent}} policy consists of one or more integrations that are applied to the agents enrolled in that policy. When you add an integration, the policy created for that integration can be shared with multiple {{agent}} policies. This reduces the number of integrations policies that you need to actively manage.

To add a new integration to an {{agent}} policy:

1. In {{fleet}}, click **Agent policies**. Click the name of a policy you want to add an integration to.
2. Select **Add integration**.

    :::{note}
    :applies_to: stack: ga =9.0
    In this version, **Add integration** opens the **Integrations** page instead of a flyout. To add the integration from there, follow the steps in [](/reference/fleet/add-integration-to-policy.md).
    :::

3. In the **Add integration to policy** flyout, under **Select integration**, search for and select an integration.
4. Under **Configure integration**, configure the settings specific to the integration.
5. Select **Add integration**.

To add the integration to several agent policies at once, [add it from the **Integrations** page](/reference/fleet/add-integration-to-policy.md) instead, and select the policies on the **Existing hosts** tab. This feature, known as **reusable integration policies**, is available only for certain subscription levels. For more information, refer to [Elastic subscriptions](https://www.elastic.co/subscriptions).

This action installs the integration and adds it to the {{agent}} policies that you specified. {{fleet}} distributes the new integration policy to all {{agent}}s that are enrolled in the agent policies.

You can update the settings of an integration policy, or the {{agent}} policies that it's added to, at any time. Refer to [Edit or delete an {{agent}} integration policy](/reference/fleet/edit-delete-integration-policy.md).



## Apply a policy [apply-a-policy]

You can apply policies to one or more {{agent}}s. To apply a policy:

1. In {{fleet}}, click **Agents**.
2. Select the {{agent}}s you want to assign to the new policy.

    After selecting one or more {{agent}}s, click **Assign to new policy** under the Actions menu.

    :::{image} images/apply-agent-policy.png
    :alt: Assign to new policy dropdown
    :screenshot:
    :::

    Unable to select multiple agents? Confirm that your subscription level supports **selective agent policy reassignment** in {{fleet}}. For more information, refer to [Elastic subscriptions](https://www.elastic.co/subscriptions).

3. Select the {{agent}} policy from the dropdown list, and click **Assign policy**.

The {{agent}} status indicator and {{agent}} logs indicate that the policy is being applied. It might take a few minutes for the policy change to complete before the {{agent}} status updates to **Healthy**.

:::{note}
:applies_to: { stack: ga 9.4+, serverless: ga }

When you assign an agent to a policy that contains an integration with a minimum {{agent}} version requirement, {{fleet}} automatically reassigns the agent to the matching [version-specific agent policy](/reference/fleet/version-specific-agent-policies.md). This typically happens within a minute.
:::

## Edit or delete an integration policy [policy-edit-or-delete]

To edit or delete an integration policy from the {{agent}} policy that it's added to:

1. In {{fleet}}, select **Agent policies**. Select the name of the {{agent}} policy that includes the integration policy.
2. Find the integration policy. From its **Actions** menu, select **Edit integration** or **Delete integration**.

For the full steps, and what happens when you delete an integration policy, refer to [](/reference/fleet/edit-delete-integration-policy.md).

To update any secret values in an integration policy, refer to [Configure secret values in a policy](#agent-policy-secret-values).


## Copy a policy [copy-policy]

Policy definitions are stored in a plain-text YAML file that can be downloaded or copied to another policy:

1. In {{fleet}}, click **Agent policies**. Click the name of the policy you want to copy or download.
2. To copy a policy, click **Actions** → **Copy policy**. Name the new policy, and provide a description. The exact policy definition is copied to the new policy.

    Alternatively, view and download the policy definition by clicking **Actions** → **View policy**.



## Edit or delete a policy [policy-main-settings]

You can change high-level configurations like a policy’s name, description, default namespace, and agent monitoring status as necessary:

1. In {{fleet}}, click **Agent policies**. Click the name of the policy you want to edit or delete.
2. Click the **Settings** tab, make changes, and click **Save changes**

    Alternatively, click **Delete policy** to delete the policy. Existing data is not deleted. Any agents assigned to a policy must be unenrolled or assigned to a different policy before a policy can be deleted.



## Add custom fields [add-custom-fields]

Use this setting to add a custom field and value set to all data collected from the {{agents}} enrolled in an {{agent}} policy. Custom fields are useful when you want to identify or visualize all of the data from a group of agents, and possibly manipulate the data downstream.

To add a custom field:

1. In {{fleet}}, click **Agent policies**. Select the name of the policy you want to edit.
2. Click the **Settings** tab and scroll to **Custom fields**.
3. Click **Add field**.
4. Specify a field name and value.

    :::{image} images/agent-policy-custom-field.png
    :alt: Screen capture showing the UI to add a custom field and value
    :screenshot:
    :::

5. Click **Add another field** for additional fields. Click **Save changes** when you’re done.

To edit a custom field:

1. In {{fleet}}, click **Agent policies**. Select the name of the policy you want to edit.
2. Click the **Settings** tab and scroll to **Custom fields**. Any custom fields that have been configured are shown.
3. Click the edit icon to update a field or click the delete icon to remove it.

Adding custom fields is not supported for a small set of inputs:

* `apm`
* `cloudbeat` and all `cloudbeat/*` inputs
* `cloud-defend`
* `fleet-server`
* `pf-elastic-collector`, `pf-elastic-symbolizer`, and `pf-host-agent`
* `endpoint` inputs. Instead, use the advanced settings (`*.advanced.document_enrichment.fields`) of the {{elastic-defend}} Integration.
* `elastic_agent` inputs

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` To add a value that differs from one agent to another in the same policy, use [agent tags](#agent-policy-include-agent-tags) instead.


## Include agent tags in events [agent-policy-include-agent-tags]

```{applies_to}
stack: ga 9.6+
serverless: ga
```

Use this setting to add the [tags](/reference/fleet/filter-agent-list-by-tags.md) of each {{agent}} to the data it collects. You can then filter and group the data by agent tag in Discover, dashboards, alerting rules, and detection rules. Unlike [custom fields](#add-custom-fields), which add the same values for every agent in a policy, tags can differ from one agent to another.

This setting is off by default. It takes effect only for {{agents}} on version 9.6 or later that connect to {{fleet-server}} 9.6 or later. On {{serverless-short}}, Elastic manages {{fleet-server}} for you, so only the {{agent}} version matters.

To include agent tags in events:

1. In {{fleet}}, select **Agent policies**, then select the name of the policy you want to edit.
2. Select the **Settings** tab and scroll to **Advanced settings**.
3. For the **Include agent tags in events** setting, select **Enable**.
4. Select **Save changes**.

{{agent}} adds its tags to the `tags` field of each event, after any tags that the integration sets. For example, if an agent has the tags `production` and `eu-west`, and an integration adds the tag `forwarded`, the events from that integration contain:

```json
"tags": ["forwarded", "production", "eu-west"]
```

When you [add or remove tags](/reference/fleet/filter-agent-list-by-tags.md#add-tags-in-fleet) for an agent, you don't need to update the agent policy. The agent gets the new tags the next time it checks in with {{fleet}}. Events collected before the change keep their previous tags.

Agent tags are added to data from most integrations, including when they run in the [OTel runtime](/reference/fleet/elastic-agent-as-otel-collector.md). They aren't added to data from the following integrations:

* {{elastic-defend}}
* Elastic APM
* Synthetics monitors
* Universal Profiling
* [OpenTelemetry input packages](/reference/fleet/otel-integrations.md)

You can query the `tags` field to find data by agent tag in [Discover](/explore-analyze/discover.md), [dashboards](/explore-analyze/dashboards.md), [alerting rules](/explore-analyze/alerting.md), and [{{elastic-sec}} detection rules](/solutions/security/detect-and-alert.md). For example, the [KQL](/explore-analyze/query-filter/languages/kql.md) query `tags : "production"` matches events from agents tagged `production`.

In [{{esql}}](/explore-analyze/query-filter/languages/esql-kibana.md), use the [`MATCH`](elasticsearch://reference/query-languages/esql/functions-operators/search-functions/match.md) function instead of the `==` operator, because `==` doesn't match fields with more than one value, such as `tags`. For example, to find events from agents tagged `production` in your logs and metrics, use:

```esql
FROM logs-*, metrics-*
| WHERE MATCH(tags, "production")
```

To include agent tags in events for standalone {{agents}}, refer to [Configure feature flags for standalone {{agent}}s](/reference/fleet/elastic-agent-standalone-feature-flags.md#elastic-agent-standalone-feature-flag-settings).


## Configure agent monitoring [change-policy-enable-agent-monitoring]

Use these settings to collect monitoring logs and metrics from {{agent}}. All monitoring data will be written to the specified **Default namespace**.

1. In {{fleet}}, click **Agent policies**. Select the name of the policy you want to edit.
2. Click the **Settings** tab and scroll to **Agent monitoring**.
3. Select whether to collect agent logs, agent metrics, or both, from the {{agents}} that use the policy.

    When this setting is enabled an {{agent}} integration is created automatically.

4. Expand the **Advanced monitoring options** section to access [advanced settings](#advanced-agent-monitoring-settings).
5. Save your changes for the updated monitoring settings to take effect.


### Advanced agent monitoring settings [advanced-agent-monitoring-settings]

**HTTP monitoring endpoint**

Enabling this setting exposes a `/liveness` API endpoint that you can use to monitor {{agent}} health according to the following HTTP codes:

* `200`: {{agent}} is healthy. The endpoint returns a `200` OK status as long as {{agent}} is responsive and can process configuration changes.
* `500`: A component or unit is in a failed state.
* `503`: The agent coordinator is unresponsive.

You can pass a `failon` parameter to the `/liveness` endpoint to determine what component state will result in a `500` status. For example, `curl 'localhost:6792/liveness?failon=degraded'` will return `500` if a component is in a degraded state.

The possible values for `failon` are:

* `degraded`: Return an error if a component is in a degraded state or failed state, or if the agent coordinator is unresponsive.
* `failed`: Return an error if a unit is in a failed state, or if the agent coordinator is unresponsive.
* `heartbeat`: Return an error only if the agent coordinator is unresponsive.

If no `failon` parameter is provided, the default `failon` behavior is `heartbeat`.

The HTTP monitoring endpoint can also be [used with Kubernetes](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/#define-a-liveness-http-request), to restart the container for example.

When you enable this setting, you need to provide the host URL and port where the endpoint can be accessed. Using the default `localhost` is recommended.

When the HTTP monitoring endpoint is enabled you can also select to **Enable profiling at `/debug/pprof`**. This controls whether the {{agent}} exposes the `/debug/pprof/` endpoints together with the monitoring endpoints.

The heap profiles available from `/debug/pprof/` are included in [{{agent}} diagnostics](/reference/fleet/agent-command-reference.md#elastic-agent-diagnostics-command) by default. CPU profiles are also included when the `--cpu-profile` option is included. For full details about the profiles exposed by `/debug/pprof/` refer to the [pprof package documentation](https://pkg.go.dev/net/http/pprof).

Profiling at `/debug/pprof` is disabled by default. Data produced by these endpoints can be useful for debugging but present a security risk. It’s recommended to leave this option disabled if the monitoring endpoint is accessible over a network.

**Diagnostics rate limiting**

You can set a rate limit for the action handler for diagnostics requests coming from {{fleet}}. The setting affects only {{fleet}}-managed {{agents}}. By default, requests are limited to an interval of `1m` and a burst value of `1`. This setting does not affect diagnostics collected through the CLI.

**Diagnostics file upload**

This setting configures retries for the file upload client handling diagnostics requests coming from {{fleet}}. The setting affects only {{fleet}}-managed {{agents}}. By default, a maximum of `10` retries are allowed with an initial duration of `1s` and a backoff duration of `1m`. The client may retry failed requests with exponential backoff.


## Configure an automatic {{agent}} upgrade [#agent-policy-automatic-agent-upgrade]

```{applies_to}
stack: ga 9.1+
serverless: ga
```

For a high-scale deployment of {{fleet}}, you can configure an automatic, gradual rollout of a new minor or patch version to a percentage of the {{agents}} in your policy. For more information, refer to [Auto-upgrade agents enrolled in a policy](/reference/fleet/upgrade-elastic-agent.md#auto-upgrade-agents).

::::{note}
This feature is available only for certain subscription levels. For more information, check **Automatic agent binary upgrades** on the [Elastic subscriptions](https://www.elastic.co/subscriptions) page.
::::


## Change the output of a policy [change-policy-output]

If your [Elastic subscription level](https://www.elastic.co/subscriptions) supports **per policy output assignment**, you can change the output of a policy to send data to a different output.

1. In {{fleet}}, click **Settings** and view the list of available outputs. If necessary, click **Add output** to add a new output with the settings you require. For more information, refer to [Output settings](/reference/fleet/fleet-settings.md#output-settings).
2. Click **Agent policies**. Click the name of the policy you want to change, then click **Settings**.
3. Set **Output for integrations** and (optionally) **Output for agent monitoring** to use a different output, for example, {{ls}}. You might need to scroll down to see these options.

    {applies_to}`serverless: ga` If an AWS PrivateLink connection is set up for your project, you can select **Private Elasticsearch Output** to send this policy's data over your private endpoint while other policies keep using the default. Refer to [AWS PrivateLink and {{fleet}}](/deploy-manage/security/private-connectivity-aws.md#aws-privatelink-and-fleet).

    Unable to select a different output? Confirm that your [Elastic subscription level](https://www.elastic.co/subscriptions) supports **per policy output assignment** in {{fleet}}.

    :::{image} images/agent-output-settings.png
    :alt: Screen capture showing the {{ls}} output policy selected in an agent policy
    :screenshot:
    :::

4. Save your changes.

Any {{agent}}s enrolled in the agent policy will begin sending data to the specified outputs.


## Add a {{fleet-server}} to a policy [add-fleet-server-to-policy]

If you want to connect multiple agents to a specific on-premises {{fleet-server}}, you can add that {{fleet-server}} to a policy.

:::{image} images/add-fleet-server-to-policy.png
:alt: Screen capture showing how to add a {{fleet-server}} to a policy when creating or updating the policy.
:screenshot:
:::

When the policy is saved, all agents assigned to the policy are configured to use the new {{fleet-server}} as the controller.

Make sure that the {{agent}}s assigned to this policy all have connectivity to the {{fleet-server}} that you added. Lack of connectivity will prevent the {{agent}} from checking in with the {{fleet-server}} and receiving policy updates, but the agents will still forward data to the cluster.


## Configure secret values in a policy [agent-policy-secret-values]

When you create an integration policy you often need to provide sensitive information such as an API key or a password. To help ensure that data can’t be accessed inappropriately, any secret values used in an integration policy are stored separately from other policy details.

As well, after you’ve saved a secret value in {{fleet}}, the value is hidden in both the {{fleet}} UI and in the agent policy definition. When you view the agent policy (**Actions** → **View policy**), an environment variable is displayed in place of any secret values, for example `${SECRET_0}`.

::::{warning}
In order for sensitive values to be stored secretly in {{fleet}}, all configured {{fleet-server}}s must be on version 8.10.0 or higher.
::::


Though secret values stored in {{fleet}} are hidden, they can be updated. To update a secret value in an integration policy:

1. In {{fleet}}, click **Agent policies**. Select the name of the policy you want to edit.
2. Search or scroll to a specific integration. Open the **Actions** menu and select **Edit integration**. Any secret information is marked as being hidden.
3. Click the link to replace the secret value with a new one.

    :::{image} images/fleet-policy-hidden-secret.png
    :alt: Screen capture showing a hidden secret value as part of an integration policy
    :screenshot:
    :::

4. Click **Save integration**. The original secret value is overwritten in the policy.


## Set the maximum CPU usage [agent-policy-limit-cpu]

You can limit the amount of CPU consumed by {{agent}}. This parameter limits the number of operating system threads that can be executing Go code simultaneously in each Go process. You can specify an integer value not less than `0`, which is the default value that stands for "all available CPUs".

This limit applies independently to the agent and each underlying Go process that it supervises. For example, if {{agent}} is configured to supervise two {{beats}} with a CPU usage limit of `2` set in the policy, then the total CPU limit is six, where each of the three processes (one {{agent}} and two {{beats}}) may execute independently on two CPUs.

This setting is similar to the {{beats}} [`max_procs`](beats://reference/filebeat/configuration-general-options.md#_max_procs) setting. For more detail, refer to the [GOMAXPROCS](https://pkg.go.dev/runtime#GOMAXPROCS) function in the Go runtime documentation.

1. In {{fleet}}, click **Agent policies**. Select the name of the policy you want to edit.
2. Click the **Settings** tab and scroll to **Advanced settings**.
3. Set **Limit CPU usage** as needed. For example, to limit Go processes supervised by {{agent}} to two operating system threads each, set this value to `2`.


## Set the {{agent}} log level [agent-policy-log-level]

You can set the minimum log level that {{agents}} using the selected policy will send to the configured output. The default setting is `info`.

1. In {{fleet}}, click **Agent policies**. Select the name of the policy you want to edit.
2. Click the **Settings** tab and scroll to **Advanced settings**.
3. Set the **Agent logging level**.
4. Save your changes.

You can also set the log level for an individual agent:

1. In {{fleet}}, click **Agents**. In the **Host** column, select the agent you want to edit. 
2. Find the **Agent logging level** setting:
   
   ::::{applies-switch}
   :display: list

   :::{applies-item} { serverless: ga, stack: ga 9.1+ }
   On the agent's **Settings** tab.
   :::

   :::{applies-item} stack: ga =9.0
   On the agent's **Logs** tab.
   :::
   ::::

3. Set the **Agent logging level** and apply your changes. Or, you can choose to reset the agent to use the logging level specified in the agent policy.


## Configure log file rotation and retention [agent-policy-log-file-rotation-retention]

You can configure log file rotation and retention settings for {{agents}} enrolled in the selected policy. These settings control how {{agents}} manage their log files, including file size limits, the number of files to keep, and time-based rotation intervals.

To configure log file rotation and retention:

1. In {{fleet}}, click **Agent policies**. Select the name of the policy you want to edit.
2. Click the **Settings** tab and scroll to **Advanced settings**.
3. Configure the file logging settings as needed:

::::{note}
The fields are empty by default. When left empty, the values are set by {{agent}}. The default {{agent}} values are shown in the following table for reference.
::::

| Setting | Description |
| ------- | ----------- |
| **Agent logging to files** | When enabled, agents enrolled in the policy write logs to rotating files. |
| **Agent logging file size limit** | The maximum size limit of a log file in bytes. When the limit is reached, a new log file is generated automatically.<br><br>Agent default value: `10485760` (10 MB) |
| **Agent logging number of files** | The number of rotated log files to keep on disk. When this limit is reached, the oldest files are deleted first during log rotation. The value must be an integer between `2` and `1024`.<br><br>Agent default value: `7`|
| **Agent logging file rotation interval** | Enables log file rotation on time intervals in addition to size-based rotation. Specify a duration string such as `1s`, `1m`, `1h`, or `24h`. Time intervals of `1m`, `1h`, `24h`, `7*24h`, `30*24h`, and `365*24h` are boundary-aligned with minutes, hours, days, weeks, months, and years as reported by the local system clock. All other intervals are calculated from the Unix epoch.<br><br>Agent default value: `0` (Deactivated) |

4. Save your changes.


## Change the {{agent}} binary download location [agent-binary-download-settings]

{{agent}}s must be able to access the {{artifact-registry}} to download binaries during upgrades. By default {{agent}}s download artifacts from the artifact registry at `https://artifacts.elastic.co/downloads/`.

For {{agent}}s that cannot access the internet, you can specify agent binary download settings, and then configure agents to download their artifacts from the alternate location. For more information about running {{agent}}s in a restricted environment, refer to [Air-gapped environments](/reference/fleet/air-gapped.md).

{applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` An agent policy can use up to three download sources in priority order. When an upgrade starts, {{agent}} downloads the binaries from the first source. If that download fails, {{agent}} tries the next sources in order. {{agents}} earlier than version 9.6 only use the first source.

To change the binary download location:

1. In {{fleet}}, select **Agent policies**. Select the name of the policy you want to edit.
2. Select the **Settings** tab and scroll to **Agent binary download**.
3. Select the download location:

    ::::{applies-switch}

    :::{applies-item} { serverless: ga, stack: ga 9.6+ }
    1. In the **Download source order** section, select the first download source. To use the default source from the {{fleet}} [agent binary download settings](/reference/fleet/fleet-settings.md#fleet-agent-binary-download-settings), select **Default (currently *name*)**. This option follows the default source, even when you change it later.
    2. (Optional) To add a fallback source, select **Add download source**, and then select the source. You can add each source once.
    3. (Optional) To change the order, select a different source in each row. To remove a fallback source, select the **Remove download source** icon next to it.
    4. Select **Save changes**.

    The proxy, TLS, authentication, and disk space settings of the first source apply to all the sources in the list. For details, refer to [Fallback download sources](/reference/fleet/fleet-settings.md#agent-binary-multiple-sources).
    :::

    :::{applies-item} { stack: ga 9.0-9.5 }
    1. Select a download source from the list. The list includes the sources from the {{fleet}} [agent binary download settings](/reference/fleet/fleet-settings.md#fleet-agent-binary-download-settings). To use the default source, select **Default (currently *name*)**. This option follows the default source, even when you change it later.
    2. Select **Save changes**.
    :::

    ::::


## Set the {{agent}} host name format [fleet-agent-hostname-format-settings]

The **Host name format** setting controls the format of information provided about the current host through the [host.name](/reference/fleet/host-provider.md) key, in events produced by {{agent}}.

1. In {{fleet}}, click **Agent policies**. Select the name of the policy you want to edit.
2. Click the **Settings** tab and scroll to **Host name format**.
3. Select one of the following:

    * **Hostname**: Information about the current host is in a non-fully-qualified format (`somehost`, rather than `somehost.example.com`). This is the default reporting format.
    * **Fully Qualified Domain Name (FQDN)**: Information about the current host is in FQDN format (`somehost.example.com` rather than `somehost`). This helps you to distinguish between hosts on different domains that have similar names. The fully qualified hostname allows each host to be more easily identified when viewed in {{kib}}, for example.

4. Save your changes.

::::{note}
FQDN reporting is not currently supported in APM.
::::


For FQDN reporting to work as expected, the hostname of the current host must either:

* Have a CNAME entry defined in DNS.
* Have one of its corresponding IP addresses respond successfully to a reverse DNS lookup.

If neither pre-requisite is satisfied, `host.name` continues to report the hostname of the current host in a non-fully-qualified format.


## Set an unenrollment timeout for inactive agents [fleet-agent-unenrollment-timeout]

You can configure a length of time after which any inactive {{agent}}s are automatically unenrolled and their API keys invalidated. This setting is useful when you have agents running in an ephemeral environment, such as Docker or {{k8s}}, and you want to prevent inactive agents from consuming unused API keys.

To configure an unenrollment timeout for inactive agents:

1. In {{fleet}}, click **Agent policies**. Select the name of the policy you want to edit.
2. Click the **Settings** tab and scroll to **Inactive agent unenrollment timeout**.
3. Specify an unenrollment timeout period in seconds.
4. Save your changes.

After you set an unenrollment timeout, any inactive agents are unenrolled automatically after the specified period of time. The unenroll task runs every ten minutes, and it unenrolls a maximum of one thousand agents at a time.


## Policy scaling recommendations [agent-policy-scale]

A single instance of {{fleet}} supports a maximum of 1000 {{agent}} policies. If more policies are configured, UI performance might be impacted. The maximum number of policies is not affected by the number of spaces in which the policies are used.

If you are using {{agent}} with [{{serverless-full}}](/deploy-manage/deploy/elastic-cloud/serverless.md), the maximum supported number of {{agent}} policies is 500.

To stay within these limits, group agents by role rather than creating a policy for each host. Refer to [](/reference/fleet/scale-integration-policies.md).

## Scaling limitations of integration package policies [integration-policies-scale-limitations]

A single {{agent}} policy supports a maximum of 10,000 integration package policies.

If you're approaching this limit because you've created one integration policy per host, you can usually consolidate them into a single policy. Refer to [](/reference/fleet/scale-integration-policies.md).
