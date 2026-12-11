---
mapped_pages:
  - https://www.elastic.co/guide/en/cloud/current/ec-api-authentication.html
applies_to:
  deployment:
    ess: ga
  serverless: ga
products:
  - id: cloud-hosted
---

# {{ecloud}} API keys [ec-api-authentication]


{{ecloud}} API keys allow you to programmatically access the following resources:

* [{{ecloud}}]({{cloud-apis}}) APIs
* [{{ecloud}} {{serverless-short}}]({{cloud-serverless-apis}}) APIs
* [{{ecloud}} Billing]({{cloud-billing-apis}}) APIs
* {applies_to}`serverless: ga` Optionally, [{{es}} {{serverless-full}}]({{es-serverless-apis}}) and [{{kib}} {{serverless-full}}]({{kib-serverless-apis}})  APIs

:::{admonition} {{es}} and {{kib}} API access

By default, {{ecloud}} API keys provide access to the APIs for managing your organization, deployments, and projects.

{applies_to}`ech:` In {{ech}} deployments, {{ecloud}} API keys do not provide access to {{es}} or {{kib}} APIs. [Learn how to create an {{es}} API key for ECH deployments](elasticsearch-api-keys.md).

{applies_to}`serverless: ga` For {{serverless-full}} projects, you can optionally grant access to {{es}} and {{kib}} APIs when you [assign roles to the API key](#project-access).
:::

An {{ecloud}} API key belongs to the organization and is not tied to the user who created it. When a key is created, it is assigned specific roles that control its access to organizational resources. If the creator leaves the organization, the API keys they created will still function until they expire or are revoked.

You can have multiple API keys for different purposes, and you can revoke them when you no longer need them. Each organization can have up to 500 active API keys.

:::{agent-skill}
:url: https://github.com/elastic/agent-skills@cloud-onboarding
:::

## Required permissions

To create and manage {{ecloud}} API keys, you must be one of the following:

* An **Organization owner**: Can create API keys for the organization, and can view and revoke all API keys in the organization.
* A user who can [**manage workload credentials**](/deploy-manage/users-roles/cloud-organization/user-roles.md#manage-workload-credentials): Can create API keys, and can list and revoke only the API keys they created.

For more information, refer to [User roles and privileges](/deploy-manage/users-roles/cloud-organization/user-roles.md#ec_organization_level_roles).

## Create an API key [ec-api-keys]

:::::{tab-set}
::::{tab-item} Using the {{ecloud}} Console
1. Log in to the [{{ecloud}} Console](https://cloud.elastic.co?page=docs&placement=docs-body).
2. From the navigation menu, select **Organization** → **API keys**.
3. Click **Create API key**.
4. On the **Create API key** flyout, you can configure your new key:
   1. Add a unique name for the key.
   2. Set the [expiration](#expiration) for the key.
   3. Assign [roles](#roles). You can also allow the key to [manage workload credentials](/deploy-manage/users-roles/cloud-organization/user-roles.md#manage-workload-credentials).
5. Click **Create API key**, copy the generated API key, and store it in a safe place. You can also download the key as a CSV file.

The API key needs to be supplied in the `Authorization` header of a request, in the following format:

```sh
Authorization: ApiKey $EC_API_KEY
```
::::
::::{tab-item} Using the {{ecloud}} API

You can create an API key using the [Create API key]({{cloud-apis}}/operation/operation-create-api-key) API.

$$$key-example-cloud-es-kib$$$

This example creates a key with Cloud, {{es}}, and {{kib}} API access:

```sh
curl -XPOST \
-H 'Content-Type: application/json' \
-H "Authorization: ApiKey $EC_API_KEY" \
"https://api.elastic-cloud.com/api/v1/users/auth/keys" \
-d '{
  "description": "api-created-key",
  "expiration": "90d",
  "role_assignments": {
    "project": {
      "elasticsearch": [
        {
          "role_id": "elasticsearch-admin",
          "organization_id": "ORG_ID_PLACEHOLDER",
          "all": false,
          "project_ids": [
            "PROJECT_ID_PLACEHOLDER"
          ],
          "application_roles": [ 
            "admin"
          ] <1>
        }
      ]
    }
  }
}'
```

1. Roles granted for [project-level access](#project-access) through the {{es}} and {{kib}} APIs.

$$$key-example-cloud-api$$$

:::{dropdown} Create a key with Cloud API access only

The empty `application_roles` array gives the key access to the {{ecloud}} APIs and no access to {{es}} or {{kib}}.

```sh
curl -XPOST \
-H 'Content-Type: application/json' \
-H "Authorization: ApiKey $EC_API_KEY" \
"https://api.elastic-cloud.com/api/v1/users/auth/keys" \
-d '{
  "description": "api-created-key",
  "expiration": "90d",
  "role_assignments": {
    "project": {
      "elasticsearch": [
        {
          "role_id": "elasticsearch-admin",
          "organization_id": "ORG_ID_PLACEHOLDER",
          "all": false,
          "project_ids": [
            "PROJECT_ID_PLACEHOLDER"
          ],
          "application_roles": []
        }
      ]
    }
  }
}'
```
:::

$$$key-example-es-kib$$$

:::{dropdown} Create a key with {{es}} and {{kib}} API access only

The application-only role ID requires at least one application role.

```sh
curl -XPOST \
-H 'Content-Type: application/json' \
-H "Authorization: ApiKey $EC_API_KEY" \
"https://api.elastic-cloud.com/api/v1/users/auth/keys" \
-d '{
  "description": "api-created-key",
  "expiration": "90d",
  "role_assignments": {
    "project": {
      "elasticsearch": [
        {
          "role_id": "elasticsearch-application-only", <1>
          "organization_id": "ORG_ID_PLACEHOLDER",
          "all": false,
          "project_ids": [
            "PROJECT_ID_PLACEHOLDER"
          ],
          "application_roles": [
            "admin"
          ]
        }
      ]
    }
  }
}'
```

1. Use the application-only role ID for the project type: `elasticsearch-application-only`, `observability-application-only`, `security-application-only`, or `vectordb-application-only`.
:::
::::
:::::

## Revoke an API key [ec_revoke_an_api_key]

1. Log in to [{{ecloud}}](https://cloud.elastic.co?page=docs&placement=docs-body).
2. From the navigation menu, select **Organization** → **API keys**.
3. Find the key you want to revoke, and click the trash icon under **Actions**.

## Replace an API key [ec_replace_an_api_key]

You can't change the roles or expiration of an API key after you create it. To change them, create a new key with the roles and expiration that you need, move your clients to the new key, and then revoke the old key.

If you created or updated an alerting rule through the {{kib}} API with the old key, the rule is bound to that key and stops running when the key expires. Refer to [Rules and {{ecloud}} API keys](/explore-analyze/alerting/alerts/rules-and-elastic-cloud-api-keys.md) to update the rule's key.

## API key expiration [expiration]

By default, API keys expire after three months. You can set the expiration to a different preset value or to a specific date, up to one year. If you need the key to work indefinitely, you can set its expiration to **Never**. 

When an API key is nearing expiration, Elastic sends an email to the creator of the API key and each of the operational contacts. When you use an API key to authenticate, the API response header `X-Elastic-Api-Key-Expiration` indicates the key’s expiration date. You can log this value to detect API keys that are nearing expiration.

When an API key expires, it is automatically removed from the **API keys** page.

## Applying roles to API keys [roles]

Roles grant an API key specific privileges for your {{ecloud}} organization and resources.

You can grant a cloud API key [the same types of roles that you assign to users](/deploy-manage/users-roles/cloud-organization/user-roles.md#types-of-roles): organization-level roles, cloud resource access roles, and connected cluster access roles.

The roles you can assign depend on your privileges:

* **Organization owners** can assign any roles.
* Users who can **manage workload credentials** can assign only roles they already hold, on deployments or projects they already have access to.

### Granting {{es}} and {{kib}} API access [project-access]
```{applies_to}
serverless: ga
```

When you grant **Organization owner** access, or **Cloud resource** access for one or more {{serverless-short}} projects, you can select your level of API access:

| Access | Grant |
| --- | --- |
| **Cloud API** (default) | Grants access to only [{{ecloud}}]({{cloud-apis}}) and [{{ecloud}} {{serverless-short}}]({{cloud-serverless-apis}}) APIs. No direct access to project {{es}} or {{kib}} API endpoints. |
| **Cloud, {{es}}, and {{kib}} API** | Grants the following access:<br><br>• [{{ecloud}}]({{cloud-apis}}) and [{{ecloud}} {{serverless-short}}]({{cloud-serverless-apis}}) APIs<br><br>• [{{es}} {{serverless-short}}]({{es-serverless-apis}}), and [{{kib}} {{serverless-short}}]({{kib-serverless-apis}}) API endpoints for the relevant projects |
| **{{es}} and {{kib}} API** | Grants access to [{{es}} {{serverless-short}}]({{es-serverless-apis}}) and [{{kib}} {{serverless-short}}]({{kib-serverless-apis}}) API endpoints for the relevant projects, with limited access to [{{ecloud}}]({{cloud-apis}}) APIs |

$$$key-access-levels-api$$$

:::{dropdown} Set access levels through the API

To set the access level through the API, set `role_id` and `application_roles` on each role assignment in the request body.

| Access | `role_id` | `application_roles` | Example |
| --- | --- | --- | --- |
| **Cloud API** | `<project-type>-<role-name>`, such as `elasticsearch-admin` | `[]`, or exclude `application_roles` | [View request](#key-example-cloud-api) |
| **Cloud, {{es}}, and {{kib}} API** | `<project-type>-<role-name>` | [The application role to grant](/deploy-manage/users-roles/cloud-organization/user-roles.md#serverless-role-api-values), such as `["admin"]` | [View request](#key-example-cloud-es-kib) |
| **{{es}} and {{kib}} API** | `<project-type>-application-only` | [The application role to grant](/deploy-manage/users-roles/cloud-organization/user-roles.md#serverless-role-api-values), such as `["admin"]` | [View request](#key-example-es-kib) |

An application-only assignment without `application_roles` is rejected with the error `role_assignments.missing_application_roles`.
:::

% do we need an explicit list of the access to ecloud APIs?

Using {{ecloud}} keys for project-level API access, rather than [granting keys from within each {{serverless-short}} project](serverless-project-api-keys.md), allows you to create keys that can interact with multiple projects, and manage API access centrally from the {{ecloud}} console.

To use a key with a project's {{es}} API, pair it with the project's endpoint. Refer to [](/deploy-manage/deploy/elastic-cloud/find-connection-details-serverless.md).

:::{important}
The [cross-project search feature](/deploy-manage/cross-project-search-config/cps-config-access-and-scope.md#manage-user-and-api-key-access) requires {{ecloud}} API keys for programmatic access.
:::

When granting Cloud resource access, you can apply a [predefined role](/deploy-manage/users-roles/cloud-organization/user-roles.md#general-assign-user-roles-table) or [custom role](/deploy-manage/users-roles/serverless-custom-roles.md) to granularly control access to the specified resources. The selected role controls access to resources in all relevant APIs. 

#### Restrict access to {{ecloud}} APIs

To limit an API key to project-level operations without granting access to organization-level {{ecloud}} APIs, set the API access level to **{{es}} and {{kib}} API** on every role assignment for the key. This is useful when you need programmatic access to project data without exposing organization management capabilities.

API access is additive. If any role assignment on the key uses **Cloud API** or **Cloud, {{es}}, and {{kib}} API** access, the key has access to the {{ecloud}} API, as defined by the role, regardless of what is set on other assignments.

#### Considerations

The **API access** selection impacts the behavior of the selected role. Most roles require an access level that includes {{es}} and {{kib}} API access, either **Cloud, {{es}}, and {{kib}} API** or **{{es}} and {{kib}} API**, to take full effect.

When {{es}} and {{kib}} API access is not granted, roles that are designed to work inside of the project have limited access. For example:

* Roles such as the Security **Tier 1 analyst** role have only **Viewer** access to the relevant projects through {{ecloud}} APIs.
* [Custom roles](/deploy-manage/users-roles/serverless-custom-roles.md) are also limited to **Viewer** access in the project.

When access is set to **{{es}} and {{kib}} API**, the API key can use the role's permissions in the project, but cannot access organization-level {{ecloud}} APIs such as members, billing, or network security.

For details on the permissions granted for each role, refer to the [predefined roles table](/deploy-manage/users-roles/cloud-organization/user-roles.md#general-assign-user-roles-table).
