---
navigation_title: "Quickstart: Send OTLP data to Elastic Cloud"
description: Configure the Managed OTLP Endpoint to send logs, metrics, and traces from any OTLP-compatible collector or SDK to Elastic Serverless or Elastic Cloud Hosted.
mapped_pages:
  - https://www.elastic.co/guide/en/serverless/current/collect-data-with-native-otlp.html
applies_to:
  stack:
    version: 'ga serverless, ga 9.0+'
    deployment: ech
    project: 'observability, security'
products:
  - id: cloud-serverless
  - id: cloud-hosted
  - id: observability
---

# Quickstart: Send OTLP data to Elastic Serverless or Elastic Cloud Hosted

Use this guide if you have an existing OTLP-compatible collector or SDK and want to send data directly to Elastic using the {{motlp}} — without switching to {{edot}}.

The {{motlp}} provides an endpoint for OpenTelemetry SDKs and Collectors to send telemetry data, with Elastic handling scaling, data processing, and storage. Refer to [{{motlp}}](/reference/managed-inputs/managed-otlp-endpoint.md) for more information.

The {{motlp}} is designed for the following use cases:

* Logs & Infrastructure Monitoring: Logs forwarded in OTLP format and host and Kubernetes metrics in OTLP format.
* APM: Application telemetry in OTLP format.

Keep reading to learn how to use the {{motlp}} to send logs, metrics, and traces to your Serverless project or {{ech}} cluster.

:::{note}
:applies_to: stack: { version: 'ga 9.0+', deployment: ech }
On {{ech}}, the Managed OTLP endpoint requires a deployment version 9.0 or later.
:::

## Send data to Elastic

Follow these steps to send data to Elastic using the {{motlp}}.

:::::::{stepper}

::::::{step} Find your endpoint

:::::{applies-switch}
::::{applies-item} stack: { version: serverless, project: 'observability, security' }
1. Log in to the {{ecloud}} Console.
2. Find your project and select **Manage**.
3. Under **Application endpoints**, select **OpenTelemetry**.
4. Copy the **Direct endpoint** value from the flyout.

:::{tip}
:applies_to: stack: { version: serverless, project: observability }
Alternatively, from within your project, go to **Add data** and select **OpenTelemetry** under **Applications**. In **Configure the OpenTelemetry SDK**, copy the `OTEL_EXPORTER_OTLP_ENDPOINT` value. The same step shows an `OTEL_EXPORTER_OTLP_HEADERS` value in the form `Authorization=ApiKey <key>`, which contains a pre-configured API key for the {{motlp}}. Copy the `<key>` part to skip the next step.
:::
::::

::::{applies-item} stack: { version: '9.0+', deployment: ech }
1. Log in to the {{ecloud}} Console.
2. From the home page, find your deployment in **Hosted deployments**, and select **Manage**.
3. Under **Application endpoints, cluster and component IDs**, select **Managed OTLP**.
4. Copy the **Direct endpoint** value from the flyout.
::::
:::::

::::::

::::::{step} Create an API key

:::{note}
The {{motlp}} validates API keys using {{product.apm}} application privileges. Index-level privilege scoping is not yet supported, meaning that API keys with custom index-level role descriptors return a `PermissionDenied` error.
:::

:::::{applies-switch}
::::{applies-item} stack: { version: serverless, project: 'observability, security' }

:::{dropdown} Using {{kib}}
1. Go to **Admin and Settings** → **API keys**.
2. Click **Create API key**, enter a name, and enable **Control security privileges**.
3. In the role descriptors box, enter the following privileges:

    ```json
    {
      "otlp_writer": {
        "applications": [
          {
            "application": "apm",
            "resources": ["*"],
            "privileges": ["event:write"]
          }
        ]
      }
    }
    ```

4. Click **Create API key** and copy the encoded value.
:::

