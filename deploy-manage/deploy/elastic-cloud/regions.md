---
mapped_pages:
  - https://www.elastic.co/guide/en/serverless/current/regions.html
applies_to:
  orchestration:
    serverless:
products:
  - id: cloud-serverless
navigation_title: Regions
---

# {{serverless-short}} regions [regions]

:::::{note}
If you're looking for regions for {{ech}} deployments, refer to [{{ech}} regions](cloud://reference/cloud-hosted/regions.md).
:::::

A region is the geographic area where the data center of the cloud provider that hosts your project is located. Review the available {{serverless-full}} regions to decide which region to use. If you aren’t sure which region to pick, choose one that is geographically close to you to reduce latency.

{{serverless-full}} handles all hosting details for you. You are unable to change the region after you create a project.

::::{note} 
Currently, a limited number of Amazon Web Services (AWS), Microsoft Azure, and Google Cloud Platform (GCP) regions are available. More regions for AWS, Azure, and GCP, will be added in the future.
::::

## Amazon Web Services (AWS) regions [regions-amazon-web-services-aws-regions]

The following AWS regions are currently available for {{serverless-short}} projects:

| Region | Name |
| :--- | :--- |
| ap-northeast-1 | Asia Pacific (Tokyo) |
| ap-southeast-1 | Asia Pacific (Singapore) |
| ap-southeast-2 | Asia Pacific (Sydney) |
| ca-central-1 | Canada (Central) |
| eu-central-1 | Europe (Frankfurt) |
| eu-west-1 | Europe (Ireland) |
| eu-west-2 | Europe (London) |
| us-east-1 | US East (N. Virginia) |
| us-east-2 | US East (Ohio) |
| us-west-2 | US West (Oregon) |


## Microsoft Azure regions [regions-azure-regions]

The following Azure regions are currently available for {{serverless-short}} projects:

| Region | Name |
| :--- | :--- |
| australiaeast | Australia East (New South Wales) |
| brazilsouth | Brazil South (Sao Paulo State) |
| canadacentral | Canada Central (Toronto) |
| centralus | Central US (Iowa) |
| eastus | East US (Virginia) |
| eastus2 | East US 2 (Virginia) |
| germanywestcentral | Germany West Central (Frankfurt) |
| northeurope | North Europe (Ireland) |
| southeastasia | Southeast Asia (Singapore) |
| spaincentral | Spain Central (Madrid) |
| swedencentral | Sweden Central (Gävle) |
| uaenorth | UAE (Dubai) |
| westus2 | West US 2 (Washington) |

## Google Cloud Platform (GCP) regions [regions-gcp-regions]

The following GCP regions are currently available for {{serverless-short}} projects:

| Region | Name |
| :--- | :--- |
| asia-northeast1 | Japan (Tokyo) |
| asia-south1 | India (Mumbai) |
| asia-southeast1 | Singapore (Jurong West) |
| europe-southwest1 | Spain (Madrid) |
| europe-west1 | Belgium (St. Ghislain) |
| europe-west2 | England (London) |
| europe-west3 | Germany (Frankfurt) |
| europe-west4 | Netherlands (Eemshaven) |
| us-central1 | United States (Iowa) |
| us-east1 | United States (South Carolina) |
| us-east4 | United States (Virginia) |
| us-west1 | United States (Oregon) |

## Marketplaces

When procuring {{ecloud}} through [AWS Marketplace](https://aws.amazon.com/marketplace/pp/prodview-voru33wi6xs7k), [Microsoft Marketplace](https://azuremarketplace.microsoft.com/en-us/marketplace/apps/elastic.ec-azure-pp?tab=overview), or [GCP Marketplace](https://console.cloud.google.com/marketplace/product/elastic-prod/elastic-cloud), only the regions corresponding to the same cloud service provider can be used. This ensures that you can enjoy the benefits of the marketplace, such as {{ecloud}} contributing towards your spend commitment with cloud providers.

You can implement a multi-cloud strategy by creating a separate {{ecloud}} organization, either from another marketplace, or directly at [cloud.elastic.co](https://cloud.elastic.co).
For example, if you have created a project in `eu-central-1` after signing up on AWS Marketplace, you can provision another project in GCP `europe-west1` by signing up for a second {{ecloud}} organization on GCP Marketplace, using another email address.
