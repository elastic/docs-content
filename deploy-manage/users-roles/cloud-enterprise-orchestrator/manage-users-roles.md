---
mapped_pages:
  - https://www.elastic.co/guide/en/cloud-enterprise/current/ece-configure-rbac.html
applies_to:
  deployment:
    ece: all
products:
  - id: cloud-enterprise
---

# Manage users and roles [ece-configure-rbac]

Role-based access control (RBAC) provides a way to add multiple users and restrict their access to specific platform resources. In addition to the system `admin` and `readonly` users, you can create additional users and assign pre-built roles to control access to platform operations, deployment assets, or API calls.

Implementing RBAC in your environment benefits you in several ways:

* Streamlines the process of assigning or updating privileges for users as a group, instead of painstakingly managing individual users.
* Limits access to just what’s needed for that user’s job function, isolating company assets.
* Assists with compliance to security and data standards or laws.
* Adds multiple users by:

    * Creating [native users](native-user-authentication.md) locally.
    * Integrating with third-party authentication providers like [Active Directory](active-directory.md), [LDAP](ldap.md) or [SAML](saml.md).

::::{tip}
This topic describes implementing RBAC at the {{ece}} installation level, which can be used to access the Cloud UI, and which can be set up to provide SSO capabilities to access deployments orchestrated by your {{ece}} installation.

If you want to manage access to each deployment individually, then refer to [](/deploy-manage/users-roles/cluster-or-deployment-auth.md).
::::

::::{important}
With RBAC, interacting with API endpoints now requires a [bearer token](cloud://reference/cloud-enterprise/ece-api-command-line.md) or [API key](../../api-keys/elastic-cloud-enterprise-api-keys.md#ece-api-keys).
::::

## Before you begin [ece_before_you_begin_8]

To prepare for RBAC, you should review the {{ece}} [limitations and known issues](cloud://release-notes/cloud-enterprise/known-issues.md).


## Available roles and permissions [ece-user-role-permissions]

Beyond the system users, there are several pre-built roles that you can apply to additional users:

Platform admin
:   Same access as the `admin` system user.

Platform viewer
:   Same access as the `readonly` system user, which includes being able to view secret and sensitive settings.

Deployment manager
:   Can create and manage non-system deployments, specify keystore security settings, and establish cross-cluster remote relationships. They can also reset the `elastic` password.

Deployment viewer
:   Can view non-system deployments, including their activity. Can prepare the diagnostic bundle, inspect the files, and download the bundle as a ZIP file.

### Users with more than one role [ece-multiple-roles]

A user can hold several roles, assigned directly or through the role mappings of an authentication provider, including its **Default roles**. In the Cloud UI and the {{ece}} API, the user gets the combined permissions of all their roles.

Requests that {{ece}} sends to a deployment on the user's behalf, such as calls from the [{{es}} API console](/deploy-manage/deploy/cloud-enterprise/tools-apis.md#ece-api-console), work differently. Each {{ece}} role maps to a built-in {{es}} role, and these requests use only one of them: the one that belongs to the user's highest {{ece}} role in this order.

| {{ece}} role, highest first | Built-in {{es}} role used |
| --- | --- |
| Platform admin | `superuser` |
| Deployment manager | `superuser` |
| Platform viewer | `viewer` |
| Deployment viewer | `viewer` |

Because only one role applies, what a user with several roles can do in a deployment doesn't always match the combination of their {{ece}} roles. For example, a user who holds both **Platform viewer** and **Deployment viewer** uses the `viewer` role in every deployment, and a user who holds both **Platform viewer** and **Deployment manager** uses `superuser`.

Combinations like these are common when a provider profile assigns a role through **Default roles**, because every user from that provider then holds it alongside whatever their role mappings assign. When you choose default roles, check which roles your users already get from their mappings.


## Step 1: Configure the security deployment [ece-configure-security-deployment]

The security deployment is a system deployment that manages all of the {{ece}} authentication and permissions. It is created automatically during installation.

::::{important}
We strongly recommend using three availability zones with at least 1 GB {{es}} nodes. You can scale up if you expect a heavy authentication workload.
::::


1. [Log into the Cloud UI](/deploy-manage/deploy/cloud-enterprise/log-into-cloud-ui.md).
2. Go to **Deployments** a select the **security-cluster**.
3. Configure regular [snapshots](/deploy-manage/tools/snapshot-and-restore/create-snapshots.md) of the security deployment. This is critical if you plan to create any native users.
4. Optional: [Enable monitoring](/deploy-manage/monitor/stack-monitoring/ece-ech-stack-monitoring.md) on the security deployment to a dedicated monitoring deployment.

If you have authentication issues, you check out the security deployment {{es}} [logs](/deploy-manage/monitor/logging-configuration.md).

## Step 2: Set up provider profiles

Configure any third-party authentication providers that you want to use.

If you want to use only [native user authentication](native-user-authentication.md), then no additional configuration is required.

* [Active Directory](active-directory.md)
* [LDAP](ldap.md)
* [SAML](saml.md)

During setup, you can map users according to their properties to {{ece}} roles.


## Step 3: Change the order of provider profiles [ece-provider-order]

{{ece}} performs authentication checks against the configured providers, in order. When a match is found, the user search stops. The roles specified by that first profile match dictate which permissions the user is granted—regardless of what permissions might be available in another, lower-order profile.

To change the provider order:

1. [Log into the Cloud UI](/deploy-manage/deploy/cloud-enterprise/log-into-cloud-ui.md).
2. Go to **Users** and then **Authentication providers**.
3. Use the carets to update the provider order.

Changing the order is a configuration change and you can’t make changes to other providers until it is complete.


## Change the user settings [ece-rbac-user-settings]

Platform admins and users can access user settings. Full name, contact email, and updating the password can be changed by either. The username cannot be changed. The platform admin can also assign roles and disable users.

* For platform admins, the user settings are editable from the **Users** page.
* For users, they can edit their profile from the **Settings** page.





