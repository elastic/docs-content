---
navigation_title: "Host a documentation artifact repo"
applies_to:
  self: ga 9.1+
products:
  - id: kibana
  - id: security
  - id: observability
  - id: elasticsearch
description: Host Elastic product documentation artifacts for Agent Builder and AI Assistant using S3-compatible storage, CDN, or local paths when Kibana cannot reach Elastic’s public URL, then set the repository URL and install from the UI.
---

# Host an artifact repo for Elastic product documentation [host-knowledge-base-artifact-repo-for-ai-assistant]

When {{kib}} can't use Elastic’s [public artifact URL](https://kibana-knowledge-base-artifacts.elastic.co/), which is common for deployments in air-gapped or restricted networks, you must deploy the artifact repository manually. To do this, follow the steps below to mirror Elastic’s versioned product documentation ZIP files to infrastructure that {{kib}} can reach. 

## Choose a hosting option [choose-a-hosting-option-for-knowledge-base-artifacts]

Use this list to figure out the best deployment and hosting setup for your environment, then go to the [Deploy the repository](#deploy-the-knowledge-base-artifact-repository) section for detailed steps.

* **S3-compatible bucket**: You store the artifact ZIP files in an S3-compatible bucket over HTTPS and publish an `index.xml` listing file at the bucket root so {{kib}} can discover the ZIPs.
* **CDN**: You serve the ZIP files through a CDN and publish S3-style listing XML yourself, served as the folder’s default document or directory index.
* **Local files on the {{kib}} host** {applies_to}`self: ga 9.1+`: The ZIP files exist only on the {{kib}} host filesystem and you configure a `file://` repository URL.

## Deploy the repository [deploy-the-knowledge-base-artifact-repository]

Choose the tab that matches your deployment and hosting setup:

:::::::{tab-set}

::::::{tab-item} S3-compatible bucket

:::::{stepper}

::::{step} Get the product documentation ZIP files for your {{kib}} version

:::{tip}
Check which stack version you’re running (for example, 9.1). The `{{versionMajor}}.{{versionMinor}}` segment in each file name must match that release. If it doesn’t match your {{kib}} release, or the file names differ from what Elastic publishes for that release, installation will fail.
:::

Elastic publishes product documentation artifact ZIP files for each minor version, one each for {{es}}, {{kib}}, {{observability}}, and {{elastic-sec}}. File names follow this pattern:

```yaml
kb-product-doc-{{productName}}-{{versionMajor}}.{{versionMinor}}.zip
```

For example, when {{kib}} is 9.1, the ZIP files are:

* `kb-product-doc-elasticsearch-9.1.zip`
* `kb-product-doc-kibana-9.1.zip`
* `kb-product-doc-observability-9.1.zip`
* `kb-product-doc-security-9.1.zip`

Download the ZIP files from [kibana-knowledge-base-artifacts.elastic.co](https://kibana-knowledge-base-artifacts.elastic.co/) when you can reach that host, or copy them from another trusted source that already hosts the same ZIP files if you’re fully offline.

To also serve Security labs content, refer to [Include Security labs content](#include-security-labs-content-in-the-artifact-repository).

::::

::::{step} Upload the ZIP files to your bucket

Upload all ZIP files to the bucket root so they share a single HTTPS base path.

::::

::::{step} Create and upload the `index.xml` listing file

{{kib}} requires an `index.xml` file at the bucket root to discover which artifacts are available. Without it, {{kib}} fails silently and cannot load any artifacts.

Upload `index.xml` to the bucket root alongside the ZIP files:

```xml subs=true
<ListBucketResult>
    <Name>kibana-ai-assistant-kb-artifacts</Name>
    <IsTruncated>false</IsTruncated>
    <Contents>
        <Key>kb-product-doc-elasticsearch-{{versionMajor}}.{{versionMinor}}.zip</Key>
    </Contents>
    <Contents>
        <Key>kb-product-doc-kibana-{{versionMajor}}.{{versionMinor}}.zip</Key>
    </Contents>
    <Contents>
        <Key>kb-product-doc-observability-{{versionMajor}}.{{versionMinor}}.zip</Key>
    </Contents>
    <Contents>
        <Key>kb-product-doc-security-{{versionMajor}}.{{versionMinor}}.zip</Key>
    </Contents>
</ListBucketResult>
```

:::{important}
Each `<Key>` must match a real ZIP file name at the bucket root. Upload `index.xml` to the same root path as the ZIP files. **Do not** place the listing or the ZIPs in a subdirectory.
:::

::::

::::{step} Set the repository URL in {{kib}}

In `kibana.yml`, set [`xpack.productDocBase.artifactRepositoryUrl`](kibana://reference/configuration-reference/ai-assistant-settings.md) to the bucket root’s HTTPS URL (the base that serves both `index.xml` and the ZIPs). **Do not** point it at a subdirectory of that root.

```yaml
# Replace with your bucket’s HTTPS base URL (repository root only)
xpack.productDocBase.artifactRepositoryUrl: "<MY_CUSTOM_REPOSITORY_URL>"
```

::::

::::{step} Restart {{kib}}

[Stop and restart](/deploy-manage/maintenance/start-stop-services/start-stop-kibana.md) {{kib}}. The new `artifactRepositoryUrl` value isn’t applied until {{kib}} fully restarts.

::::

::::{step} Install Elastic documentation from the {{kib}} UI

The steps to install Elastic documentation depend on the AI chat experience that you use:

* **{{agent-builder}}** {applies_to}`self: preview =9.3, ga 9.4+`: Refer to [Give {{agent-builder}} access to Elastic documentation](/explore-analyze/ai-features/manage-access-to-ai-assistant.md#give-agent-builder-access-to-elastic-documentation).
* **AI Assistant for Security**: Refer to [Give AI Assistant access to Elastic’s product documentation](/solutions/security/ai/ai-assistant-knowledge-base.md#elastic-docs).
* **AI Assistant for Observability and Search**: Refer to [Add Elastic documentation](/solutions/observability/ai/observability-ai-assistant.md#obs-ai-product-documentation).

::::

:::::

::::::

::::::{tab-item} CDN

:::::{stepper}

::::{step} Get the product documentation ZIP files for your {{kib}} version

:::{tip}
Check which stack version you’re running (for example, 9.1). The `{{versionMajor}}.{{versionMinor}}` segment in each file name must match that release. If it doesn’t match your {{kib}} release, or the file names differ from what Elastic publishes for that release, installation will fail.
:::

Elastic publishes product documentation artifact ZIP files for each minor version, one each for {{es}}, {{kib}}, {{observability}}, and {{elastic-sec}}. File names follow this pattern:

```yaml
kb-product-doc-{{productName}}-{{versionMajor}}.{{versionMinor}}.zip
```

For example, when {{kib}} is 9.1, the ZIP files are:

* `kb-product-doc-elasticsearch-9.1.zip`
* `kb-product-doc-kibana-9.1.zip`
* `kb-product-doc-observability-9.1.zip`
* `kb-product-doc-security-9.1.zip`

Download the ZIP files from [kibana-knowledge-base-artifacts.elastic.co](https://kibana-knowledge-base-artifacts.elastic.co/) when you can reach that host, or copy them from another trusted source that already hosts the same ZIP files if you’re fully offline.

To also serve Security labs content, refer to [Include Security labs content](#include-security-labs-content-in-the-artifact-repository).

::::

::::{step} Upload the ZIP files to the CDN

Put all ZIP files in one folder on the CDN origin (or backing storage) so they share a single HTTPS base path. You add the listing XML in the next step and wire the CDN to serve it as that folder’s index.

::::

::::{step} Create and upload the bucket listing

Copy the template and upload it as the folder's index document:

```xml subs=true
<ListBucketResult>
    <Name>kibana-ai-assistant-kb-artifacts</Name>
    <IsTruncated>false</IsTruncated>
    <Contents>
        <Key>kb-product-doc-elasticsearch-{{versionMajor}}.{{versionMinor}}.zip</Key>
    </Contents>
    <Contents>
        <Key>kb-product-doc-kibana-{{versionMajor}}.{{versionMinor}}.zip</Key>
    </Contents>
    <Contents>
        <Key>kb-product-doc-observability-{{versionMajor}}.{{versionMinor}}.zip</Key>
    </Contents>
    <Contents>
        <Key>kb-product-doc-security-{{versionMajor}}.{{versionMinor}}.zip</Key>
    </Contents>
</ListBucketResult>
```

Place the XML in the same folder as the ZIP files. Configure the CDN so a request to that folder’s base URL returns this XML (often as the index or default document).

:::{important}
On a CDN, each `<Key>` must match a real ZIP file name in that origin folder, and the XML must be what clients get when they request the folder URL (default document or directory index). {{kib}} reads that listing from the same HTTPS base path it uses to download the ZIPs, so don’t split the listing and the ZIP files across different URLs or path roots.
:::

::::

::::{step} Set the repository URL in {{kib}}

Set [`xpack.productDocBase.artifactRepositoryUrl`](kibana://reference/configuration-reference/ai-assistant-settings.md) to that folder’s HTTPS base URL (the URL whose index serves the XML). Don’t append an extra path past that root.

```yaml
# Replace with your CDN folder’s HTTPS base URL (repository root only)
xpack.productDocBase.artifactRepositoryUrl: "<MY_CUSTOM_REPOSITORY_URL>"
```

::::

::::{step} Restart {{kib}}

[Stop and restart](/deploy-manage/maintenance/start-stop-services/start-stop-kibana.md) {{kib}}.

::::

::::{step} Install Elastic documentation from the {{kib}} UI

The steps to install Elastic documentation depend on the AI chat experience that you use:

* **{{agent-builder}}** {applies_to}`self: preview =9.3, ga 9.4+`: Refer to [Give {{agent-builder}} access to Elastic documentation](/explore-analyze/ai-features/manage-access-to-ai-assistant.md#give-agent-builder-access-to-elastic-documentation).
* **AI Assistant for Security**: Refer to [Give AI Assistant access to Elastic’s product documentation](/solutions/security/ai/ai-assistant-knowledge-base.md#elastic-docs).
* **AI Assistant for Observability and Search**: Refer to [Add Elastic documentation](/solutions/observability/ai/observability-ai-assistant.md#obs-ai-product-documentation).

::::

:::::

::::::

::::::{tab-item} Local files on the {{kib}} host

```{applies_to}
self: ga 9.1+
```

:::::{stepper}

::::{step} Get the product documentation ZIP files for your {{kib}} version

:::{tip}
Check which stack version you’re running (for example, 9.1). The `{{versionMajor}}.{{versionMinor}}` segment in each file name must match that release. If it doesn’t match your {{kib}} release, or the file names differ from what Elastic publishes for that release, installation will fail.
:::

Put the version-matched ZIP files in one directory on the {{kib}} host. File names use this pattern:

```yaml
kb-product-doc-{{productName}}-{{versionMajor}}.{{versionMinor}}.zip
```

For example, when {{kib}} is 9.1:

* `kb-product-doc-elasticsearch-9.1.zip`
* `kb-product-doc-kibana-9.1.zip`
* `kb-product-doc-observability-9.1.zip`
* `kb-product-doc-security-9.1.zip`

Download the ZIP files from [kibana-knowledge-base-artifacts.elastic.co](https://kibana-knowledge-base-artifacts.elastic.co/) when you can reach that host, or copy them from another trusted source that already hosts the same ZIP files if you’re fully offline.

To also serve Security labs content, refer to [Include Security labs content](#include-security-labs-content-in-the-artifact-repository).

::::

::::{step} Create the `index.xml` listing file

{{kib}} requires an `index.xml` file in the same directory as the ZIP files to discover which artifacts are available. Without it, {{kib}} fails silently and cannot load any artifacts.

Save the following as `index.xml` in the same directory as the ZIP files:

```xml subs=true
<ListBucketResult>
    <Name>kibana-ai-assistant-kb-artifacts</Name>
    <IsTruncated>false</IsTruncated>
    <Contents>
        <Key>kb-product-doc-elasticsearch-{{versionMajor}}.{{versionMinor}}.zip</Key>
    </Contents>
    <Contents>
        <Key>kb-product-doc-kibana-{{versionMajor}}.{{versionMinor}}.zip</Key>
    </Contents>
    <Contents>
        <Key>kb-product-doc-observability-{{versionMajor}}.{{versionMinor}}.zip</Key>
    </Contents>
    <Contents>
        <Key>kb-product-doc-security-{{versionMajor}}.{{versionMinor}}.zip</Key>
    </Contents>
</ListBucketResult>
```

After adding `index.xml`, the directory should look like this:

```text subs=true
/path/to/artifacts/
├── index.xml
├── kb-product-doc-elasticsearch-{{versionMajor}}.{{versionMinor}}.zip
├── kb-product-doc-kibana-{{versionMajor}}.{{versionMinor}}.zip
├── kb-product-doc-observability-{{versionMajor}}.{{versionMinor}}.zip
└── kb-product-doc-security-{{versionMajor}}.{{versionMinor}}.zip
```

::::

::::{step} Set the repository URL in {{kib}}

Set [`xpack.productDocBase.artifactRepositoryUrl`](kibana://reference/configuration-reference/ai-assistant-settings.md) to the `file://` URL of that directory.

:::{important}
With a `file://` repository, the directory must sit on the {{kib}} host, or on storage mounted there. The directory must contain the ZIP files and the `index.xml` listing from the previous step, and all files must be readable by the user that runs {{kib}}. Use the `file://` URL of the folder that directly contains the ZIPs. **Do not** point at a parent directory. File names must stay exactly as in the previous step, or {{kib}} won’t pick up the ZIP files.
:::

::::

::::{step} Restart {{kib}}

[Stop and restart](/deploy-manage/maintenance/start-stop-services/start-stop-kibana.md) {{kib}}.

::::

::::{step} Install Elastic documentation from the {{kib}} UI

The steps to install Elastic documentation depend on the AI chat experience that you use:

* **{{agent-builder}}** {applies_to}`self: preview =9.3, ga 9.4+`: Refer to [Give {{agent-builder}} access to Elastic documentation](/explore-analyze/ai-features/manage-access-to-ai-assistant.md#give-agent-builder-access-to-elastic-documentation).
* **AI Assistant for Security**: Refer to [Give AI Assistant access to Elastic’s product documentation](/solutions/security/ai/ai-assistant-knowledge-base.md#elastic-docs).
* **AI Assistant for Observability and Search**: Refer to [Add Elastic documentation](/solutions/observability/ai/observability-ai-assistant.md#obs-ai-product-documentation).

::::

:::::

::::::

:::::::

## Include Security labs content [include-security-labs-content-in-the-artifact-repository]

```{applies_to}
self: preview =9.3, ga 9.4+
```

[Security labs content](/explore-analyze/ai-features/manage-access-to-ai-assistant.md#security-labs-content) is published as separate ZIP files whose names start with `security-labs-`. Unlike the product documentation ZIP files, they aren't tied to your {{kib}} version. {{kib}} installs the newest Security labs ZIP file that it can read for your version and {{infer}} endpoint, and ignores the others.

To serve Security labs content from your repository:

1. Find the most recent publish date in the `security-labs-` file names at [kibana-knowledge-base-artifacts.elastic.co](https://kibana-knowledge-base-artifacts.elastic.co/), for example `2026.11.20`.
2. Copy every `security-labs-` ZIP file with that date into the same location as your product documentation ZIP files. Each publish includes several variants for different {{kib}} versions and {{infer}} endpoints, so copying all of them ensures that your {{kib}} version finds one it can read.
3. Add a `<Contents>` entry for each Security labs ZIP file to `index.xml`. For example:

    ```xml
    <Contents>
        <Key>security-labs-2026.11.20.zip</Key>
    </Contents>
    ```

4. Install Security labs content from **GenAI Settings**. To get newer content later, repeat these steps with the newer files.

:::{note}
Security labs articles describe real malware and attack techniques, so some antivirus software flags the Security labs ZIP files. If your antivirus software quarantines them, exclude these folders from scanning, or leave Security labs content out of your repository:

* The folder that holds your artifact repository.
* The `ai-kb-artifacts` folder in the {{kib}} data path, where {{kib}} temporarily downloads ZIP files during installation.
:::
