---
description: Configure global settings for enrolled Elastic Agents with the Fleet Settings tab, including Fleet Server hosts, outputs, agent binary download sources, proxies, and advanced options.
mapped_pages:
  - https://www.elastic.co/guide/en/fleet/current/fleet-settings.html
applies_to:
  stack: ga
  serverless: ga
products:
  - id: fleet
  - id: elastic-agent
---

# Fleet settings [fleet-settings]

::::{note}
The settings described here are configurable through the {{fleet}} UI. Refer to [{{fleet}} settings in {{kib}}](kibana://reference/configuration-reference/fleet-settings.md) for a list of settings that you can configure in the [`kibana.yml`](/deploy-manage/stack-settings.md) configuration file.
::::


On the **Settings** tab in **Fleet**, you can configure global settings available to all {{agent}}s enrolled in {{fleet}}. This includes {{fleet-server}} hosts and output settings.


## {{fleet-server}} host settings [fleet-server-hosts-setting]

Select **Edit hosts** and specify the host URLs your {{agent}}s will use to connect to a {{fleet-server}}.

::::{tip}
If the **Edit hosts** option is grayed out, {{fleet-server}} hosts are configured outside of {{fleet}}. For more information, refer to [{{fleet}} settings in {{kib}}](kibana://reference/configuration-reference/fleet-settings.md).
::::


Not sure if {{fleet-server}} is running? Refer to [What is {{fleet-server}}?](/reference/fleet/fleet-server.md).

On self-managed clusters, you must specify one or more URLs.

On {{ecloud}}, this field is populated automatically. On {{ech}} deployments, if you are using Azure Private Link, GCP Private Service Connect, or AWS PrivateLink and enrolling the {{agent}} with a private link URL, ensure that this setting is configured. Otherwise, {{agent}} will reset to use a default address instead of the private link URL.

{applies_to}`serverless: ga` If an AWS PrivateLink connection is set up for your project, {{fleet}} adds a **Private Fleet Server** host that points to your private endpoint. Select it to send agent traffic over the private connection. Refer to [AWS PrivateLink and {{fleet}}](/deploy-manage/security/private-connectivity-aws.md#aws-privatelink-and-fleet). For other private connectivity services, such as Azure Private Link, configure this setting with the private URL. Otherwise, {{agent}} resets to a default address instead of the private URL. Refer to [Azure Private Link and {{fleet}}](/deploy-manage/security/private-connectivity-azure.md#azure-private-link-and-fleet).

::::{note}
If a URL is specified without a port, {{kib}} sets the port to `80` (http) or `443` (https).
::::


By default, {{fleet-server}} is typically exposed on the following ports:

`8220`
:   Default {{fleet-server}} port for self-managed clusters

`443` or `9243`
:   Default {{fleet-server}} port for {{ecloud}}. View the {{fleet}} **Settings** tab to find the actual port that’s used.

::::{important}
The exposed ports must be open for ingress and egress in the firewall and networking rules on the host to allow {{agent}}s to communicate with {{fleet-server}}.
::::


Specify multiple URLs (select **Add row**) to scale out your deployment and provide automatic failover. If multiple URLs exist, {{fleet}} shows the first provided URL for enrollment purposes. Enrolled {{agent}}s will connect to the URLs in round robin order until they connect successfully.

When a {{fleet-server}} is added or removed from the list, all agent policies are updated automatically.

**Examples:**

* `https://192.0.2.1:8220`
* `https://abae718c1276457893b1096929e0f557.fleet.eu-west-1.aws.qa.cld.elstc.co:443`
* `https://[2001:db8::1]:8220`


## Output settings [output-settings]

Add or edit output settings to specify where {{agent}}s send data. {{agent}}s use the default output if you don’t select an output in the agent policy.

The {{ecloud}} internal output is locked, so you can't edit it. It handles internal routing to reduce external network charges when you use the {{ecloud}} agent policy, and it provides visibility for troubleshooting on {{ece}}.

{applies_to}`serverless: ga` If an AWS PrivateLink connection is set up for your project, {{fleet}} adds a **Private Elasticsearch Output** that points to your private endpoint. Refer to [AWS PrivateLink and {{fleet}}](/deploy-manage/security/private-connectivity-aws.md#aws-privatelink-and-fleet).

::::{note}
If your [Elastic subscription level](https://www.elastic.co/subscriptions) supports **per integration output assignment**, you can configure {{agent}} to [send data to different outputs for different integration policies](/reference/fleet/integration-level-outputs.md).
::::


To add or edit an output:

1. Go to **{{fleet}}** > **Settings**.
2. Under **Outputs**, select **Add output** or **Edit**.

    :::{image} images/fleet-add-output-button.png
    :alt: {{fleet}} Add output button
    :::

    The **Add new output** UI opens.

3. Set the output name and type.
4. Specify settings for the output type you selected:

    * [{{es}} output settings](/reference/fleet/es-output-settings.md)
    * [{{ls}} output settings](/reference/fleet/ls-output-settings.md)
    * [Kafka output settings](/reference/fleet/kafka-output-settings.md)
    * [Remote {{es}} output](/reference/fleet/remote-elasticsearch-output.md)

5. Select **Save and apply settings**.

::::{tip}
If the options for editing an output are grayed out, outputs are configured outside of {{fleet}}. For more information, refer to [{{fleet}} settings in {{kib}}](kibana://reference/configuration-reference/fleet-settings.md).
::::

## Agent binary download settings [fleet-agent-binary-download-settings]

{{agent}}s must be able to access the {{artifact-registry}} to download binaries during upgrades. By default {{agent}}s download artifacts from the artifact registry at `https://artifacts.elastic.co/downloads/`.

For {{agent}}s that cannot access the internet, you can specify agent binary download settings, and then configure agents to download their artifacts from the alternate location. For more information about running {{agent}}s in a restricted environment, refer to [Air-gapped environments](/reference/fleet/air-gapped.md).

To add or edit the source of binary downloads:

1. Go to **{{fleet}}** > **Settings**.
2. Under **Agent Binary Download**, select **Add agent binary source** or edit an existing agent binary source.
3. Set the agent binary source name.
4. For **Host**, specify the address where you are hosting the artifacts repository.
5. (Optional) To make this location the default, select **Make this host the default for all agent policies**. {{agent}}s use the default location if you don’t select a different agent binary source in the agent policy.
6. {applies_to}`serverless: ga` {applies_to}`stack: ga 9.6+` (Optional) To stop {{agents}} from reserving disk space before upgrades, turn off **Reserve disk space before upgrading agents**. For details, refer to [Reserve disk space before upgrades](#agent-binary-reserve-diskspace).
7. Select **Save and apply settings**.

Changes to a download source also affect the agent policies that use it:

* If you make a different source the default, agent policies that use **Default** switch to the new default source.
* If you delete a download source, {{fleet}} removes it from all agent policies that use it. A policy that has no download source left uses the default source.

### Fallback download sources [agent-binary-multiple-sources]
```{applies_to}
serverless: ga
stack: ga 9.6+
```

An agent policy can use up to three download sources in priority order. If the download from the first source fails, {{agents}} try the next sources in order. {{agents}} earlier than version 9.6 only use the first source. To select the sources for a policy, refer to [Change the {{agent}} binary download location](/reference/fleet/agent-policy.md#agent-binary-download-settings).

When an agent policy uses more than one download source, {{fleet}} takes the proxy, TLS, authentication, and disk space settings from the first source in the policy and applies them to all the sources. The settings of the other sources in the list aren't used.

Before you add fallback sources to a policy, make sure that:

* Every source accepts the certificates and credentials of the first source. {{agents}} send the first source's credentials to every source in the list, so only add sources that you trust with them.
* Every source can be reached through the proxy of the first source, if it uses one.

### Reserve disk space before upgrades [agent-binary-reserve-diskspace]
```{applies_to}
serverless: ga
stack: ga 9.6+
```

Before an upgrade, {{agent}} reserves disk space for the new agent package. If there isn't enough space, the upgrade fails early, before the download starts. This behavior is on by default.

If reserving disk space causes upgrade problems, edit the download source and turn off **Reserve disk space before upgrading agents**. The setting applies to agent policies that use the download source as their first source. To turn off the reservation for some agent policies only, add a second download source with the same host, turn off the switch on it, and select it as the first source in those policies.

On self-managed, {{ece}}, and {{eck}} deployments, you can also set this behavior in `kibana.yml` with the `reserve_diskspace` setting of a [preconfigured download source](kibana://reference/configuration-reference/fleet-settings.md).

For standalone {{agents}}, use the `agent.download.reserve_diskspace.enabled` setting. For details, refer to [Configure download settings for standalone {{agent}} upgrades](/reference/fleet/elastic-agent-standalone-download.md).


### Configure TLS for binary downloads [agent-binary-ssl]

```{applies_to}
stack: ga 9.1+
```

You can optionally secure connections to your binary download source using TLS. These settings correspond to the certificates the agent uses when connecting to the download host.

In the **Add/Edit agent binary source** flyout, expand this section to configure TLS:

::::{applies-switch}
:display: list

:::{applies-item} stack: ga 9.4+
**TLS / Secure connection**
:::

:::{applies-item} stack: ga 9.1-9.3
**Authentication**
:::
::::

The following TLS options are available when adding or editing an agent binary source:

| **UI field**                       | **Purpose**                                                                 |
|------------------------------------|-----------------------------------------------------------------------------|
| Server SSL certificate authorities | Trusted certificate authorities (CAs) for verifying the server certificate. |
| Client SSL certificate             | Client certificate to use for mTLS authentication with the download host.   |
| Client SSL certificate key         | Private key associated with the client certificate.                         |

If the download source uses a proxy, {{agents}} use the TLS settings of the proxy instead of these settings. For more information about proxies, refer to [Using a proxy server with {{agent}} and {{fleet}}](/reference/fleet/fleet-agent-proxy-support.md).


### Configure authentication for binary downloads [agent-binary-auth]

```{applies_to}
stack: ga 9.4+
serverless: ga
```

If your self-hosted artifact registry requires authentication, configure {{agents}} to send the appropriate credentials when downloading binaries. {{fleet}} supports HTTP Basic authentication with a username and password, or authentication with an API key.

To configure authentication:

1. Go to **{{fleet}}** > **Settings**.
2. Under **Agent Binary Download**, select **Add agent binary source** or edit an existing agent binary source.
3. Expand the **Authentication** section.
4. Select the authentication mode:

    * **None** (default): No credentials are sent with download requests.
    * **Username & password**: {{agent}} sends an HTTP Basic authentication header with each request. You must provide a value in the **Username** and **Password** fields.
    * **API key**: {{agent}} sends an `Authorization: ApiKey <api-key>` header with each request. You must provide an **API key**.

    :::{note}
    The **Password** and **API key** values are stored as [secrets](/reference/fleet/agent-policy.md#agent-policy-secret-values) managed by {{fleet-server}}.
    :::

5. Optionally, you can add custom HTTP headers that {{agent}} includes on every request to your artifact registry:
    
    1. Under **Headers**, enter a **Key** and **Value** pair for the custom header.
    2. (Optional) Select **Add header** to add another key-value pair.

6. Click **Save and apply settings**.


## Proxies [proxy-settings]

You can specify a proxy server to be used in {{fleet-server}}, {{agent}} outputs, or for any agent binary download sources. For full details about proxy configuration refer to [Using a proxy server with {{agent}} and {{fleet}}](/reference/fleet/fleet-agent-proxy-support.md).

## Advanced settings [fleet-advanced-settings]

On the **{{fleet}}** > **Settings** page, you can also configure {{fleet}} to automatically delete unenrolled agents or to display agentless resources for inspection and diagnostics purposes.

### Delete unenrolled agents [delete-unenrolled-agents-setting]

After an {{agent}} has been unenrolled in {{fleet}}, a number of documents about the agent are retained in case the agent needs to be recovered at some point. You can choose to have all data related to an unenrolled agent deleted automatically. The cleanup is performed every hour.

This option can also be enabled by adding the `xpack.fleet.enableDeleteUnenrolledAgents: true` setting to the [{{kib}} settings file](/deploy-manage/stack-settings.md#kib-settings).

To enable automatic deletion of unenrolled agents:

1. Go to **{{fleet}}** > **Settings**.
2. In the **Advanced Settings** section, enable the **Delete unenrolled agents** option.

### Show {{managed-integration}} resources [show-agentless-resources-setting]

```{applies_to}
serverless: unavailable
stack: preview 9.1-9.4
```

If you have [{{managed-integrations}}](/reference/managed-integrations/index.md) deployed, you can enable the **Show agentless resources** option to display the Managed integration collectors and the Managed integration policies in {{fleet}} for inspection and diagnostics purposes. This setting is stored locally, and it's only visible to you.

To display {{managed-integration}} resources in the agent and agent policy lists:

1. Go to **{{fleet}}** > **Settings**.
2. In the **Advanced Settings** section, enable **Show agentless resources**.

You can [view and request diagnostics](/troubleshoot/ingest/fleet/diagnostics.md#agent-diagnostics-collect) for Managed integration collectors, but you cannot upgrade, unenroll, or reassign them.
