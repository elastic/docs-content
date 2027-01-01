---
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/xpack-spaces.html
  - https://www.elastic.co/guide/en/serverless/current/spaces.html
navigation_title: Kibana Spaces
applies_to:
  stack: ga
  serverless: ga
products:
  - id: kibana
  - id: cloud-serverless
---

# Manage {{kib}} Spaces [xpack-spaces]

**Spaces** let you organize your content and users according to your needs.

- Each space has its own saved objects.
- Users can access only the spaces that they have been granted access to. This access is based on user roles, and a given role can have different permissions per space.
- In {{stack}} deployments on version 8.16 and later, each space has its own navigation, called solution view.

::::{warning}
Spaces organize {{kib}} content and control who can see it in {{kib}}. They are not a security boundary for your data. A space doesn't restrict access to {{es}} indices: a user whose role grants {{es}} index privileges can read that data regardless of which spaces or features they can see in {{kib}}, including through {{kib}} tools such as **Dev Tools** and through {{es}} APIs.

To control access to {{es}} data, configure index privileges in your users' roles. Refer to [Index privileges in {{stack}}](/deploy-manage/users-roles/cluster-or-deployment-auth/kibana-role-management.md#adding_index_privileges) or [Index privileges in {{serverless-full}}](/deploy-manage/users-roles/serverless-custom-roles.md#custom-roles-es-index-privileges).
::::

{{kib}} creates a default space for you. To select or switch spaces as an individual user, refer to [Select and switch Kibana spaces](/deploy-manage/choose-and-switch-spaces.md).

You can find the **Spaces** management page in the navigation menu or use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).

The rest of this page explains how to manage spaces and their settings. For information on using spaces with {{fleet}} in a space-aware data model, refer to [](/deploy-manage/manage-spaces-fleet.md).

## Required permissions [_required_privileges_3]

To manage spaces, you need the following role or equivalent privileges for your deployment type:

* {applies_to}`serverless:` `Admin` role
* {applies_to}`stack:` `kibana_admin`


## Create a space [spaces-managing]

The maximum number of spaces that you can have differs by deployment type:

