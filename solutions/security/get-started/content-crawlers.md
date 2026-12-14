---
navigation_title: Content crawlers
description: Use content crawlers to ingest data from any supported sources into Elasticsearch for your Elastic Security use cases.
applies_to:
  stack: ga
  serverless: ga
products:
  - id: security
  - id: elasticsearch
  - id: kibana
  - id: cloud-serverless
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
---

# Ingest data in {{elastic-sec}} with content crawlers

:::{include} /solutions/_snippets/content-crawlers-rename-note.md
:::

Content crawlers allow you to extract, transform, index, and sync data from third-party applications including GitHub, Jira, Teams, Google Drive, Slack, email, and more ([view all content crawlers](elasticsearch://reference/search-connectors/index.md)).

## Available setup modes for content crawlers [managed-vs-self-managed-connectors]

Content crawlers are available in two setup modes: you can run them yourself or let Elastic run them within your {{ech}} deployment or {{serverless-short}} project on {{ecloud}}.

### Elastic managed content crawlers [elastic-managed-connectors]
```yaml {applies_to}
deployment:
    ech: preview
serverless:
    security: preview
```

Elastic managed content crawlers are deployed within your managed Elastic environment. These content crawlers:
- Require no infrastructure management
- Offer simplified setup and maintenance
- Do not support customization
- Only send data to the serverless/hosted deployment they're deployed within

On {{ech}}, Elastic managed content crawlers require an {{stack}} deployment version 9.1 or later.

### Self-managed content crawlers [self-managed-connectors]
Self-managed content crawlers run on your own infrastructure, independent of where your {{es}} instance is running. These content crawlers:
- Require you to deploy the content crawler (a Python service) on your infrastructure
- Can send data to any {{es}} instance (managed or self-managed)
- Can be customized

## Setup 

To learn about setup for self-managed content crawlers, refer to [Self-managed content crawlers](elasticsearch://reference/search-connectors/self-managed-connectors.md). To set up an Elastic managed content crawler:

1. Use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md) to find **Content Crawlers** (or **Content Connectors** in earlier versions).
1. Click **New Content Crawler** (or **New Connector** in earlier versions).
1. Select your desired data source.
1. Under **Setup**, select your deployment method. 
1. Under **Configure index & API key**, click **Generate configuration**. After a few seconds, this will create a new content crawler and a new index for its data, and display their names and IDs. You can click their names to view details about each. 
1. Click **Next** to continue to the **Configuration** page. This is where you can select details related to your specific data source. For more information about configuring your selected data source, select the content crawler reference link for your data source, for example **GitHub content crawler reference**.
1. When configuration is complete, click **Next**. The **Finish up** page appears. Here you can set up recurring content crawler syncs, run a manual sync, or use queries and dev tools to interact with your data. Each sync updates the data in the content crawler's {{es}} index. You can also manage the content crawler.


## Manage a content crawler [manage-a-connector]

To manage an existing content crawler:

1. Use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md) to find **Content Crawlers** (or **Content Connectors** in earlier versions).
1. Click the content crawler you want to manage to open its settings page, which has six tabs:
  - **Overview**: View general information such as the content crawler's name, ID, status, pipeline, and content sync history. Manage the content crawler's pipeline and attached index.
  - **Documents**: View data from the content crawler.
  - **Mappings**: Update index mappings for the content crawler's data.
  - **Sync rules**: Manage basic and advanced [sync rules](elasticsearch://reference/search-connectors/es-sync-rules.md) to control which documents are synced from your third-party data source.
  - **Scheduling**: Define when data from this content crawler gets synced, and set up document level security. A `Full content sync` deletes existing data in your index before fetching from your data source again. An `Incremental content sync` fetches updated data only, without deleting existing data. 
  - **Configuration**: Edit the content crawler's data source-specific configuration.
