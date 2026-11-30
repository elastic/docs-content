---
mapped_pages:
  - https://www.elastic.co/guide/en/cloud/current/ec-api-deployment-crud.html
applies_to:
  orchestration:
    ech: ga
products:
  - id: cloud-hosted
---

# Manage deployments using the {{ecloud}} API [ec-api-deployment-crud]

This page shows examples of managing deployments through the [deployments API]({{cloud-apis}}group/endpoint-deployments), including listing deployments, getting deployment details, and creating or updating deployments.

For update workflows, the deployments API also provides dedicated operations for certain use cases, such as upgrades or {{es}} tier sizing changes.

If you haven’t created an API key yet, then refer to [](../../api-keys/elastic-cloud-api-keys.md).

:::{tip}
:applies_to: ech: preview
For a command-line workflow, use the [Elastic CLI](cli://index.md) to run supported deployment operations. For an example of how to connect the CLI to {{ecloud}} and manage deployments, follow [Connect to {{ecloud}} with the Elastic CLI](cli://cli/manage-elastic-cloud.md).
:::

## Common operations with dedicated endpoints [ec_common_operations_with_dedicated_endpoints]

For common update tasks, use the dedicated deployment operation that matches the change you need.

Dedicated operations let you update only the intended setting without submitting the full deployment resource specification. This simplifies common update workflows and helps reduce the risk of unintended changes to unrelated deployment settings.

| Task | Endpoints |
| --- | --- |
| Upgrade a deployment to a newer {{stack}} version | [Upgrade deployment]({{cloud-apis}}operation/operation-upgrade-deployment) |
| Manage [user settings](edit-stack-settings.md) of the deployment| [Get deployment resource user settings]({{cloud-apis}}operation/operation-get-deployment-resource-user-settings)<br><br>[Update deployment resource user settings]({{cloud-apis}}operation/operation-update-deployment-resource-user-settings) |
| Scale {{es}} tiers by updating memory size and zone count | [Get deployment {{es}} tiers]({{cloud-apis}}operation/operation-get-deployment-es-resource-tiers)<br><br>[Update deployment {{es}} tiers]({{cloud-apis}}operation/operation-update-deployment-es-resource-tier) |
| Attach another deployment’s built-in snapshot repository (`found-snapshots`) for cross-deployment snapshot access and restore workflows | [Attach snapshots from a source deployment]({{cloud-apis}}operation/operation-create-deployment-es-resource-snapshot-repository)<br><br>[List attached snapshot repositories]({{cloud-apis}}operation/operation-get-deployment-es-resource-snapshot-repository)<br><br>[Detach an attached snapshot repository]({{cloud-apis}}operation/operation-delete-deployment-es-resource-snapshot-repository) |
| Manage deployment tags | [Get the tags for a deployment]({{cloud-apis}}operation/operation-get-deployment-tags)<br><br>[Set the tags for a deployment]({{cloud-apis}}operation/operation-set-deployment-tags) |
| Add a customer-managed encryption key to an existing deployment | [Encrypt an existing deployment with your key](../../security/encrypt-deployment-with-customer-managed-encryption-key.md#ec_encrypt_an_existing_deployment_with_a_customer_managed_key) |

Use the generic [Update deployment endpoint]({{cloud-apis}}operation/operation-update-deployment) when you need to apply broader plan changes that affect multiple resources in one request.


## Listing your deployments [ec_listing_your_deployments]

List the details about all of your {{ech}} deployments.

```sh
curl \
-H "Authorization: ApiKey $EC_API_KEY" \
https://api.elastic-cloud.com/api/v1/deployments
```


## Getting details about a particular deployment [ec_getting_details_about_a_particular_deployment]

List the details about a particular deployment identified by `id`.

```sh
curl \
-H "Authorization: ApiKey $EC_API_KEY" \
"https://api.elastic-cloud.com/api/v1/deployments/$DEPLOYMENT_ID"
```


## Using the API to create your first deployment [ec_using_the_api_to_create_your_first_deployment]

When you create a new deployment through the API, you have two options:

1. **Use default values.** The simplest option is to create the deployment using a set of default values that are gathered automatically from a deployment template specified in the API request.
2. **Configure the deployment settings manually.** With this option, the API request to create a new deployment is very descriptive, with many settings to tweak. If you use this option we recommend that you configure your desired deployment in the {{ecloud}} UI and copy the JSON payload.


### Create a deployment using default values [ec-api-examples-deployment-simple]

This example requires minimal information in the API payload, and creates a deployment with default settings and a default name. You just need to specify one of the [available deployment templates](cloud://reference/cloud-hosted/ec-regions-templates-instances.md) in your API request header and the deployment is created using default settings from that template.

```sh subs=true
curl -XPOST \
-H 'Content-Type: application/json' \
-H "Authorization: ApiKey $EC_API_KEY" \
"https://api.elastic-cloud.com/api/v1/deployments?template_id=gcp-general-purpose" \
-d '
{
  "version": "{{version.stack}}", <1>
  "region": "gcp-europe-west1" <2>
}
'
```

1. Optional: You can specify a version for the deployment. If this field is omitted a default version is used.
2. Required: One of the [available regions](cloud://reference/cloud-hosted/ec-regions-templates-instances.md) must be provided in the request.


A `resource` field can be included in this request (check the following, manual example for the field details). When a `resource` is present, the content of the request is used instead of any default values provided by the deployment template.


### Create a deployment [ec_create_a_deployment]

This example creates a new deployment named "my-first-api-deployment" with the following characteristics:

* Version {{version.stack}} of the {{stack}}
* {{es}} cluster in two zones with 4 GB of memory for each node
* 2 GB single zone {{kib}} instance and 1 GB Integrations Server instance

```sh subs=true
curl -XPOST \
-H 'Content-Type: application/json' \
-H "Authorization: ApiKey $EC_API_KEY" \
"https://api.elastic-cloud.com/api/v1/deployments" \
-d '
{
  "resources": {
    "elasticsearch": [
      {
        "region": "gcp-us-central1", <1>
        "ref_id": "main-elasticsearch",
        "plan": {
          "cluster_topology": [
            {
              "zone_count": 2, <2>
              "elasticsearch": {
                "node_attributes": {
                  "data": "hot"
                }
              },
              "instance_configuration_id": "gcp.es.datahot.n2.68x16x45", <3>
              "node_roles": [
                "master",
                "ingest",
                "transform",
                "data_hot",
                "remote_cluster_client",
                "data_content"
              ],
              "id": "hot_content",
              "size": {
                "value": 4096, <4>
                "resource": "memory"
              }
            },
            {
              "zone_count": 2,
              "elasticsearch": {
                "node_attributes": {
                  "data": "warm"
                }
              },
              "instance_configuration_id": "gcp.es.datawarm.n2.68x10x190",
              "node_roles": [
                "data_warm",
                "remote_cluster_client"
              ],
              "id": "warm",
              "size": {
                "resource": "memory",
                "value": 0
              }
            },
            {
              "zone_count": 1,
              "elasticsearch": {
                "node_attributes": {
                  "data": "cold"
                }
              },
              "instance_configuration_id": "gcp.es.datacold.n2.68x10x190",
              "node_roles": [
                "data_cold",
                "remote_cluster_client"
              ],
              "id": "cold",
              "size": {
                "resource": "memory",
                "value": 0
              }
            },
            {
              "zone_count": 1,
              "elasticsearch": {
                "node_attributes": {
                  "data": "frozen"
                }
              },
              "instance_configuration_id": "gcp.es.datafrozen.n2.68x10x90",
              "node_roles": [
                "data_frozen"
              ],
              "id": "frozen",
              "size": {
                "resource": "memory",
                "value": 0
              }
            },
            {
              "zone_count": 3,
              "instance_configuration_id": "gcp.es.master.n2.68x32x45",
              "node_roles": [
                "master",
                "remote_cluster_client"
              ],
              "id": "master",
              "size": {
                "resource": "memory",
                "value": 0
              }
            },
            {
              "zone_count": 2,
              "instance_configuration_id": "gcp.es.coordinating.n2.68x16x45",
              "node_roles": [
                "ingest",
                "remote_cluster_client"
              ],
              "id": "coordinating",
              "size": {
                "resource": "memory",
                "value": 0
              }
            },
            {
              "zone_count": 1,
              "instance_configuration_id": "gcp.es.ml.n2.68x32x45",
              "node_roles": [
                "ml",
                "remote_cluster_client"
              ],
              "id": "ml",
              "size": {
                "resource": "memory",
                "value": 0
              }
            }
          ],
          "elasticsearch": {
            "version": "{{version.stack}}",
            "enabled_built_in_plugins": []
          },
          "deployment_template": {
            "id": "gcp-us-central1" <5>
          }
        }
      }
    ],
    "kibana": [
      {
        "elasticsearch_cluster_ref_id": "main-elasticsearch",
        "region": "gcp-us-central1",
        "plan": {
          "cluster_topology": [
            {
              "instance_configuration_id": "gcp.kibana.n2.68x32x45",
              "zone_count": 1, <6>
              "size": {
                "resource": "memory",
                "value": 2048 <7>
              }
            }
          ],
          "kibana": {
            "version": "{{version.stack}}"
          }
        },
        "ref_id": "main-kibana"
      }
    ],
    "integrations_server": [
      {
        "elasticsearch_cluster_ref_id": "main-elasticsearch",
        "region": "gcp-us-central1",
        "plan": {
          "cluster_topology": [
            {
              "instance_configuration_id": "gcp.integrationsserver.n2.68x32x45",
              "zone_count": 1, <8>
              "size": {
                "resource": "memory",
                "value": 1024 <9>
              }
            }
          ],
          "integrations_server": {
            "version": "{{version.stack}}"
          }
        },
        "ref_id": "main-integrations_server"
      }
    ]
  },
  "name": "my-first-api-deployment"
}
'
```

1. [Available Regions](cloud://reference/cloud-hosted/ec-regions-templates-instances.md)
2. Availability zones for the {{es}} cluster
3. [Available instance configurations](cloud://reference/cloud-hosted/ec-regions-templates-instances.md)
4. Memory allocated for each {{es}} node
5. [Available templates](cloud://reference/cloud-hosted/ec-regions-templates-instances.md)
6. Availability zones for Kibana
7. Memory allocated for Kibana
8. Availability zones for Integrations Server
9. Memory allocated for Integrations Server


::::{tip}
You can get the payload easily from the [{{ecloud}} Console](https://cloud.elastic.co?page=docs&placement=docs-body) **Create Deployment** page, customize the regions, zones, memory allocated for each components, and then select **Equivalent API request**.
::::



## Using the API to create deployment with non EOL versions [ec_using_the_api_to_create_deployment_with_non_eol_versions]

You are able to create deployments with *non* [End-of-life (EOL) versions](available-stack-versions.md#ec-version-policy-eol) via API, which are not selectable in the [{{ecloud}} Console](https://cloud.elastic.co?page=docs&placement=docs-body) UI. You can simply replace the version number in the above example.


## Update a deployment [ec_update_a_deployment]

Use the [Update deployment endpoint]({{cloud-apis}}operation/operation-update-deployment) when you need to apply broader plan changes that affect multiple resources or settings in one request. For some specific update tasks, use the dedicated deployment operations listed in [Common operations with dedicated endpoints](#ec_common_operations_with_dedicated_endpoints).

This example modifies the {{es}} resource by increasing the amount of memory to 8 GB.

```sh subs=true
curl -XPUT \
-H 'Content-Type: application/json' \
-H "Authorization: ApiKey $EC_API_KEY" \
"https://api.elastic-cloud.com/api/v1/deployments/$DEPLOYMENT_ID" \
-d '
{
  "name": "my-first-api-deployment-with-new-name", <1>
  "prune_orphans": false,
  "resources": {
    "elasticsearch": [
      {
        "region": "gcp-us-central1",
        "ref_id": "main-elasticsearch",
        "plan": {
          "cluster_topology": [
            {
              "zone_count": 2,
              "elasticsearch": {
                "node_attributes": {
                  "data": "hot"
                }
              },
              "instance_configuration_id": "gcp.es.datahot.n2.68x16x45",
              "node_roles": [
                "data_hot",
                "data_content",
                "master",
                "ingest",
                "remote_cluster_client",
                "transform"
              ],
              "id": "hot_content",
              "size": {
                "value": 8192, <2>
                "resource": "memory"
              }
            }
          ],
          "elasticsearch": {
            "version": "{{version.stack}}"
          },
          "deployment_template": {
            "id": "gcp-us-central1"
          }
        }
      }
    ]
  }
}
'
```

1. Give the deployment a new name
2. Increase the amount of memory allocated for each {{es}} node to 8 GB

A 200 status code means that the configuration change was accepted.

::::{tip}
You can get the payload easily from the [{{ecloud}} Console](https://cloud.elastic.co?page=docs&placement=docs-body) deployment **Edit** page, customize the zone count, memory allocated for each components, and then select **Equivalent API request**.
::::