* {applies_to}`serverless:` Maximum of 100 spaces.
* {applies_to}`stack:` Controlled by the `xpack.spaces.maxSpaces` setting. Default is 1000. View the [full list of Space settings](kibana://reference/configuration-reference/spaces-settings.md).

To create a space:

:::::{applies-switch}

::::{applies-item} serverless:

1. Click **Create space** or select the space you want to edit.
2. Provide:

    * A meaningful name and description for the space.
    * A URL identifier. The URL identifier is a short text string that becomes part of the {{kib}} URL. {{kib}} suggests a URL identifier based on the name of your space, but you can customize the identifier to your liking. You cannot change the space identifier later.

3. Customize the avatar of the space to your liking.
4. Save the space.
::::

::::{applies-item} stack:

1. Select **Create space** and provide a name, description, and URL identifier.
   The URL identifier is a short text string that becomes part of the {{kib}} URL when you are inside that space. {{kib}} suggests a URL identifier based on the name of your space, but you can customize the identifier to your liking. You cannot change the space identifier once you create the space.

2. Select a **Solution view**. This setting controls the navigation that all users of the space will get:
   * **Search**: A light navigation menu focused on analytics and Search use cases. Features specific to Observability and Security are hidden.
   * **Observability**: A light navigation menu focused on analytics and Observability use cases. Features specific to Search and Security are hidden.
   * **Security**: A light navigation menu focused on analytics and Security use cases. Features specific to Observability and Search are hidden.
   * **Classic**: All features from all solutions are visible by default using the classic, multilayered navigation menus. You can customize which features are visible individually.

3. If you selected the **Classic** solution view, you can customize the **Feature visibility** as you need it to be for that space.

   :::{note}
   Even when disabled in this menu, some Management features can remain visible to some users depending on their privileges. Additionally, controlling feature visibility is not a security feature. Hiding a feature, such as **Dev Tools**, removes it from the {{kib}} interface for that space, but it doesn't change the {{es}} or {{kib}} privileges in users' roles. To control access to features and data, configure {{kib}} feature privileges and {{es}} index privileges in your [user roles](/deploy-manage/users-roles/cluster-or-deployment-auth/user-roles.md#roles).
   :::

4. Customize the avatar of the space to your liking.
5. Save your new space by selecting **Create space**.
::::

:::::

You can edit all of the space settings you just defined at any time, except for the URL identifier.

Elastic also allows you to manage spaces using APIs:

* {applies_to}`serverless:` [Serverless Spaces API]({{kib-serverless-apis}}operation/operation-get-spaces-space)
* {applies_to}`stack:` [Spaces API]({{kib-apis}}operation/operation-post-spaces-copy-saved-objects)


## Define access to a space [spaces-control-user-access]

Users' roles determine which spaces they can access and which {{kib}} feature privileges they have in each space. Their {{es}} index privileges apply independently of the space they use.

* Certain reserved roles can view and access all spaces by default. You can’t prevent those roles from accessing a space. Instead, you can grant different roles to your users.
* When creating or editing a role, you can define which existing spaces that role can access, and with which permissions. Role management differs between {{stack}} deployments and serverless projects.
  - {applies_to}`serverless:` Check [Custom roles](/deploy-manage/users-roles/cloud-organization/user-roles.md).
  - {applies_to}`stack:` Check [Creating or editing a role](/deploy-manage/users-roles/cluster-or-deployment-auth/defining-roles.md).


If you're managing an {{stack}} deployment, then you can also assign roles and define permissions for a space from the **Permissions** tab of the space settings.

When a role is assigned to *All Spaces*, you can’t remove its access from the space settings. You must instead edit the role to give it more granular access to individual spaces.

## Move saved objects between spaces [spaces-moving-objects]

To move saved objects between spaces, you can [copy objects](/explore-analyze/find-and-organize/saved-objects.md#managing-saved-objects-copy-to-space), or [export and import objects](/explore-analyze/find-and-organize/saved-objects.md#managing-saved-objects-export-objects).

## Customize {{kib}}'s home page [spaces-default-route]
```{applies_to}
stack: ga
serverless:
  observability: ga
  elasticsearch: unavailable
  security: unavailable
```

Customize the {{kib}} landing page on a per-space basis to create a tailored experience for users. For example, you can direct users to a specific dashboard, application, or saved object. Users navigate to the custom landing page when: 
- They enter the space.
- {applies_to}`stack: ga 9.3` They select the {icon}`logo_elastic` logo in the header.

To configure the landing page, use the default route setting in the [{{kib}} advanced settings](kibana://reference/advanced-settings.md#kibana-general-settings). For example, you might set the default route to `/app/dashboards`.

You can access the **Advanced Settings** management page in the navigation menu or by using the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md). 

:::{image} /deploy-manage/images/kibana-spaces-configure-landing-page.png
:alt: Configure space-level landing page
:screenshot:
:::

## Set a scope for {{cps}} [cps-default-search-scope]
```{applies_to}
serverless: ga
```

If your organization uses [{{cps}}](/explore-analyze/cross-project-search.md) ({{cps-init}}) in {{serverless-full}}, you can set the {{cps-init}} scope for each space. This setting determines the default scope for cross-project searches: origin only, or origin + all linked projects. 

For best results, set the default {{cps-init}} scope for each space **before** you link projects. Refer to [Set the default {{cps-init}} scope for a space](/deploy-manage/cross-project-search-config/cps-config-access-and-scope.md#cps-default-search-scope).

## Make API calls to a space [spaces-api-requests]

When you access resources in {{kib}} using the [{{kib}} APIs]({{kib-apis}}), unless you specify otherwise the API request is directed at the default space. To direct a request at a specific space, indicate that space by adding a `/<space>` element to the request path, directly after the {{kib}} URL.

For example, the following request retrieves a list of saved objects of type `dashboard` in the default {{kib}} space:

```bash
curl -u user:pass -H "kbn-xsrf: true" \
"https://${KIBANA_URL}/api/saved_objects/_find?type=dashboard"
```

To target the same request at a specific space, such as `marketing`, include the space identifier in the request path:

```bash
curl -u user:pass -H "kbn-xsrf: true" \
"https://${KIBANA_URL}/s/marketing/api/saved_objects/_find?type=dashboard"
```

## Delete a space [_delete_a_space]

Deleting a space permanently removes the space and all of its contents. Find the space on the **Spaces** overview page and click the trash icon in the Actions column. You can’t delete the default space, but you can customize it to your liking.
