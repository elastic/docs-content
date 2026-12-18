---
navigation_title: SAML without Kibana
description: Implement SAML authentication for a custom web application using the Elasticsearch SAML REST APIs, without Kibana.
type: how-to
applies_to:
  stack: all
products:
  - id: elasticsearch
---

# Authenticate users with SAML in a custom web application without {{kib}} [saml-no-kibana]

Most of the [SAML SSO guide](/deploy-manage/users-roles/cluster-or-deployment-auth/saml.md) assumes you use {{kib}}, because the SAML realm in {{es}} is designed for authenticating {{kib}} users. If you're building a custom web application instead, you can use the {{es}} SAML REST APIs to authenticate users directly.

::::{note}
This page assumes you're familiar with the SAML 2.0 standard, specifically the SAML 2.0 Web Browser Single Sign-On profile.
::::

Like OpenID Connect, the SAML realm uses the {{es}} token service. Your application exchanges a SAML authentication response from the identity provider (IdP) for an {{es}} access token and a refresh token. After the exchange, the tokens work as follows:

* The access token authenticates subsequent requests to {{es}}.
* The refresh token gets a new access token after the current one expires.

To add SAML authentication to your application, use the following sections:

1. [Before you begin](#saml-no-kibana-before-you-begin): Create the SAML realm and the service user that allows your application to call the {{es}} SAML APIs. This step is required, and you must complete it first.
2. [Handle the SP-initiated authentication flow](#saml-no-kibana-sp-init-sso): Let users sign in by starting from your application. Your application sends them to the IdP, then exchanges the IdP's response for {{es}} tokens.
3. [Handle the IdP-initiated authentication flow](#saml-no-kibana-idp-init-sso): Let users sign in by starting from the IdP, for example from an app portal. This is an optional step. Add it only if you want to support this entry point.
4. [Handle the logout flow](#saml-no-kibana-slo): Let users sign out, which invalidates their {{es}} tokens, and optionally end their IdP session with SAML Single Logout. This is an optional, but recommended step. It ensures that sessions don't stay active after users log out.

## Before you begin [saml-no-kibana-before-you-begin]

Before your application can authenticate users, complete the following steps in {{es}}.

1. Create and configure a SAML realm. Refer to [Create a SAML realm in {{es}}](/deploy-manage/users-roles/cluster-or-deployment-auth/saml.md#saml-create-realm).

2. Create a dedicated service user for your application.

    The SAML APIs require an authenticated user with the correct privileges. Your web application acts as an authentication proxy: it calls the APIs as a dedicated service user with the required privileges, and it delegates the authentication of end users to the IdP.

    Create a role that grants these cluster privileges, then create a user with that role:

    * `manage_saml`: Allows the user to call the SAML APIs.
    * `manage_token`: Allows the user to refresh access tokens and log users out on their behalf after they authenticate.

    ```console
    POST /_security/role/saml-service-role
    {
      "cluster" : ["manage_saml", "manage_token"]
    }
    ```

    ```console
    POST /_security/user/saml-service-user
    {
      "password" : "<somePasswordHere>",
      "roles"    : ["saml-service-role"]
    }
    ```

## Handle the SP-initiated authentication flow [saml-no-kibana-sp-init-sso]

To authenticate a user with SAML against {{es}}, your web application performs the following steps:

1. Send a `POST` request to `_security/saml/prepare`, authenticating as `saml-service-user`. In the request body, specify either the name of the SAML realm or the Assertion Consumer Service (ACS) URL. Refer to the [SAML prepare authentication API]({{es-apis}}operation/operation-security-saml-prepare-authentication).

    ```console
    POST /_security/saml/prepare
    {
      "realm" : "saml1"
    }
    ```

2. Handle the response from `_security/saml/prepare`. The response contains three parameters: `redirect`, `realm`, and `id`.

    * Store the `id` value in the user's session, either client side in a cookie or server side. Don't discard it. SAML uses it as a nonce to protect against replay attacks, and you need it in the next step.
    * Redirect the user's browser to the URL in the `redirect` parameter.

3. Handle the response from the IdP. After the user authenticates with the IdP, the IdP redirects them back to the ACS URL (`sp.acs`). Your application must handle requests to this URL. When it receives the `POST` request, your application must:

    1. Extract the Base64-encoded SAML response from the request body.
    2. Send a `POST` request to `_security/saml/authenticate`, authenticating as `saml-service-user`. Include the SAML response and the `id` value you stored in the user's session.

    Refer to the [SAML authenticate API]({{es-apis}}operation/operation-security-saml-authenticate).

    ```console
    POST /_security/saml/authenticate
    {
      "content" : "PHNhbWxwOlJlc3BvbnNlIHhtbG5zOnNhbWxwPSJ1cm46b2FzaXM6bmFtZXM6dGM6U0FNTDoyLjA6cHJvdG9jb2wiIHhtbG5zOnNhbWw9InVybjpvYXNpczpuYW1lczp0YzpTQU1MOjIuMD.....",
      "ids" : ["4fee3b046395c4e751011e97f8900b5273d56685"]
    }
    ```

    If the SAML response is valid, {{es}} responds with an access token and a refresh token. Use the access token as a `Bearer` token in subsequent requests. Use the refresh token to get a new access token later. Refer to the [get token API]({{es-apis}}operation/operation-security-get-token).

4. (Optional) Get the user's SAML attributes. The authenticate response includes the username but not the SAML attributes from the SAML response. To get the attributes, call the [authenticate API]({{es-apis}}operation/operation-security-authenticate) (`GET /_security/_authenticate`) with the access token as a `Bearer` token. The attribute values are returned in the [user metadata](/deploy-manage/users-roles/cluster-or-deployment-auth/saml-attribute-mapping.md#saml-user-metadata).

## Handle the IdP-initiated authentication flow [saml-no-kibana-idp-init-sso]

{{es}} also supports the IdP-initiated single sign-on flow of the SAML 2.0 Web Browser SSO profile. In this flow, authentication starts with an unsolicited authentication response from the IdP, rather than a redirect from your application.

The flow differs from [SP-initiated SSO](#saml-no-kibana-sp-init-sso) in one way: your application must handle requests to `sp.acs` that aren't responses to an earlier redirect. Because of this, there's no existing user session and no stored `id` value. Send the request to `_security/saml/authenticate` with an empty `ids` array:

```console
POST /_security/saml/authenticate
{
  "content" : "PHNhbWxwOlJlc3BvbnNlIHhtbG5zOnNhbWxwPSJ1cm46b2FzaXM6bmFtZXM6dGM6U0FNTDoyLjA6cHJvdG9jb2wiIHhtbG5zOnNhbWw9InVybjpvYXNpczpuYW1lczp0YzpTQU1MOjIuMD.....",
  "ids" : []
}
```

## Handle the logout flow [saml-no-kibana-slo]

Users can log out in two ways: your application starts the logout, or the IdP starts it.

### Log out from your application [saml-no-kibana-slo-sp-init]

To log a user out, call the [SAML logout API]({{es-apis}}operation/operation-security-saml-logout) with the user's access token and refresh token. For example:

```console
POST /_security/saml/logout
{
  "token" : "46ToAxZVaXVVZTVKOVF5YU04ZFJVUDVSZlV3",
  "refresh_token": "mJdXLtmvTUSpoLwMvdBt_w"
}
```

If the SAML realm is configured for [SAML Single Logout](/deploy-manage/users-roles/cluster-or-deployment-auth/saml.md#saml-logout) and the IdP supports it, this request starts an SP-initiated Single Logout. The response includes a `redirect` parameter. Redirect the user to that URL at the IdP to complete the logout.

The IdP can then send back a logout response. To verify it, use the [SAML complete logout API]({{es-apis}}operation/operation-security-saml-complete-logout).

### Handle a logout started by the IdP [saml-no-kibana-slo-idp-init]

The IdP can also start the Single Logout flow. To handle this, your application must handle the logout URL (`sp.logout`). The query string of the URL that the IdP redirects the user to contains a SAML logout request. Pass that query string to {{es}} using the [SAML invalidate API]({{es-apis}}operation/operation-security-saml-invalidate):

```console
POST /_security/saml/invalidate
{
  "query_string" : "SAMLRequest=nZFda4MwFIb%2FiuS%2BmviRpqFaClKQdbvo2g12M2KMraCJ9cRR9utnW4Wyi13sMie873MeznJ1aWrnS3VQGR0j4mLkKC1NUeljjA77zYyhVbIE0dR%2By7fmaHq7U%2BdegXWGpAZ%2B%2F4pR32luBFTAtWgUcCv56%2Fp5y30X87Yz1khTIycdgpUW9kY7WdsC9zxoXTvMvWuVV98YyMnSGH2SYE5pwALBIr9QKiwDGpW0oGVUznGeMyJZKFkQ4jBf5HnhUymjIhzCAL3KNFihbYx8TBYzzGaY7EnIyZwHzCWMfiDnbRIftkSjJr%2BFu0e9v%2B0EgOquRiiZjKpiVFp6j50T4WXoyNJ%2FEWC9fdqc1t%2F1%2B2F3aUpjzhPiXpqMz1%2FHSn4A&SigAlg=http%3A%2F%2Fwww.w3.org%2F2001%2F04%2Fxmldsig-more%23rsa-sha256&Signature=MsAYz2NFdovMG2mXf6TSpu5vlQQyEJAg%2B4KCwBqJTmrb3yGXKUtIgvjqf88eCAK32v3eN8vupjPC8LglYmke1ZnjK0%2FKxzkvSjTVA7mMQe2AQdKbkyC038zzRq%2FYHcjFDE%2Bz0qISwSHZY2NyLePmwU7SexEXnIz37jKC6NMEhus%3D",
  "realm" : "saml1"
}
```

The response includes a `redirect` parameter with a URL at the IdP that contains the SAML logout response. Redirect the user to that URL to complete the logout.