:::{dropdown} Using the {{es}} API
Use the [Create API key](https://www.elastic.co/docs/api/doc/elasticsearch-serverless/operation/operation-security-create-api-key) API:

```console
POST /_security/api_key
{
  "name": "otlp-writer",
  "role_descriptors": {
    "otlp_writer": {
      "applications": [
        {
          "application": "apm",
          "resources": ["*"],
          "privileges": ["event:write"]
        }
      ]
    }
  }
}
```
:::{note}
The API key authenticates the OTLP shipper to the {{motlp}}. To send data through the endpoint, the API key needs, at minimum, the `event:write` privilege for the `apm` application.
:::
:::
::::

::::{applies-item} stack: { version: '9.0+', deployment: ech }
:::{dropdown} Using {{kib}}
1. Go to **Stack Management** → **API keys**.
2. Click **Create API key**, enter a name, and enable **Control security privileges**.
3. In the role descriptors box, enter the following privileges:

    ```json
    {
      "otlp_writer": {
        "applications": [
          {
            "application": "apm",
            "resources": ["*"],
            "privileges": ["event:write"]
          }
        ]
      }
    }
    ```

4. Click **Create API key** and copy the encoded value.
:::

:::{dropdown} Using the {{es}} API
Use the [Create API key](https://www.elastic.co/docs/api/doc/elasticsearch/operation/operation-security-create-api-key) API:

```console
POST /_security/api_key
{
  "name": "otlp-writer",
  "role_descriptors": {
    "otlp_writer": {
      "applications": [
        {
          "application": "apm",
          "resources": ["*"],
          "privileges": ["event:write"]
        }
      ]
    }
  }
}
```
:::{note}
The API key authenticates the OTLP shipper to the {{motlp}}. The `event:write` privilege for the `apm` application is the minimum required to send data through the endpoint.
:::
:::
::::
:::::

::::::

::::::{step} Configure your OTLP shipper

The final step is to configure your Collector or SDK to use the {{motlp}} endpoint and your Elastic API key to send data to {{ecloud}}.

:::::{tab-set}

::::{tab-item} OpenTelemetry Collector
To send data to the {{motlp}} from the {{edot}} Collector or the contrib Collector, configure the `otlp` exporter:

```yaml
exporters:
  otlp:
    endpoint: https://<motlp-endpoint>
    headers:
      Authorization: ApiKey <your-api-key>
```

Set the API key as an environment variable or directly in the configuration as shown in the example.
::::

::::{tab-item} OpenTelemetry SDK
To send data to the {{motlp}} from {{edot}} SDKs or contrib SDKs, set the following variables in your application's environment:

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT="https://<motlp-endpoint>"
export OTEL_EXPORTER_OTLP_HEADERS="Authorization=ApiKey <your-api-key>"
```
::::

::::{tab-item} Kubernetes
You can store your API key in a Kubernetes secret and reference it in your OTLP exporter configuration. This is more secure than hardcoding credentials.

The API key from {{kib}} does not include the `ApiKey` scheme. You must prepend `ApiKey ` before storing it.

For example, if your API key from {{kib}} is `abc123`, run:

```bash
kubectl create secret generic otlp-api-key \
  --namespace=default \
  --from-literal=api-key="ApiKey abc123"
```

Mount the secret as an environment variable or file, then reference it in your OTLP exporter configuration:

```yaml
exporters:
  otlp:
    endpoint: https://<motlp-endpoint>
    headers:
      Authorization: ${API_KEY}
```

And in your deployment spec:

```yaml
env:
  - name: API_KEY
    valueFrom:
      secretKeyRef:
        name: otlp-api-key
        key: api-key
```

:::{important}
Always include the `ApiKey` scheme in the stored value. `kubectl create secret --from-literal` encodes the value for you. If you write the Secret manifest by hand instead, Base64-encode the full string, including the scheme, and put it under `data:`.
:::
::::

:::::

::::::

:::::::

## Differences from the Elastic APM endpoint

:::{include} /solutions/observability/get-started/opentelemetry/_snippets/motlp-vs-apm-endpoint.md
:::

## Troubleshooting

Refer to [Troubleshoot the {{motlp}}](/reference/managed-inputs/troubleshooting.md).

## Provide feedback

Help improve the Elastic Cloud Managed OTLP Endpoint by sending us feedback in our [discussion forum](https://discuss.elastic.co/c/apm) or [community Slack](https://elasticstack.slack.com/signup#/domain-signup).

For {{agent}} feedback, open an issue in the [elastic-agent repository](https://github.com/elastic/elastic-agent/issues).

## What's next

Visualize your OpenTelemetry data. Learn more in [](/solutions/observability/otlp-visualize.md).
