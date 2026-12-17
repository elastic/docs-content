---
navigation_title: Form triggers
applies_to:
  stack: preview 9.7+
  serverless: unavailable
description: Start a workflow from a hosted web form that people can fill in without a Kibana login. Define the form, publish it, share its link, and read the submitted values.
products:
  - id: kibana
  - id: cloud-hosted
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elastic-stack
---

# Form triggers [workflows-form-triggers]

A form trigger turns a workflow into a hosted web form. {{kib}} builds the form from the fields you define in the trigger and serves it at a secret link. Anyone who has the link can fill in the form and submit it without a {{kib}} login. Each submission starts the workflow as the workflow's [service account](/explore-analyze/workflows/authoring-techniques/run-workflow-as-service-account.md).

Use form triggers to collect requests from people who don't use {{kib}}, for example:

* Report a suspicious email or a lost device to the security team.
* Request access, a data export, or an on-call change that a workflow then routes for review.
* Collect incident details from a status page or a chat channel.

:::{important}
The form link works like a password. Anyone who has it can run the workflow. Before you share a form, read [](/explore-analyze/workflows/triggers/form-trigger-security.md).
:::

## Before you begin [workflows-form-triggers-prerequisites]

* An administrator must turn on workflow forms. On self-managed deployments, add the following setting to `kibana.yml` and restart {{kib}}:

    ```yaml
    workflowsManagement.forms.enabled: true
    ```

* {{kib}} must have an encryption key for saved objects. {{kib}} encrypts the form's secret link with this key. On {{ech}}, the key is set for you. On self-managed deployments, set `xpack.encryptedSavedObjects.encryptionKey`. Refer to [](/deploy-manage/security/secure-saved-objects.md).
* The workflow must [run as a service account](/explore-analyze/workflows/authoring-techniques/run-workflow-as-service-account.md). A form run never uses the privileges of the visitor or of a {{kib}} user. Without a service account, the form doesn't accept submissions. Assigning the account requires the `manage_security` cluster privilege.
* To see a form's status and copy its link, you need the **Execute** [Workflows privilege](/deploy-manage/users-roles/cluster-or-deployment-auth/kibana-privileges.md#kibana-privileges-workflows-subfeatures).
* To rotate the link or turn submissions on and off, you also need the **Manage Forms** sub-feature privilege. The **All** privilege includes it.
* To publish or unpublish a form, you also need the `manage_security` cluster privilege.

## Define a form trigger [workflows-form-triggers-define]

Add a trigger with `type: form` to the workflow. Describe the form fields under `inputs` with JSON Schema: list the fields in `properties` and the mandatory fields in `required`.

```yaml
name: Report a suspicious email
enabled: true
settings:
  run_as: "<service-account-id>"
  concurrency:
    key: "phishing-reports"
    strategy: queue
    max: 2
triggers:
  - type: form
    title: Report a suspicious email
    description: Tell the security team about an email that looks like phishing.
    inputs:
      properties:
        reporter_email:
          type: string
          format: email
          title: Your email address
        subject:
          type: string
          title: Subject of the suspicious email
        details:
          type: string
          title: What looks suspicious?
      required:
        - reporter_email
        - subject
    ui:
      details:
        ui:widget: textarea
        ui:options:
          rows: 5
      ui:submitButtonOptions:
        submitText: Send report
steps:
  - name: log_report
    type: console
    with:
      message: "Report from {{ form.inputs.reporter_email }}: {{ form.inputs.subject }}"
```

Replace `<service-account-id>` with the ID of the service account that runs the workflow.

A workflow can have only one form trigger. You can combine it with other triggers, such as a manual trigger for tests.

### Trigger fields [workflows-form-triggers-fields]

