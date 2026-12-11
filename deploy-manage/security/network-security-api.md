---
mapped_pages:
  - https://www.elastic.co/guide/en/cloud/current/ec-traffic-filtering-through-the-api.html
  - https://www.elastic.co/guide/en/cloud-enterprise/current/ece-traffic-filtering-through-the-api.html
applies_to:
  deployment:
    ess:
    ece:
  serverless:
products:
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-serverless
navigation_title: Through the API
sub:
  policy-type: "network security"
---

# Manage network security through the API

This example demonstrates how to use the {{ecloud}} RESTful API, {{ece}} RESTful API, or {{serverless-full}} RESTful API to manage different types of network security policies and rules. 

:::{agent-skill}
:url: https://github.com/elastic/agent-skills@cloud-provisioning
:::

We cover the following examples:

* [Create an IP filter policy or IP filtering rule set](#create-ip-filter-policy)

  * [Ingress](#ip-filter-policy-ingress)
  * [Egress](#ip-filter-policy-egress) {applies_to}`ess: beta`
  
* [Create a private connection policy](#private-connection)  {applies_to}`ess: ga` {applies_to}`serverless: ga`
  * [AWS PrivateLink](#private-connection-policy-aws)
  * [Azure Private Link](#private-connection-policy-azure)
  * [GCP Private Service Connect](#private-connection-policy-gcp)

* [Create a remote cluster filter](#create-remote-cluster-filter)
* [Update a policy or rule set](#update-policy-rs)
* [Associate a policy or rule set with a project or deployment](#associate-policy-rs-with-deployment)
* [Find the resources associated with a policy or rule set](#find-associated-resources)
* [Remove a policy or rule set from a project or deployment](#delete-policy-rs-association-with-deployment)
* [Delete a policy or rule set](#delete-policy-rs)

Refer to [](network-security.md) to learn more about network security across all deployment types.

:::{tip}
Policies in {{ecloud}} are the equivalent of rule sets in {{ece}} and the {{ecloud}} API.
:::

## Requirements
```{applies_to}
serverless:
```

The following requirements apply to the project where you want to apply a network security policy:

:::{include} _snippets/network-sec-tier-reqs.md
:::

There are no specific requirements for other {{serverless-short}} project types, {{ech}} deployments, or {{ece}} deployments.

## API reference

Learn more about these endpoints in the reference for your deployment type:

* [{{ecloud}} API]({{cloud-apis}}group/endpoint-deploymentstrafficfilter)
* [{{ece}} API]({{ece-apis}}group/endpoint-deploymentstrafficfilter)
* [{{serverless-full}} API]({{cloud-serverless-apis}}operation/operation-createtrafficfilter)


## Terminology in the {{ecloud}} console and APIs
```{applies_to}
deployment:
  ess:
serverless:
```

In {{ecloud}}, terminology related to network security has changed to more accurately reflect functionality. Terminology in the related APIs has not yet been updated.

| {{ecloud}} concept | API terminology | 
| --- | --- | 
| Network security | Traffic filters | 
| Network security policy | Traffic filter |
| IP filter policy | IP filtering rule set | 
| IP filter source | IP filter rule | 
| Private connection policy | Private link traffic filter |
| VPC filter | Private link filter rule |

## Create an IP filter policy or IP filtering rule set [create-ip-filter-policy]

IP filter policies in {{ecloud}} are the equivalent of IP filtering rule sets in {{ece}}.

Both policies and rule sets consist of multiple unique entries, each representing a source IP address or CIDR range. In {{ecloud}}, these entries are referred to as sources. In {{ece}} and the {{ecloud}} API, these entries are referred to as rules.

### Ingress [ip-filter-policy-ingress]

Send a request like the following to create an IP filter ingress policy or rule set:

::::{applies-switch}

:::{applies-item} serverless:

```json
curl \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://api.elastic-cloud.com/api/v1/serverless/traffic-filters \
-d '
{
  "name": "My ingress IP filter policy",
  "region": "aws-ap-southeast-1", <1>
  "description": "",
  "type": "ip", <2>
  "rules": [
    {
      "description": "Allow inbound traffic from IP address 192.168.131.0",
      "source": "192.168.131.0"
    },
    {
      "description": "Allow inbound traffic within CIDR block 192.168.132.6/22",
      "source": "192.168.132.6/22"
    }
  ],
  "include_by_default": false
}
'
```

1. The region is always the same region as the project you want to associate with an IP filter policy. Use the region `id` that the [Serverless List regions API]({{cloud-serverless-apis}}operation/operation-listregions) returns, for example `aws-eu-west-1`.

2. The type of policy. For IP filter policies, set `type` to `ip`.
:::

:::{applies-item} ess:

```json
curl \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://api.elastic-cloud.com/api/v1/deployments/traffic-filter/rulesets \
-d '
{
  "name": "My ingress IP filter policy",
  "region": "azure-japaneast", <1>
  "description": "",
  "type": "ip", <2>
  "rules": [
    {
      "description": "Allow inbound traffic from IP address 192.168.131.0",
      "source": "192.168.131.0"
    },
    {
      "description": "Allow inbound traffic within CIDR block 192.168.132.6/22",
      "source": "192.168.132.6/22"
    }
  ],
  "include_by_default": false
}
'
```

1. The region is always the same region as the deployment you want to associate with an IP filter policy. For details, check the [list of available regions](cloud://reference/cloud-hosted/ec-regions-templates-instances.md).
2. The type of policy. For IP filter policies, set `type` to `ip`.
:::

:::{applies-item} ece:

```json
curl \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://$COORDINATOR_HOST:12443/api/v1/deployments/traffic-filter/rulesets \
-d '
{
  "name": "My IP filtering Ingress Rule Set",
  "region": "ece-region",
  "description": "",
  "type": "ip",
  "rules": [
    {
      "description": "Allow inbound traffic from IP address 192.168.131.0",
      "source": "192.168.131.0"
    },
    {
      "description": "Allow inbound traffic within CIDR block 192.168.132.6/22",
      "source": "192.168.132.6/22"
    }
  ],
  "include_by_default": false
}
'
```
:::
::::

If the request is successful, a response containing an ID for the policy or rule set is returned. This ID is required to update or delete the policy or rule set itself, or it can be used to associate the policy or rule set to a deployment or project. It is referred to as `$POLICY_ID` or `$RULESET_ID` in the following examples.

```json
{
  "id" : "5470a0010ebf437bb9294ea9fcba0ba0"
}
```


### Egress [ip-filter-policy-egress]
```{applies_to}
deployment:
  ess: beta
```

Send a request like the following to create an IP filter ingress policy:

```json
curl \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://api.elastic-cloud.com/api/v1/deployments/traffic-filter/rulesets \
-d '
{
  "name": "My IP filtering Egress Rule Set",
  "region": "azure-japaneast",
  "description": "",
  "type": "egress_firewall",
  "rules": [
    {
       "description": "Allow outbound traffic to IP address 192.168.131.0",
       "egress_rule":
       {
           "target": "192.168.131.0",
           "protocol": "all" <1>
       }
    },
    {
       "description": "Allow outbound traffic to CIDR block 192.168.132.6/22",
       "egress_rule":
       {
           "target": "192.168.132.6/22",
           "protocol": "all"
       }
    },
  ],
  "include_by_default": false
}
'
```

1. This can be `udp`, `tcp`, or `all`.


## Create a private connection policy [private-connection]
```{applies_to}
deployment:
  ess:
serverless:
```

Learn how to create a private connection policy using the {{ecloud}} API. In the API, a VPC filter in a private connection policy is referred to as a rule.

:::{tip}
Private connection policies are optional for AWS PrivateLink and GCP Private Service Connect. After the VPC endpoint and DNS record are created, private connectivity is established. For these services, a private connection policy is only required to filter traffic to your deployment or project using VPC filters, or to record that you've established private connectivity.

A private connection policy is always required to establish a private connection with Azure Private Link.
:::


### Retrieve PrivateLink region metadata [retrieve-privatelink-region-metadata]
```{applies_to}
serverless:
```

To create a private connection, cloud service providers require connectivity metadata, including a service name. For {{serverless-full}}, you can retrieve this metadata from an endpoint, optionally filtered by region or cloud service provider (`csp`).

Filter by cloud service provider, for example `?csp=azure`, or by region using the prefixed region ID, for example `?region=azure-eastus2`, `?region=aws-eu-west-1`, or `?region=gcp-us-central1`.

::::::{tab-set}

:::::{tab-item} AWS
**Request:**

```json
curl \
  --request GET 'https://api.elastic-cloud.com/api/v1/serverless/traffic-filters/metadata?region=aws-eu-west-1' \
  --header "Authorization: ApiKey $API_KEY"
```

**Response:**
```json
{
  "regions": [
    {
      "availability_zones": [
        {
          "name": "eu-west-1a",
          "id": "euw1-az2"
        },
        {
          "name": "eu-west-1b",
          "id": "euw1-az1"
        },
        {
          "name": "eu-west-1c",
          "id": "euw1-az3"
        }
      ],
      "private_hosted_zone_domain_name": "private.eu-west-1.aws.elastic.cloud",
      "vpc_service_name": "com.amazonaws.vpce.eu-west-1.vpce-svc-0197c33d7deffd2fa",
      "region": "aws-eu-west-1"
    }
  ]
}
```
:::::

:::::{tab-item} Azure
**Request:**

```json
curl \
  --request GET 'https://api.elastic-cloud.com/api/v1/serverless/traffic-filters/metadata?csp=azure' \
  --header "Authorization: ApiKey $API_KEY"
```

**Response:**

```json
{
  "regions": [
    {
      "availability_zones": [],
      "csp": "azure",
      "private_hosted_zone_domain_name": "private.eastus2.azure.elastic.cloud",
      "private_service_name": "eastus2-prod-privatelink-serverless.46552e7f-8404-48e2-8c79-66801ef74a76.eastus2.azure.privatelinkservice",
      "region": "azure-eastus2",
      "vpc_service_name": ""
    }
  ]
}
```
:::::

:::::{tab-item} Google Cloud
**Request:**

```json
curl \
  --request GET 'https://api.elastic-cloud.com/api/v1/serverless/traffic-filters/metadata?region=gcp-us-central1' \
  --header "Authorization: ApiKey $API_KEY"
```

**Response:**

```json
{
  "regions": [
    {
      "availability_zones": [],
      "csp": "gcp",
      "private_hosted_zone_domain_name": "private.us-central1.gcp.elastic.cloud",
      "private_service_name": "projects/esp-prod-usc1-ecp-privatelink/regions/us-central1/serviceAttachments/us-central1-production-privatelink-serverless",
      "region": "gcp-us-central1"
    }
  ]
}
```

In the response, `private_service_name` is the Service Attachment URI to use as the target service when you create your Private Service Connect endpoint.
:::::

::::::

### AWS PrivateLink [private-connection-policy-aws]

Send a request like the following to create an AWS PrivateLink private connection policy:

::::{applies-switch}

:::{applies-item} serverless:
```json
curl \
  --request POST 'https://api.elastic-cloud.com/api/v1/serverless/traffic-filters' \
  --header "Authorization: ApiKey $API_KEY" \
  --header "Content-Type: application/json" \
  -d '
{
  "name": "AWS Private Link private connection policy (serverless)",
  "region": "aws-us-east-1",
  "description": "",
  "type": "vpce",
  "rules": [
    {
      "source": "vpce-00000000000" <1>
    }
  ],
  "include_by_default": false
}
'
```

1. To learn how to find the value for `source` for type `vpce`, refer to [Find your VPC endpoint ID](private-connectivity-aws.md#ec-find-your-endpoint). This setting is supported only in AWS regions.
:::

:::{applies-item} ess:

```json
curl -XPOST \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://api.elastic-cloud.com/api/v1/deployments/traffic-filter/rulesets \
-d '
{
  "name": "AWS Private Link private connection policy",
  "region": "ap-northeast-1",
  "description": "",
  "type": "vpce",
  "rules": [
    {
      "source": "vpce-00000000000" <1>
    }
  ],
  "include_by_default": false
}
'
```

1. To learn how to find the value for `source` for type `vpce`, refer to [Find your VPC endpoint ID](private-connectivity-aws.md#ec-find-your-endpoint). This setting is supported only in AWS regions.

:::
::::


### Azure Private Link [private-connection-policy-azure]

Send a request like the following to create an Azure Private Link private connection policy:

::::{applies-switch}

:::{applies-item} serverless:
```json
curl \
  --request POST 'https://api.elastic-cloud.com/api/v1/serverless/traffic-filters' \
  --header "Authorization: ApiKey $API_KEY" \
  --header "Content-Type: application/json" \
  -d '
{
  "name": "Azure Private Link private connection policy (serverless)",
  "region": "azure-eastus2",
  "description": "",
  "type": "private_endpoint",
  "rules": [
    {
      "azure_endpoint_name": "azure-demo",
      "azure_endpoint_guid": "7c0f05e4-e32b-4b10-a246-7b77f7dcc63c" <1>
    }
  ],
  "include_by_default": false
}
'
```

1. To learn how to find the values for `azure_endpoint_name` and `azure_endpoint_guid` for type `private_endpoint`, refer to [Find your private endpoint resource name](private-connectivity-azure.md#ec-find-your-resource-name) and [Find your private endpoint resource ID](private-connectivity-azure.md#ec-find-your-resource-id). This setting is supported only in Azure regions.
:::

:::{applies-item} ess:

```json
curl -XPOST \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://api.elastic-cloud.com/api/v1/deployments/traffic-filter/rulesets \
-d '
{
  "name": "Azure Private Link private connection policy",
  "region": "azure-japaneast",
  "description": "",
  "type": "azure_private_endpoint",
  "rules": [
    {
      "azure_endpoint_name": "azure-demo", 
      "azure_endpoint_guid": "7c0f05e4-e32b-4b10-a246-7b77f7dcc63c" <1>
    }
  ],
  "include_by_default": false
}
'
```

1. To learn how to find the values for `azure_endpoint_name` and `azure_endpoint_guid` for type `azure_private_endpoint`, refer to [Find your private endpoint resource name](private-connectivity-azure.md#ec-find-your-resource-name) and [Find your private endpoint resource ID](private-connectivity-azure.md#ec-find-your-resource-id). This setting is supported only in Azure regions.

:::
::::


### GCP Private Service Connect [private-connection-policy-gcp]

Send a request like the following to create a GCP Private Service Connect private connection policy:

::::{applies-switch}

:::{applies-item} serverless:
```json
curl \
  --request POST 'https://api.elastic-cloud.com/api/v1/serverless/traffic-filters' \
  --header "Authorization: ApiKey $API_KEY" \
  --header "Content-Type: application/json" \
  -d '
{
  "name": "GCP Private Service Connect private connection policy (serverless)",
  "region": "gcp-us-central1",
  "description": "",
  "type": "psc_endpoint",
  "rules": [
    {
      "source": "18446744072646845332" <1>
    }
  ],
  "include_by_default": false
}
'
```

1. To learn how to find the value for `source` for type `psc_endpoint`, refer to [Find your Private Service Connect connection ID](private-connectivity-gcp.md#ec-find-your-psc-connection-id). The value must be the numeric PSC connection ID as a decimal string. This setting is supported only in GCP regions.
:::

:::{applies-item} ess:
```json
curl -XPOST \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://api.elastic-cloud.com/api/v1/deployments/traffic-filter/rulesets \
-d '
{
  "name": "GCP Private Service Connect private connection policy",
  "region": "gcp-asia-northeast1",
  "description": "",
  "type": "gcp_private_service_connect_endpoint",
  "rules": [
    {
      "source": "18446744072646845332" <1>
    }
  ],
  "include_by_default": false
}
'
```

1. To learn how to find the value for `source` for type `gcp_private_service_connect_endpoint`, refer to [Find your Private Service Connect connection ID](private-connectivity-gcp.md#ec-find-your-psc-connection-id). This setting is supported only in GCP regions.
:::
::::


## Create a remote cluster filter [create-remote-cluster-filter]
```{applies_to}
deployment:
  ech: ga
  ece: ga
```

Use the {{ecloud}} or {{ece}} API to create a [remote cluster filter](remote-cluster-filtering.md). Set `type` to `remote_cluster` and specify at least one of the following fields in each rule:

* `remote_cluster_org_id`: The organization ID ({{ech}}) or environment ID ({{ece}}) of the local cluster that initiates the connection.
* `remote_cluster_id`: The {{es}} cluster ID of the local cluster that initiates the connection. This is different from the deployment ID.

Set `region` to the region of the remote deployment where you want to apply the filter.

The following requests create a filter that allows connections from a specific local cluster. Replace `<LOCAL_ELASTICSEARCH_CLUSTER_ID>` with that cluster's {{es}} ID:

::::{applies-switch}

:::{applies-item} ech:

```bash
curl -X POST \
  -H "Authorization: ApiKey $API_KEY" \
  -H 'Content-Type: application/json' \
  https://api.elastic-cloud.com/api/v1/deployments/traffic-filter/rulesets \
  -d '{
    "name": "My remote cluster filter",
    "region": "azure-japaneast",
    "type": "remote_cluster",
    "rules": [
      {
        "remote_cluster_id": "<LOCAL_ELASTICSEARCH_CLUSTER_ID>"
      }
    ],
    "include_by_default": false
  }'
```

:::

:::{applies-item} ece:

```bash
curl -X POST \
  -H "Authorization: ApiKey $API_KEY" \
  -H 'Content-Type: application/json' \
  "https://$COORDINATOR_HOST:12443/api/v1/deployments/traffic-filter/rulesets" \
  -d '{
    "name": "My remote cluster filter",
    "region": "ece-region",
    "type": "remote_cluster",
    "rules": [
      {
        "remote_cluster_id": "<LOCAL_ELASTICSEARCH_CLUSTER_ID>"
      }
    ],
    "include_by_default": false
  }'
```

:::
::::

Use the returned `id` to [associate the filter with the remote deployment](#associate-policy-rs-with-deployment). To update or delete the filter, use the [update](#update-policy-rs) or [delete](#delete-policy-rs) operations. When updating, keep `type` set to `remote_cluster` and provide the complete list of remote cluster rules.


## Update a policy or rule set [update-policy-rs]

Send a request like the following to update an IP filter ingress policy or rule set.

Policies in {{ecloud}} are the equivalent of rule sets in {{ece}}.

:::{warning}
Updating a policy replaces its entire `rules` array. To add or remove individual rules, first retrieve the current rules, then send the request with the complete updated list. Any rule not included in the request body is removed from the policy.
:::

::::{applies-switch}

:::{applies-item} ess:

```json
curl -XPUT \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://api.elastic-cloud.com/api/v1/deployments/traffic-filter/rulesets/$POLICY_ID \
-d '
{
  "name": "My ingress IP filter policy",
  "region": "azure-japaneast",
  "description": "",
  "type": "ip",
  "rules": [
    {
      "description": "Allow inbound traffic from IP address 192.168.131.0",
      "source": "192.168.131.0"
    },
    {
      "description": "Allow inbound traffic within CIDR block 192.168.132.6/22",
      "source": "192.168.132.6/22"
    }
  ],
  "include_by_default": true
}
'
```
:::
:::{applies-item} serverless:

```json
curl -X PATCH \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://api.elastic-cloud.com/api/v1/serverless/traffic-filters/$POLICY_ID \
-d '
{
  "description": "Updated description of the policy",
  "rules": [
    {
      "description": "Updated description of the source",
      "source": "192.168.131.0"
    },
  ],
  "include_by_default": true
}
'
```
:::
:::{applies-item} ece:

```json
curl -XPUT \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://$COORDINATOR_HOST:12443/api/v1/deployments/traffic-filter/rulesets/$RULESET_ID \
-d '
{
  "name": "My IP filtering Ingress Rule Set",
  "region": "ece-region",
  "description": "",
  "type": "ip",
  "rules": [
    {
      "description": "Allow inbound traffic from IP address 192.168.131.0",
      "source": "192.168.131.0"
    },
    {
      "description": "Allow inbound traffic within CIDR block 192.168.132.6/22",
      "source": "192.168.132.6/22"
    }
  ],
  "include_by_default": true
}
'
```
:::
::::


## Associate a policy or rule set with a project or deployment [associate-policy-rs-with-deployment]

Send a request like the following to associate a policy or rule set with a project or deployment.

Policies in {{ecloud}} are the equivalent of rule sets in {{ece}}.

:::::{applies-switch}

::::{applies-item} ess:

```json
curl -XPOST \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://api.elastic-cloud.com/api/v1/deployments/traffic-filter/rulesets/$POLICY_ID/associations \
-d '
{
   "entity_type" : "deployment",
   "id" : "'"$DEPLOYMENT_ID"'"
}
'
```
::::

::::{applies-item} serverless:

To associate a network security policy to a project, you must update the project object.

```json
curl -X PATCH \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://api.elastic-cloud.com/api/v1/serverless/projects/elasticsearch/$PROJECT_ID \ <1>
-d '
{
  "traffic_filters": [
    {
      "id": "$POLICY_ID"
    },
    {
      "id": "$ANOTHER_POLICY_ID"
    }
  ]
}
'
```
1. Pass the project type and ID in the URL: `/api/v1/serverless/projects/{project-type}/{project-id}`. The project type is `elasticsearch`, `observability`, or `security`.

:::{warning}
When adding, updating, or removing a policy association, you must provide a complete list of policies to be associated with the project in the `PATCH` request body. Any policies not included in this list will be removed from the project. 
:::
::::

::::{applies-item} ece:

```json
curl -XPOST \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://$COORDINATOR_HOST:12443/api/v1/deployments/traffic-filter/rulesets/$RULESET_ID/associations \
-d '
{
   "entity_type" : "deployment",
   "id" : "'"$DEPLOYMENT_ID"'"
}
'
```
::::
:::::


## Find the resources associated with a policy or rule set [find-associated-resources]

Send a request like the following to find which deployments or projects a policy or rule set protects.

::::{applies-switch}

:::{applies-item} ech:

To list the deployments associated with a specific policy:

```json
curl \
-H "Authorization: ApiKey $API_KEY" \
https://api.elastic-cloud.com/api/v1/deployments/traffic-filter/rulesets/$POLICY_ID/associations
```

A successful response includes each associated deployment and the total number of associations. `total_associations` counts every association, including deployments you don't have permission to view.

```json
{
  "associations" : [
    {
      "entity_type" : "deployment",
      "id" : "a8c854b1ff854d46a4e0ad5cb82ab9a9"
    }
  ],
  "total_associations" : 1
}
```

To list every policy and its associated deployments, add `include_associations=true` to the ruleset list request:

```json
curl \
-H "Authorization: ApiKey $API_KEY" \
https://api.elastic-cloud.com/api/v1/deployments/traffic-filter/rulesets?include_associations=true
```

Each rule set in the response includes an `associations` array and a `total_associations` count only when `include_associations` is `true`. You can also pass `include_associations=true` when you retrieve a single ruleset by ID: `/api/v1/deployments/traffic-filter/rulesets/$POLICY_ID?include_associations=true`.
:::

:::{applies-item} serverless:

On {{serverless-full}}, policy associations are stored on the project. The traffic filter endpoints do not return the projects a policy protects.

To list only the projects associated with a policy, pass the policy ID as `traffic_filter` on the project list request:

```json
curl \
-H "Authorization: ApiKey $API_KEY" \
https://api.elastic-cloud.com/api/v1/serverless/projects/elasticsearch?traffic_filter=$POLICY_ID <1>
```
1. Pass the project type in the URL: `/api/v1/serverless/projects/{project-type}`. Repeat the request for each project type you use, for example `elasticsearch` or `security`.

To review the policies attached to every project of a given type, omit `traffic_filter`:

```json
curl \
-H "Authorization: ApiKey $API_KEY" \
https://api.elastic-cloud.com/api/v1/serverless/projects/elasticsearch
```

The list response includes a `traffic_filters` array on every project. The following example shows only the fields that identify associated policies:

```json
{
  "items" : [
    {
      "id" : "c7a1b2d3e4f5a6b7c8d9e0f1a2b3c4d5",
      "name" : "My Elasticsearch project",
      "traffic_filters" : [
        {
          "id" : "5470a0010ebf437bb9294ea9fcba0ba0"
        }
      ]
    }
  ]
}
```
:::

:::{applies-item} ece:

To list the deployments associated with a specific rule set:

```json
curl \
-H "Authorization: ApiKey $API_KEY" \
https://$COORDINATOR_HOST:12443/api/v1/deployments/traffic-filter/rulesets/$RULESET_ID/associations
```

A successful response includes each associated deployment and the total number of associations. `total_associations` counts every association, including deployments you don't have permission to view.

```json
{
  "associations" : [
    {
      "entity_type" : "deployment",
      "id" : "a8c854b1ff854d46a4e0ad5cb82ab9a9"
    }
  ],
  "total_associations" : 1
}
```

To list every rule set and its associated deployments, add `include_associations=true` to the rule set list request:

```json
curl \
-H "Authorization: ApiKey $API_KEY" \
https://$COORDINATOR_HOST:12443/api/v1/deployments/traffic-filter/rulesets?include_associations=true
```

Each rule set in the response includes an `associations` array and a `total_associations` count only when `include_associations` is `true`. You can also pass `include_associations=true` when you retrieve a single rule set by ID: `/api/v1/deployments/traffic-filter/rulesets/$RULESET_ID?include_associations=true`.
:::
::::


## Remove a policy or rule set from a project or deployment [delete-policy-rs-association-with-deployment]

Send a request like the following to remove a policy or rule set from a project or deployment.

Policies in {{ecloud}} are the equivalent of rule sets in {{ece}}.

::::{applies-switch}

:::{applies-item} ess:

```json
curl -XDELETE \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://api.elastic-cloud.com/api/v1/deployments/traffic-filter/rulesets/$POLICY_ID/associations/deployment/$DEPLOYMENT_ID \
```
:::

:::{applies-item} serverless:

To remove a network security policy from a project, you must update the project object. Pass a complete list of policies in the `PATCH` request body, excluding the policy that you want to remove from the list.

```json
curl -X PATCH \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://api.elastic-cloud.com/api/v1/serverless/projects/elasticsearch/$PROJECT_ID \ <1>
-d '
{
  "traffic_filters": [
    {
      "id": "$REMAINING_POLICY_ID" <2>
    }
  ]
}
'
```
1. Pass the project type and ID in the URL: `/api/v1/serverless/projects/{project-type}/{project-id}`. The project type is `elasticsearch`, `observability`, or `security`.
2. `$POLICY_ID`, the policy that you want to remove, is not included in the list.
:::

:::{applies-item} ece:

```json
curl -XDELETE \
-H "Authorization: ApiKey $API_KEY" \
-H 'content-type: application/json' \
https://$COORDINATOR_HOST:12443/api/v1/deployments/traffic-filter/rulesets/$RULESET_ID/associations/deployment/$DEPLOYMENT_ID \
```
:::
::::


## Delete a policy or rule set [delete-policy-rs]

Send a request like the following to delete a policy or rule set.

Policies in {{ecloud}} are the equivalent of rule sets in {{ece}}.

::::{applies-switch}

:::{applies-item} ess:

```json
curl -XDELETE \
-H "Authorization: ApiKey $API_KEY" \
https://api.elastic-cloud.com/api/v1/deployments/traffic-filter/rulesets/$POLICY_ID \
```
:::
:::{applies-item} serverless:

```json
curl -XDELETE \
-H "Authorization: ApiKey $API_KEY" \
https://api.elastic-cloud.com/api/v1/serverless/traffic-filters/$POLICY_ID \
```
:::
:::{applies-item} ece:

```json
curl -XDELETE \
-H "Authorization: ApiKey $API_KEY" \
https://$COORDINATOR_HOST:12443/api/v1/deployments/traffic-filter/rulesets/$RULESET_ID \
```
:::
::::
