---
description: Switch between Kibana spaces from the global header. Control whether Kibana opens your last selected space when you log in, or shows the space selector.
applies_to:
  stack: ga
  serverless: ga
products:
  - id: kibana
  - id: cloud-serverless
type: how-to
---

# Select and switch Kibana spaces

Switch between the spaces your roles allow. Switching spaces does not change your permissions.

You can also set whether {{kib}} opens your last space when you log in.

## Before you begin

You can open only the spaces that your roles grant access to.

## Switch spaces

1. Open the space selector from the [global header](/explore-analyze/find-and-organize/kibana-interface.md#global-header). Where you find it depends on your deployment type and version:

   ::::{applies-switch}
   :display: list

   :::{applies-item} serverless: ga
   Select the name of your project in the global header, then select your current space to open **My spaces**.
   :::

   :::{applies-item} stack: ga 9.6+
   In spaces that use a solution view, select the name of your deployment in the global header, then select your current space to open **My spaces**. When the global header shows the name of your current space instead of a deployment name, selecting it opens **My spaces** directly.
   :::
   ::::

   * In all other cases, select the avatar of your current space in the global header to open the **Spaces** menu.

   :::{image} /deploy-manage/images/kibana-change-space.png
   :alt: The My spaces menu in the global header
   :screenshot:
   :width: 50%
   :::

2. Select the space you want to open.

The selected space opens.

## Understand what happens when you log in

If you can access only one space, {{kib}} opens it.

If you can access more than one space, {{kib}} does one of the following:

::::::{applies-switch}
:display: list

:::{applies-item} { serverless: ga, stack: ga 9.6+ }
{{kib}} can remember the space you last used and open it. If {{kib}} has no remembered space, or you no longer have access to it, {{kib}} asks you to select a space. A direct link to a {{kib}} app or object opens that destination. It does not send you to the remembered space.
:::

:::::{applies-item} stack: ga =9.5
The behavior depends on your deployment type:

::::{applies-switch}
:display: list

:::{applies-item} { self: '', ece: '', eck: '' }
{{kib}} can remember the space you last used and open it. If {{kib}} has no remembered space, or you no longer have access to it, {{kib}} asks you to select a space. A direct link to a {{kib}} app or object opens that destination. It does not send you to the remembered space.
:::

:::{applies-item} { ech: '' }
{{kib}} asks you to select a space. It does not persist your last space. The **Spaces preferences** user menu item is not available.
:::
::::
:::::

:::{applies-item} stack: ga 9.0-9.4
{{kib}} asks you to select a space.
:::
::::::

## Change whether Kibana remembers your last space [remember-last-selected-space]
```{applies_to}
stack: ga 9.5+
serverless: ga
```

:::::{admonition} Requirements
This preference is available on:

::::{applies-switch}
:display: list

:::{applies-item} stack: ga serverless
{{serverless-full}} projects
:::

:::{applies-item} stack: ga 9.6+
Self-managed deployments, {{ece}}, {{eck}}, and {{ech}}
:::

:::{applies-item} stack: { version: 'ga =9.5', deployment: 'self, ece, eck' }
Self-managed deployments, {{ece}}, and {{eck}}. It is not available on {{ech}}.
:::
::::
:::::

This personal preference is on by default. It controls whether {{kib}} opens your last space when you log in.

1. Open the user menu from the header.

2. Open the space preference settings. The menu item depends on how you sign in:

   * If you sign in with your {{ecloud}} account, select **Spaces preferences**.
   * If you sign in any other way, for example with a username and password or on a self-managed deployment, select **Edit profile**.

3. Turn **Remember last selected space** on or off.

4. Save your changes.

The next time you log in, {{kib}} follows this preference. If the preference is off and you can access more than one space, {{kib}} shows the space selector.

## Related pages

- [](/explore-analyze/find-and-organize/personal-preferences.md)
- [Spaces](/deploy-manage/manage-spaces.md)
- [The {{kib}} interface](/explore-analyze/find-and-organize/kibana-interface.md)