| Field | Required | Description |
|---|---|---|
| `type` | Yes | Set to `form`. |
| `title` | Yes | The heading at the top of the form. Up to 200 characters. |
| `description` | No | Text under the title. Up to 1,000 characters. |
| `inputs` | No | The form fields, as a JSON Schema object with `properties` and `required`. Each field's `title` is its label, and its `description` is the hint under it. |
| `ui` | No | Layout hints for the form. Refer to [Form layout](#workflows-form-triggers-ui). |
| `id` | No | A stable ID for the form. Up to 64 characters. Start with a lowercase letter or digit, then use lowercase letters, digits, `-`, and `_`. Defaults to `default`. If you change the ID, {{kib}} deletes the form and creates a new, unpublished form with a new link. |

The form renders all text as plain text. It doesn't render Markdown or HTML.

### Form layout [workflows-form-triggers-ui]

Use `ui` to change how the form shows its fields. Under `ui`, a key with a field name holds the hints for that field:

| Key | Description |
|---|---|
| `ui:widget` | The control for the field: `text`, `textarea`, `email`, `uri`, `date`, `datetime`, `time`, `updown`, `range`, `radio`, `select`, `checkbox`, `checkboxes`, `toggle`, or `hidden`. |
| `ui:help` | Help text under the field. |
| `ui:placeholder` | Placeholder text in an empty field. |
| `ui:autofocus` | Set to `true` to put the cursor in this field when the form opens. |
| `ui:options` | `rows` sets the height of a `textarea`. `inline` shows radio buttons and checkboxes on one line. |

Two more keys apply to the whole form:

| Key | Description |
|---|---|
| `ui:order` | The order of the fields, as a list of field names. |
| `ui:submitButtonOptions` | `submitText` sets the label of the submit button. The default is **Submit**. |

## Read the submitted values [workflows-form-triggers-read-values]

Steps read the submitted values as `form.inputs.<name>`, where `<name>` is the field name under `inputs.properties`:

```yaml
steps:
  - name: notify_security
    type: console
    with:
      message: |
        New phishing report from {{ form.inputs.reporter_email }}
        Subject: {{ form.inputs.subject }}
        Details: {{ form.inputs.details | default: "none" }}
```

Submitted values are not in `inputs.<name>`. To pass a form value to a [child workflow](/explore-analyze/workflows/steps/composition.md), map it in the step's `inputs`, for example `summary: "{{ form.inputs.subject }}"`.

{{kib}} checks each submission against the field definitions before it starts a run. It rejects values that don't match and drops fields that the form doesn't define. A submitted value that looks like a template, such as `${{ consts.secret }}`, stays literal text: the workflow never evaluates it.

In a form run, `execution.triggeredBy` is `form`.

## Publish the form and share the link [workflows-form-triggers-publish]

When you save a workflow with a form trigger, {{kib}} creates the form. A new form is not published and has no link.

1. Open the workflow and select **Share form**.
2. If the modal shows **This form can't run yet**, fix each listed problem. Refer to [Offline reasons](#workflows-form-triggers-offline-reasons).
3. Select **Publish form**.
4. Copy the link from **Form link**, or select **Open form** to check the form in a new tab.

The link has this format: `https://<kibana-url>/s/<space-id>/forms/<link-id>`. For the default space, the `/s/<space-id>` part is not present.

The badge next to the modal title and in the workflow header shows the form status:

* **Live** (**Form live** in the header): The form accepts submissions.
* **Offline** (**Form offline** in the header): The form is published, but it doesn't accept submissions. Open the modal to see why.
* **Not published**: The form has no link yet.

### What visitors see [workflows-form-triggers-visitor]

The visitor opens the link, fills in the form, and selects the submit button. After a successful submission, the form shows **Your submission was received**. The visitor gets no run ID and can't see the run.

Every form shows a fixed notice: **A user of this Elastic deployment made this form, not Elastic.** and **Do not use it to send passwords or sensitive personal information.** Authors can't hide or change this notice.

If the link is wrong, rotated, or offline, the visitor sees **Form not available**. The page is the same for every reason, so a visitor can't tell whether a form exists.

## Manage a shared form [workflows-form-triggers-manage]

Open the workflow and select **Share form** to change a published form:

* **Accept submissions**: Turn this switch off to stop new submissions. The link stays the same. Turn it back on to accept submissions again.
* **Rotate link**: Select **Rotate** to get a new link. The current link stops working at once. Share the new link again.
* **Unpublish form**: Select **Unpublish** to take the form offline. If you publish it again, the same link works again. If the link leaked, rotate it.

{{kib}} also changes the form when you change the workflow:

* If you save the workflow with errors, {{kib}} unpublishes the form. After you fix the errors, publish the form again. The same link works again.
* If you remove the form trigger, delete the workflow, or move it to another space, {{kib}} deletes the form. Its link stops working for good. If you add a form trigger again, the form gets a new link.

Changes to the workflow apply to the published form when you save them. The form always runs the latest saved version of the workflow.

## Offline reasons [workflows-form-triggers-offline-reasons]

The **Share form** modal shows why a form doesn't accept submissions. Before you publish, it lists the problems that block the form. After you publish, it also shows the other reasons, such as a disabled workflow. Fix the problems that block the form before you publish it.

| Message | Cause | Fix |
|---|---|---|
| Set settings.run_as to a service account, then save the workflow. | The workflow has no `settings.run_as`. | [Assign a service account](/explore-analyze/workflows/authoring-techniques/run-workflow-as-service-account.md#assign-workflow-service-account) and save the workflow. |
| Service accounts are turned off in this deployment. | {{kib}} can't run workflows as service accounts in this deployment. | Ask an administrator. Refer to the [service account prerequisites](/explore-analyze/workflows/authoring-techniques/run-workflow-as-service-account.md#run-workflow-as-service-account-prerequisites). |
| Save the workflow to bind its service account. | `settings.run_as` names an account that the saved workflow isn't assigned to. | Save the workflow. You need the `manage_security` cluster privilege. |
| The service account does not exist. Create it, or change settings.run_as. | The account was deleted. | Create the account, or assign another one, and save the workflow. |
| The service account is disabled. | The account is deactivated. | [Reactivate the account](/deploy-manage/users-roles/cluster-or-deployment-auth/manage-service-accounts-in-kibana.md#disable-service-account), or assign another one. |
| Kibana has no credential for the service account. Ask an administrator. | {{kib}} can't get a credential for the account, for example after someone deleted and recreated it with the same name. | Remove `run_as`, save the workflow, then assign the account again and save. |
| A private workflow can't have a form yet. Make the workflow public. | The workflow is private. | Make the workflow public. |
| Fix the errors in the workflow, then save it. | The saved workflow is not valid. | Fix the errors in the editor and save the workflow. Then publish the form again: saving a workflow with errors unpublishes its form. |
| An administrator must set an encryption key for saved objects. | {{kib}} has no encryption key for saved objects. | Set `xpack.encryptedSavedObjects.encryptionKey`. Refer to [](/deploy-manage/security/secure-saved-objects.md). |
| The workflow is disabled. Enable it to accept submissions. | The workflow is turned off. | Turn on the workflow. |
| An administrator turned off all workflow forms in Advanced settings. | The **Workflow forms** advanced setting is off. | Ask an administrator to turn on the setting. Refer to [Turn off all forms](/explore-analyze/workflows/triggers/form-trigger-security.md#workflows-form-security-kill-switch). |
| The form is offline. Turning it back on keeps the same link. | **Accept submissions** is off. | Turn on **Accept submissions**. |
| The form is not published, so there is no link yet. | The form is unpublished. | Select **Publish form**. |

The form accepts submissions only when no reason applies. Workflows also need an active license that includes them. Refer to [](/explore-analyze/workflows/get-started/setup.md).

## Related pages [workflows-form-triggers-related]

* [](/explore-analyze/workflows/triggers/form-trigger-security.md)
* [](/explore-analyze/workflows/authoring-techniques/run-workflow-as-service-account.md)
* [](/explore-analyze/workflows/authorization.md)
* [Concurrency control](/explore-analyze/workflows/authoring-techniques/settings.md#workflows-settings-concurrency)
