---
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/api-keys.html
applies_to:
  stack: ga
products:
  - id: kibana
  - id: elasticsearch
---

# {{es}} API keys [api-keys]

{{es}} API keys are one of several [token-based authentication mechanisms](/deploy-manage/users-roles/cluster-or-deployment-auth/token-based-authentication-services.md) designed to authenticate applications and services accessing {{es}}.

The following types of {{es}} API keys are available:

* **Personal/User** API key: allows external services to access the {{stack}}, including the [{{es}}]({{es-apis}}) and [{{kib}}]({{kib-apis}}) APIs, on behalf of a user.
* **Cross-cluster** API key: allows other clusters to connect to this cluster for tasks like {{ccs}} and replication. Refer to [](/deploy-manage/remote-clusters.md) for more information.
* **Managed** API key: created and managed by {{kib}} to run background tasks.

:::{tip}
:applies_to: serverless:
To create equivalent keys for {{serverless-full}} projects, refer to [](serverless-project-api-keys.md). For {{serverless-full}} projects, you can also create [{{ecloud}} API keys](/deploy-manage/api-keys/elastic-cloud-api-keys.md) that include access to {{es}} and {{kib}} APIs. 
:::

To manage API keys in {{kib}}, go to the **API keys** management page in the navigation menu or use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).

:::{image} /deploy-manage/images/kibana-api-keys.png
:alt: API Keys UI
:screenshot:
:::


## Security privileges [api-keys-security-privileges]

* To use API keys in {{kib}}, you must have the `manage_security`, `manage_api_key`, or the `manage_own_api_key` cluster privileges.
* To delete API keys, you must have the `manage_api_key` or `manage_own_api_key` privileges.
* To create or update a **user API key**, you must have the `manage_api_key` or the `manage_own_api_key` privilege.
* To create or update a **cross-cluster API key**, you must have the `manage_security` privilege and an Enterprise license.
* To have a read-only view on the API keys, you must have access to the page and the `read_security` cluster privilege.

To manage roles, go to the **Roles** management page using the navigation menu or the [global search field](../../explore-analyze/find-and-organize/find-apps-and-objects.md), or use the [role APIs]({{kib-apis}}group/endpoint-roles).


## Create an API key [create-api-key]

The following options are available to create an API key:

* On {{ech}} and {{ece}} deployments, [use the simple API key creation menu](#simple-api-key-creation).
* On all deployment types, and for more complex key creation needs, [use the API key page](#advanced-api-key-creation).
* Create an API key [using the {{es}} API]({{es-apis}}/operation/operation-security-create-api-key).

### Simple API key creation
```{applies_to}
ech: ga
ece: ga
```

On {{ech}} and {{ece}} deployments, you can create a basic personal API key from anywhere in {{kib}}:

  1. From the **Help menu** (![help icon](/deploy-manage/images/help-icon.svg)), select **Connection details** → **API key**.  
  2. Give the key a name.
  3. Select **Create API key**.
  
Your personal API key is created with a default expiration of 90 days from the time of creation. You can manage the key from the **API Keys** page.

The **Connection details** panel is not available on self-managed or {{eck}} deployments. Use the **API keys** management page instead.

### Advanced API key creation

Use the API key page to create a personal or cross-cluster API key with configurable options.

  1. Go to the **API keys** management page in the navigation menu or use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).
  2. Select **Create API key**.
  3. Choose to create either a user or a cross-cluster API key.
  4. Optionally, set an expiry date. By default the API key does not expire, but it's a good security practice to give the key a limited lifespan.
  5. Configure access:
      * For a user API key, you can opt to configure access to specific {{es}} APIs and resources by assigning the key with predefined roles or custom privileges. Refer to [](/deploy-manage/users-roles/cluster-or-deployment-auth/defining-roles.md) and the [Create API key]({{es-apis}}operation/operation-security-create-api-key) API documentation to learn more.
      * For a cross-cluster API key, you can control the indices that other clusters have access to. Refer to [](/deploy-manage/remote-clusters.md) and the [Create cross-cluster API key]({{es-apis}}operation/operation-security-create-cross-cluster-api-key) API documentation to learn more.
  6. Add any additional metadata about the API as one or more key-value pairs. Refer to the [Create API key]({{es-apis}}operation/operation-security-create-api-key) API documentation for examples.
  7. {applies_to}`stack: ga 9.6+` For a cross-cluster API key you can add an extra layer of security by turning on **Add strong identity verification** and entering a pattern that matches the Distinguished Name (DN) of the local cluster's signing certificate. Refer to [Strong identity verification](/deploy-manage/remote-clusters/security-models.md#remote-cluster-strong-verification) for the required cluster configuration.
   
:::{image} /deploy-manage/images/kibana-create-user-api-key.png
:alt: Create API Key UI
:screenshot:
:::

## Update an API key [update-api-key]

To update an API key, go to the **API keys** management page in the navigation menu or use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md). From the **API keys** page, click on the name of the key you want to update. 

You can't update the name or the type of an API key.

* For a user API key, you can update:
  * The API key's access to {{es}} APIs and resources.
  * The metadata associated with the key.
 
  Refer to the [Update API key]({{es-apis}}operation/operation-security-update-api-key) API documentation to learn more.

* For a cross-cluster API key, you can update:
  * The indices that other clusters have access to.
  * The metadata associated with the key.
  * {applies_to}`stack: ga 9.6+` The certificate identity pattern for strong identity verification. You can add or edit the pattern, or remove it to clear the key's certificate identity restriction.
 
  Refer to the [Update cross-cluster API key]({{es-apis}}operation/operation-security-update-cross-cluster-api-key) API documentation to learn more.

## View and delete API keys [view-api-keys]

The **API Keys** management page in {{kib}} lists your API keys, including the name, date created, and status. If an API key expires, its status changes from `Active` to `Expired`.

If you have `manage_security` or `manage_api_key` permissions, you can view the API keys of all users, and see which API key was created by which user in which realm. If you have only the `manage_own_api_key` permission, you see only a list of your own keys.

You can delete API keys individually or in bulk, but you need the `manage_api_keys` or `manage_own_api_key` privileges.

Expired and invalidated API keys are not kept indefinitely. After the retention period (7 days by default), they become eligible for automatic deletion by a periodic cleanup job in {{es}}. Once deleted, a key no longer appears on the **API Keys** page and can't be restored. Because the job runs periodically, a key might remain listed for somewhat longer than the retention period. The retention period and the job interval are controlled by the `xpack.security.authc.api_key.delete.retention_period` and `xpack.security.authc.api_key.delete.interval` settings. Refer to [Security settings](https://www.elastic.co/docs/reference/elasticsearch/configuration-reference/security-settings) for details.
