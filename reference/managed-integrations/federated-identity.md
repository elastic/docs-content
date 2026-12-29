---
navigation_title: Federated identity authentication
description: Use federated identity authentication to connect Elastic Managed integrations to AWS, Azure, and Google Cloud without long-lived credentials.
applies_to:
  stack: preview 9.2+
  serverless:
    security: preview
products:
  - id: fleet
  - id: observability
  - id: security
  - id: cloud-serverless
  - id: cloud-hosted
---

# Authenticate {{managed-integrations}} using a federated identity

Federated identity authentication lets {{managed-integrations}} connect to your {{aws}}, Azure, or {{gcp}} account without long-lived credentials such as access keys, client secrets, or service account keys. You create an identity in your cloud account (an IAM role on {{aws}}, a managed identity on Azure, or a service account on {{gcp}}) that trusts Elastic, and Elastic uses it to get short-lived credentials when it collects data.

The integrations that support federated identity depend on your cloud provider, deployment type, and version. For details, refer to [Integrations that support federated identity authentication](#federated-identity-supported-integrations).

{{managed-integrations}}, and therefore federated identities, are available on {{ech}} deployments and {{serverless-full}} projects.

:::{note}
:applies_to: stack: preview 9.2-9.3

In {{stack}} versions 9.2 and 9.3, federated identities are called cloud connectors, and appear in the {{kib}} UI as **Cloud Connectors**.
:::

## Integrations that support federated identity authentication [federated-identity-supported-integrations]

You can use federated identity authentication with these {{managed-integrations}}:

- {applies_to}`serverless: { security: preview }` {applies_to}`stack: preview 9.2+` **Cloud Security Posture Management (CSPM)** and **Cloud Asset Discovery** on {{aws}} and Azure. For deployment instructions, refer to:
  - Cloud Asset Discovery: [Asset Discovery on Azure](/solutions/security/cloud/asset-disc-azure.md); [Asset Discovery on AWS](/solutions/security/cloud/asset-disc-aws.md)
  - CSPM: [CSPM on Azure](/solutions/security/cloud/get-started-with-cspm-for-azure.md); [CSPM on AWS](/solutions/security/cloud/get-started-with-cspm-for-aws.md)

  {applies_to}`serverless: { security: preview }` {applies_to}`stack: preview 9.4+` CSPM and Cloud Asset Discovery also support federated identity on {{gcp}}.
- {applies_to}`serverless: { security: preview }` **{{aws}} integrations** that offer the **Identity Federation** setup option: [AWS](integration-docs://reference/aws.md), [Amazon Bedrock](integration-docs://reference/aws_bedrock.md), [Amazon Bedrock AgentCore](integration-docs://reference/aws_bedrock_agentcore.md), [Amazon MQ](integration-docs://reference/aws_mq.md), [AWS Security Hub](integration-docs://reference/aws_securityhub.md), and [Custom AWS Logs](integration-docs://reference/aws_logs.md). To set one up, refer to [Set up federated identity for an AWS integration](#federated-identity-aws-setup).

  In the [AWS](integration-docs://reference/aws.md) integration, federated identity works with most, but not all, data streams. For example, it isn’t available for AWS CloudTrail, Amazon VPC Flow Logs, or AWS WAF. Check the integration’s documentation for the data streams you need.

::::{important}
:applies_to: stack: preview =9.2
In this version, to use cloud connector authentication for CSPM or Cloud Asset Discovery on AWS, your {{kib}} instance must be hosted on AWS. In other words, you must choose AWS hosting during {{kib}} setup. This is no longer required in later versions.
::::

## Set up federated identity for an AWS integration [federated-identity-aws-setup]

```{applies_to}
serverless:
  security: preview
```

Use these steps for the {{aws}} integrations listed in [Integrations that support federated identity authentication](#federated-identity-supported-integrations). For CSPM and Cloud Asset Discovery, follow the deployment instructions for those integrations instead.

### How it works [federated-identity-aws-how-it-works]

When you create a federated identity, {{kib}} opens an AWS CloudFormation template in the AWS console with the stack parameters that identify your Elastic organization and your deployment or project already filled in. The stack creates:

- An IAM OpenID Connect (OIDC) identity provider for Elastic, if your AWS account doesn't have one yet. Every stack in the account that uses the same provider shares it.
- A Lambda function, with its execution role and a CloudWatch log group, that checks whether your account already has the OIDC provider and creates it if needed.
- An IAM role that only your deployment or project can assume.
- IAM policies that grant the role the permissions required by the integrations you enabled.

Because the role can only be assumed by the deployment or project it was created for, you can reuse a federated identity across integrations in the same deployment or project, but not across deployments or projects. When you add an integration that needs more permissions, you update the stack to add them. For details, refer to [Update a federated identity's CloudFormation stack](#federated-identity-aws-update).

### Before you begin [federated-identity-aws-prerequisites]

To set up federated identity authentication for an {{aws}} integration, you need:

- An {{sec-serverless}} project hosted on {{aws}}.
- The latest version of the integration you're setting up.
- Administrator access to the {{aws}} account you want to onboard.

### Create or select a federated identity [federated-identity-aws-steps]

1. In {{kib}}, go to **{{integrations}}** and start adding the integration as an {{managed-integration}}, as described in [Enable an {{managed-integration}}](/reference/managed-integrations/enable-managed-integration.md). Make sure you select the **Elastic Managed Integration** under the **Deployment** step.
2. Under **Setup Access**, for **Preferred method**, select **Identity Federation**.
3. Create a new federated identity or reuse an existing one:

   - To create a new identity, on the **New Identity** tab:
     1. Enter a **Federated Identity Name**.
     2. Select **Launch CloudFormation**. The {{aws}} CloudFormation console opens with the stack parameters filled in.
     3. Sign in as an administrator to the {{aws}} account you want to onboard. Optionally, change the region you want to deploy the stack to.
     4. Enter a **Stack name**. Don't change the parameters that {{kib}} filled in.
     5. Select the checkbox that acknowledges that AWS CloudFormation might create IAM resources, then select **Create stack**.
     6. Return to {{kib}}. When the stack is created, it reports back to {{kib}}, and the new identity is created and selected for you.

     If the stack can't report back to {{kib}}, expand **Create stack manually** and follow the steps there, then select **Create Identity**.
   - To reuse an identity, select the **Existing Identity** tab, then select the identity from the **Federated Identity Name** list. If the identity doesn't have the permissions the integrations you're setting up need, update its stack as described in [Update a federated identity's CloudFormation stack](#federated-identity-aws-update).

4. Configure the rest of the integration, then save it.

### Update a federated identity's CloudFormation stack [federated-identity-aws-update]

An identity's IAM role only has the permissions for the integrations it was set up for. A callout that says the stack needs an update appears when:

- You select an identity on the **Existing Identity** tab that doesn't have the permissions the integrations need.
- You edit an integration that uses a federated identity and turn on inputs that need more permissions.

You can't save the integration until you launch the stack update. If you edit an integration without changing its identity or inputs, a **CloudFormation stack update available** callout appears instead. You can save, but data collection for the affected inputs can fail until you update the stack.

When Elastic updates the IAM role template, a **CloudFormation stack upgrade available** callout appears in the identity's details. To open them, on the **Existing Identity** tab, click the **Edit** icon {icon}`pencil` next to the identity.

To update the stack:

1. In the callout, select **Update CloudFormation stack**. The {{aws}} CloudFormation console opens the stack update with the new template.

   If the identity has no stack ARN on record, the callout asks you to add it first. Paste the stack's `StackId` output value into **Deployment ID** in the identity's details.
2. Go through the update steps in the {{aws}} console, then select **Submit**.
3. Return to {{kib}}. When the stack update completes, the stack reports back and {{kib}} shows **CloudFormation stack updated**.
4. Save the integration. Data from the newly enabled inputs starts arriving after the stack update completes.

## Federated identity names

```{applies_to}
stack: preview 9.3+
serverless:
  security: preview
```

Federated identity names help you keep track of each identity's purpose and reuse it appropriately. For example, you could name two AWS identities `aws-prod` and `aws-testing`.

When you create a new federated identity you must name it:

- {applies_to}`serverless: { security: preview }` {applies_to}`stack: preview 9.4+` Enter the name in the **Federated Identity Name** field. When you're deploying an integration, select the **Existing Identity** tab to reuse an existing identity by name.
- {applies_to}`stack: preview =9.3` Enter the name in the **Cloud Connector Name** field. When you're deploying an integration, if you select **Existing Connection**, a dropdown menu with the names of existing cloud connectors appears.

To rename a federated identity, go to the tab that lists existing identities and click the **Edit** icon {icon}`pencil` next to the identity's name, then enter a new name.

Because names were introduced with {{stack}} version 9.3, federated identities created in earlier versions are named automatically:

  - AWS federated identities use their role ARN as the name.
  - Azure federated identities use their cloud connector ID as the name.
