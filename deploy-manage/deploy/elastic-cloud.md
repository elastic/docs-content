---
mapped_pages:
  - https://www.elastic.co/guide/en/serverless/current/intro.html
applies_to:
  serverless: ga
  deployment:
    ess: ga
products:
  - id: cloud-serverless
---

# {{ecloud}} [intro]

{{ecloud}} is Elastic's managed cloud service at [cloud.elastic.co](https://cloud.elastic.co/registration).

From {{ecloud}}, you can create [{{ech}} deployments](elastic-cloud/cloud-hosted.md) and [{{serverless-full}} projects](elastic-cloud/serverless.md) for your Observability, Security, and Search use cases. Elastic hosts and manages them for you on the cloud provider and region of your choice. You can also connect clusters that you run yourself to services that Elastic runs on {{ecloud}}, such as AutoOps, through [Cloud Connect](/deploy-manage/cloud-connect.md).

{{ecloud}} groups resources by [organization](/deploy-manage/cloud-organization.md). Your deployments, projects, and connected services belong to your organization. From the {{ecloud}} console, you can control users, authentication, and billing centrally for the entire organization. Organization-level settings, such as roles, can affect what happens inside each deployment or project.

You can check the operational status of {{ecloud}} at any time from [status.elastic.co](https://status.elastic.co/). If you are on a FedRAMP High deployment, use the [FedRAMP High status page](https://ela.st/fedramphighstatus) instead. You must log in to view this page.

## Sign up

You can get started by creating an {{ecloud}} organization on [cloud.elastic.co](https://cloud.elastic.co/registration).

For more details on the available sign up options and trial information, go to [](elastic-cloud/create-an-organization.md).

## Benefits of {{ecloud}}

Some of the unique benefits of {{ecloud}} include:

**For your deployments and projects:**

- Regular updates and improvements automatically deployed or made available.
- Built-in security, including encryption at rest.
- Built-in tools for monitoring and scaling your {{ecloud}} resources.

**For your organization:**

- Central management of billing and licensing.
- Central management of users, roles, and authentication, including integration with SSO providers.

For more information, refer to [](/deploy-manage/cloud-organization.md).

## Compare {{ech}} and {{serverless-short}} [general-what-is-serverless-elastic-differences-between-serverless-projects-and-hosted-deployments-on-ecloud]

You can have multiple {{ech}} deployments and {{serverless-full}} projects in the same {{ecloud}} organization. The two deployment types differ in the following ways:

| Option | Serverless | Hosted |
| --- | --- | --- |
| **Cluster management** | Fully managed by Elastic. | You provision and manage your hosted clusters. Shared responsibility with Elastic. |
| **Scaling** | Autoscales out of the box. | Manual scaling or autoscaling available for you to enable. |
| **Upgrades** | Automatically performed by Elastic. | You choose when to upgrade. |
| **Pricing** | Individual per project type and based on your usage. | Based on deployment size and subscription level. |
| **Performance** | Autoscales based on your usage. | Manual scaling. |
| **Solutions** | Single solution per project. | Full {{stack}} per deployment. |
| **User management** | {{ecloud}}-managed users. | {{ecloud}}-managed users and native {{kib}} users. |
| **API support** | Subset of [APIs](https://www.elastic.co/docs/api). | All Elastic APIs. |
| **Backups** | Projects automatically backed up by Elastic. | Your responsibility with Snapshot & Restore. |
| **Data retention** | Editable on data streams. | Index Lifecycle Management. |

For more information about the differences between {{ech}} and {{serverless-short}}, refer to [](elastic-cloud/differences-from-other-elasticsearch-offerings.md).

## APIs

{{ecloud}} offers APIs to manage your organization and its resources. Check the [{{ecloud}}](https://www.elastic.co/docs/api/cloud) and [{{ecloud}} serverless](https://www.elastic.co/docs/api/cloud-serverless) APIs.

More tools are available for you to make the most of your {{ecloud}} organization and {{es}}. Refer to [](/deploy-manage/deploy/elastic-cloud/tools-apis.md).

## Browser access requirements [browser-access]

If your organization restricts outbound browser traffic with a firewall, proxy, or secure web gateway, ensure users can access the following domains.

### Standard {{ecloud}} domains

These domains are used for the {{ecloud}} console, authentication, and deployment or project endpoints:

* `cloud.elastic.co`
* `*.cloud.es.io`
* `*.elastic.cloud`

### Additional required domains

These domains are required to load certain assets used by the {{ecloud}} console and {{kib}}:

* `console.estccdn.com`: Serves static assets required by the {{ecloud}} console after sign-in. If unreachable, some pages in `cloud.elastic.co` might appear blank.

* `kibana.estccdn.com`: Serves assets required to load {{kib}} in {{serverless-short}} projects. If unreachable, {{kib}} might appear as a blank page.