---
navigation_title: Configure settings
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/manage-cases-settings.html
  - https://www.elastic.co/guide/en/security/current/cases-manage-settings.html
  - https://www.elastic.co/guide/en/observability/current/manage-cases-settings.html
  - https://www.elastic.co/guide/en/serverless/current/security-cases-settings.html
  - https://www.elastic.co/guide/en/serverless/current/observability-case-settings.html
applies_to:
  stack: ga
  serverless:
    observability: ga
    security: ga
products:
  - id: kibana
  - id: security
  - id: observability
  - id: cloud-serverless
description: Configure automatic case closure, external connectors, observable extraction and types, and the workflow tags that limit which workflows users see when running a workflow on a case.
---

# Configure case settings [configure-case-settings]

Customize how your team works with cases by configuring automatic case closure, connecting to external systems like Jira or ServiceNow, and defining custom observable types. {applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` For templates and the field library, refer to [Case templates](manage-case-templates.md).

To perform these tasks, you must have [full access](control-case-access.md) to the appropriate case and connector features. Find **Cases** using the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md), then open **Settings**.

## Close cases automatically [case-closures]

If you close cases in your external incident management system, the cases will remain open in {{kib}} until you close them manually.

To close cases when they are sent to an external system, select the option to automatically close cases when pushing a new incident to an external system.

## Configure external connectors [case-connectors]

Connectors let you send cases to external incident management systems. To create and manage connectors, you need the appropriate {{kib}} feature privileges and subscription or project feature tier. Refer to [Control access to cases](control-case-access.md).

### Create a connector [create-connector]

You can create connectors in **{{stack-manage-app}}** → **{{connectors-ui}}** (see [Connectors](/deploy-manage/manage-connectors.md)) or from the case **Settings** page:

1. From the **Incident management system** list, select **Add new connector**.
2. Select the system to send cases to:

    * [{{ibm-r}} connector](kibana://reference/connectors-kibana/resilient-action-type.md)
    * [{{jira}} connector](kibana://reference/connectors-kibana/jira-action-type.md)
    * [{{sn-itsm}} connector](kibana://reference/connectors-kibana/servicenow-action-type.md)
    * [{{sn-sir}} connector](kibana://reference/connectors-kibana/servicenow-sir-action-type.md)
    * [{{swimlane}} connector](kibana://reference/connectors-kibana/swimlane-action-type.md)
    * [{{hive}} connector](kibana://reference/connectors-kibana/thehive-action-type.md)
    * [{{webhook-cm}} connector](kibana://reference/connectors-kibana/cases-webhook-action-type.md)

3. Enter your required settings, then click **Save**.

### Edit a connector [edit-connector]

1. Select the required connector from the incident management system list.
2. Click **Update <connector name>**.
3. Modify the connector fields as needed, then click **Save & close**.

### Set the default connector [default-connector]

Select a connector from the **Incident management system** list to set it as the default for new cases. You can also choose a connector when creating individual cases or in case templates.

### About field mappings [mapped-case-fields]

When you push a case to an external system, case fields are automatically mapped to corresponding fields in that system. For example, the case title maps to the short description in {{sn}} and the summary in {{jira}}. Case tags map to labels in {{jira}}, and comments map to work notes in {{sn}}.

With a {{webhook-cm}} connector, you can map case fields to custom or existing fields.

When you push updates, mapped fields are either overwritten or appended, depending on the field and connector. Retrieving data from external systems is not supported.

## Add custom fields [case-custom-fields]

::::{applies-switch}

:::{applies-item} { stack: ga 9.5+, serverless: ga }

Custom fields are managed in the [field library](create-case-field-library.md) instead of case settings. Existing custom fields become **global fields** in the field library automatically, when you upgrade to {{stack}} 9.5 or when the feature becomes available on {{serverless-short}}. You don't need to take any action.

:::

:::{applies-item} stack: ga 9.0-9.4

You can add optional and required fields for customized case collaboration.

To create a custom field:

1. In the **Custom fields** section, click **Add field**.
2. You must provide a field label and type (text or toggle). You can optionally designate it as a required field and provide a default value.

When you create a custom field, it's added to all new and existing cases. In existing cases, new custom text fields initially have null values.

You can subsequently remove or edit custom fields on the **Settings** page.

:::

::::

## Create templates [case-templates]

Templates let you pre-fill case fields like severity, tags, title, description, and custom fields, so your team can create cases faster and more consistently. When creating a case, you can select a template and use its values or override them. Updating or deleting templates does not affect existing cases.

::::{applies-switch}

:::{applies-item} { stack: ga 9.5+, serverless: ga }

Templates are managed on the **Templates** page instead of case settings. Existing templates are migrated to the new YAML-based format automatically, when you upgrade to {{stack}} 9.5 or when the feature becomes available on {{serverless-short}}. You don't need to take any action. Refer to [Case templates](manage-case-templates.md).

:::

:::{applies-item} stack: ga 9.0-9.4

To create a template:

1. In the **Templates** section, click **Add template**.
2. Provide a template name and case severity.
3. (Optional) Add template tags and a description, values for each case field, and a case connector.

:::

::::

## Set the default for extracting observables [cases-extract-observables-default]
```{applies_to}
serverless:
  security: ga
stack: ga 9.6+
```

The **Extract observables** setting is available only for {{elastic-sec}} cases and requires the appropriate [{{stack}} subscription](https://www.elastic.co/pricing) or [{{serverless-short}} project feature tier](/deploy-manage/deploy/elastic-cloud/project-settings.md).

To set whether new cases in the space extract observables from their attached alerts and events, go to **Cases** → **Settings** and turn **Extract observables** on or off. It's on by default, and changing it affects only the cases you create afterward.

The default applies however you create a case:

* In the case form, the **Extract observables** toggle starts at the default.
* In the Cases API and in [workflow steps that create cases](/explore-analyze/workflows/steps/cases.md), a case follows the default when the request doesn't set `extractObservables`.
* In the Cases action of a detection rule, a case follows the default unless the rule sets the [Auto-extract observables option](kibana://reference/connectors-kibana/cases-action-type.md#cases-connector-configuration).

A case template can set its own value, which takes priority over the space default. A value that you set for the case itself, such as with the **Auto-extract observables** toggle in the **Observables** section of its **Attachments** tab, takes priority over both. For all the ways to turn auto-extraction on or off, refer to [Auto-extract observables](/explore-analyze/cases/attach-objects-to-cases.md#cases-auto-extract-observables).

## Add observable types [cases-observable-types]

::::{admonition} Requirements
Ensure you have the appropriate [{{stack}} subscription](https://www.elastic.co/pricing) or [{{serverless-short}} project feature tier](/deploy-manage/deploy/elastic-cloud/project-settings.md).
::::

In addition to the preset observable types (such as IP addresses and file hashes), you can create up to 10 custom types to match your investigation needs. Custom observable types appear as options when you [add observables to cases](attach-objects-to-cases.md#add-case-observables).

1. In the **Observable types** section, click **Add observable type**.
2. Enter a descriptive label for the observable type, then click **Save**.

You can edit or remove custom observable types from the **Settings** page. Be aware that deleting a custom observable type also deletes all instances of it from your cases.

## Limit which workflows appear in Cases [cases-workflow-tags]

```{applies_to}
stack: ga 9.6+
serverless: ga
```

The **Available workflow tags** section appears only if workflows are turned on and your role has the **Read** [Workflows sub-feature privilege](/deploy-manage/users-roles/cluster-or-deployment-auth/kibana-privileges.md#kibana-privileges-workflows-subfeatures).

To keep the list short when users [run workflows on cases](/explore-analyze/cases/manage-cases.md#run-workflow-from-case), show only workflows with certain tags. Go to **Cases** → **Settings**, then add one or more tags under **Available workflow tags**. You can select tags that existing workflows use or enter new ones.

The list then shows only workflows that have at least one of these tags. Tags must match exactly, including capitalization. With no tags, which is the default, the list shows every enabled workflow.

Tags filter only the list for cases and observables. They don't stop users from running other workflows, for example, with the API, and they don't filter the list for alerts and events.
