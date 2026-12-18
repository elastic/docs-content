---
mapped_pages:
  - https://www.elastic.co/guide/en/security/current/offline-endpoint.html
applies_to:
  stack: all
products:
  - id: security
---

# Configure offline endpoints and air-gapped environments [offline-endpoint]

By default, {{elastic-endpoint}} continuously defends against the latest threats by automatically downloading global artifact updates from [https://artifacts.security.elastic.co](https://artifacts.security.elastic.co). When running {{elastic-endpoint}} in a restricted network, you can set up a local mirror server to proxy updates to endpoints that cannot access `elastic.co` URLs directly.

* If your endpoints cannot access the internet directly, set up a local HTTP mirror server. Refer to [Host an {{elastic-endpoint}} artifact mirror](#artifact-mirror).
* If your endpoints are running in an air-gapped environment, set up a local HTTP server and manually copy global artifact updates. Refer to [Host an air-gapped {{elastic-endpoint}} artifact server](#air-gapped-artifact-server).


## Host an {{elastic-endpoint}} artifact mirror [artifact-mirror]

You can deploy your own {{elastic-endpoint}} global artifact mirror to enable endpoints to update their global artifacts automatically through another server acting as a proxy. This allows endpoints to get updates even when they can’t directly access the internet.

Complete these steps:

1. Deploy an HTTP reverse proxy server.
2. Configure {{elastic-endpoint}} to read from the proxy server.


### Step 1: Deploy an HTTP reverse proxy server [_step_1_deploy_an_http_reverse_proxy_server]

Set up and configure an HTTP reverse proxy to forward requests to [https://artifacts.security.elastic.co](https://artifacts.security.elastic.co) and include response headers from the elastic.co server when proxying.

::::{important}
The entity tag (`Etag`) header is a mandatory HTTP response header that you *must* set in your server configuration file. {{elastic-endpoint}} uses the `Etag` header to determine whether your global artifacts have been updated since they were last downloaded. If your server configuration file does not contain an `ETag` header, {{elastic-endpoint}} won’t download new artifacts when they’re available.
::::


:::::{dropdown} Example: Nginx
This example script starts an Nginx Docker image and configures it to proxy artifacts:

```sh
cat > nginx.conf << EOF
server {
  location / {
    proxy_pass https://artifacts.security.elastic.co;
  }
}
EOF
docker run -v "$PWD"/nginx.conf:/etc/nginx/conf.d/default.conf:ro -p 80:80 nginx
```

::::{important}
This example script is not appropriate for production environments. We recommend configuring the Nginx server to use [TLS](http://nginx.org/en/docs/http/configuring_https_servers.html) according to your IT policies. Refer to [Nginx documentation](https://docs.nginx.com/nginx/admin-guide/installing-nginx/) for more information on downloading and configuring Nginx.
::::


:::::


:::::{dropdown} Example: Apache HTTPD
This example script starts an Apache httpd Docker image and configures it to proxy artifacts:

```sh
docker run --rm httpd cat /usr/local/apache2/conf/httpd.conf > httpd.conf
cat >> httpd.conf << EOF
LoadModule proxy_module modules/mod_proxy.so
LoadModule proxy_http_module modules/mod_proxy_http.so
LoadModule ssl_module modules/mod_ssl.so

SSLProxyEngine on
ServerName localhost
ProxyPass / https://artifacts.security.elastic.co/
ProxyPassReverse / https://artifacts.security.elastic.co/
EOF
docker run -p 80:80 -v "$PWD"/httpd.conf:/usr/local/apache2/conf/httpd.conf httpd
```

::::{important}
This example script is not appropriate for production environments. We recommend configuring httpd to use [TLS](https://httpd.apache.org/docs/trunk/ssl/ssl_howto.html) according to your IT policies. Refer to [Apache documentation](https://httpd.apache.org) for more information on downloading and configuring Apache httpd.
::::


:::::



### Step 2: Configure {{elastic-endpoint}} [_step_2_configure_elastic_endpoint]

Set the `advanced.artifacts.global.base_url` advanced setting for each [{{elastic-defend}} integration policy](configure-an-integration-policy-for-elastic-defend.md) that needs to use the mirror. Note that there’s a separate setting for each operating system:

* `linux.advanced.artifacts.global.base_url`
* `mac.advanced.artifacts.global.base_url`
* `windows.advanced.artifacts.global.base_url`

:::{image} /solutions/images/security-offline-adv-settings.png
:alt: Integration policy advanced settings
:screenshot:
:::


## Host an air-gapped {{elastic-endpoint}} artifact server [air-gapped-artifact-server]

If {{elastic-endpoint}} needs to operate completely offline in a closed network, you can set up a mirror server and manually update it with new artifact updates regularly.

Complete these steps:

1. Deploy an HTTP file server.
2. Configure {{elastic-endpoint}} to read from the file server.
3. Manually copy artifact updates to the file server.


### Step 1: Deploy an HTTP file server [_step_1_deploy_an_http_file_server]

Deploy an HTTP file server to serve files from a local directory, which will be filled with artifact update files in a later step.

::::{important}
The entity tag (`Etag`) header is a mandatory HTTP response header that you *must* set in your server configuration file. {{elastic-endpoint}} uses the `Etag` header to determine whether your global artifacts have been updated since they were last downloaded. If your server configuration file does not contain an `ETag` header, {{elastic-endpoint}} won’t download new artifacts when they’re available.
::::


:::::{dropdown} Example: Nginx
This example script starts an Nginx Docker image and configures it as a file server:

```sh
cat > nginx.conf << 'EOF'
# set compatible etag format
map $sent_http_etag $elastic_etag {
  "~(.*)-(.*)" "$1$2";
}
server {
  root /app/static;
  location / {
    add_header ETag "$elastic_etag";
  }
}
EOF
docker run -v "$PWD"/nginx.conf:/etc/nginx/conf.d/default.conf:ro -v "$PWD"/static:/app/static:ro -p 80:80 nginx
```

::::{important}
This example script is not appropriate for production environments. We recommend configuring the Nginx server to use [TLS](http://nginx.org/en/docs/http/configuring_https_servers.html) according to your IT policies. Refer to [Nginx documentation](https://docs.nginx.com/nginx/admin-guide/installing-nginx/) for more information on downloading and configuring Nginx.
::::


:::::


:::::{dropdown} Example: Apache HTTPD
This example script starts an Apache httpd Docker image and configures it as a file server:

```sh
docker run --rm httpd cat /usr/local/apache2/conf/httpd.conf > my-httpd.conf
cat >> my-httpd.conf << 'EOF'
# set compatible etag format
FileETag MTime
EOF
docker run -p 80:80 -v "$PWD/static":/usr/local/apache2/htdocs/ -v "$PWD"/my-httpd.conf:/usr/local/apache2/conf/httpd.conf:ro httpd
```

::::{important}
This example script is not appropriate for production environments. We recommend configuring httpd to use [TLS](https://httpd.apache.org/docs/trunk/ssl/ssl_howto.html) according to your IT policies. Refer to [Apache documentation](https://httpd.apache.org) for more information on downloading and configuring Apache httpd.
::::


:::::



### Step 2: Configure {{elastic-endpoint}} [_step_2_configure_elastic_endpoint_2]

Set the `advanced.artifacts.global.base_url` advanced setting for each [{{elastic-defend}} integration policy](configure-an-integration-policy-for-elastic-defend.md) that needs to use the mirror. Note that there’s a separate setting for each operating system:

* `linux.advanced.artifacts.global.base_url`
* `mac.advanced.artifacts.global.base_url`
* `windows.advanced.artifacts.global.base_url`

:::{image} /solutions/images/security-offline-adv-settings.png
:alt: Integration policy advanced settings
:screenshot:
:::


### Step 3: Manually copy artifact updates [_step_3_manually_copy_artifact_updates]

Download the most recent artifact files from the Elastic global artifact server, then copy those files to the server instance you created in step 1.

Below is an example script that downloads all the global artifact updates. There are different artifact files for each version of {{elastic-endpoint}}. Change the value of the `ENDPOINT_VERSION` variable in the example script to match the deployed version of {{elastic-endpoint}}.

```sh subs=true
export ENDPOINT_VERSION={{version.stack}} && wget -P downloads/endpoint/manifest https://artifacts.security.elastic.co/downloads/endpoint/manifest/artifacts-$ENDPOINT_VERSION.zip && zcat -q downloads/endpoint/manifest/artifacts-$ENDPOINT_VERSION.zip | jq -r '.artifacts | to_entries[] | .value.relative_url' | xargs -I@ curl "https://artifacts.security.elastic.co@" --create-dirs -o ".@"
```

This command will download files and directory structure that should be directly copied to the file server.

Elastic releases updates continuously as detection engines are improved. Therefore, we recommend updating air-gapped environments at least monthly to stay current with artifact updates.


## Validate your self-hosted artifact server [validate-artifact-server]

Each new global artifact update release increments a version identifier that you can check to ensure that {{elastic-endpoint}} has received and installed the latest version.

To confirm the latest version of the artifacts for a given {{elastic-endpoint}} version, check the published version. This example script checks the version:

```sh subs=true
curl -s https://artifacts.security.elastic.co/downloads/endpoint/manifest/artifacts-{{version.stack}}.zip | zcat -q | jq -r .manifest_version
```

Replace `https://artifacts.security.elastic.co` in the command above with your local mirror server to validate that the artifacts are served correctly.

After updating the {{elastic-endpoint}} configuration to read from the mirror server, use {{kib}}'s [Discover view](../../../explore-analyze/discover.md) to look up the installed version of the global artifacts. The `endpoint.policy` response documents store it in the `Endpoint.policy.applied.artifacts.global.version` field:

- In [{{esql}} mode](/explore-analyze/discover/switch-esql-mode.md#switch-discover-query-mode), replace `<host-name>` with the name of the host you're checking. Run the query to get its latest policy response in the selected time range.

  ```esql
  FROM metrics-endpoint.policy-*
  | WHERE host.name == "<host-name>"
  | SORT @timestamp DESC
  | LIMIT 1
  | KEEP @timestamp, host.name, agent.version, Endpoint.policy.applied.artifacts.global.version, Endpoint.policy.applied.status
  ```

- In [classic mode](/explore-analyze/discover/switch-esql-mode.md#revert-to-classic-mode), find the latest policy response for your host.

  1. From the data view menu, select a data view that includes `metrics-endpoint.policy-*`. If none exists, [create a data view](/explore-analyze/find-and-organize/data-views/create-data-view.md) with `metrics-endpoint.policy-*` in the **Index pattern** field.
  2. In the KQL search bar, enter `event.dataset: "endpoint.policy" AND host.name: "<host-name>"`. Replace `<host-name>` with the name of the host you're checking.
  3. Add `agent.version` and `Endpoint.policy.applied.artifacts.global.version` as columns.
  4. Sort by `@timestamp` in descending order to show the latest response first.

  :::{image} /solutions/images/security-offline-endpoint-version-discover.png
  :alt: Discover in classic mode showing the agent and global artifact versions for each policy response
  :screenshot:
  :::

In the latest response for your host, confirm that `agent.version` matches the {{elastic-endpoint}} version in the manifest URL. Then compare `Endpoint.policy.applied.artifacts.global.version` with the version the `curl` command returned.

