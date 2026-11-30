---
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/add-image.html
applies_to:
  stack: ga
  serverless: ga
products:
  - id: kibana
---

# Image panels [add-image]

To personalize your dashboards, add your own logos and graphics with the **Image** panel.

::::{important}
Image uploads are limited to 10 MiB.

::::


You can upload images from your computer, select previously uploaded images, or add images from an external link.

1. From your dashboard, open the panel menu.

    ::::{applies-switch}
    :display: list

    :::{applies-item} { serverless: '', stack: ga 9.2+ }
    Select **Add** in the application menu and, if required, **New panel**.
    :::

    :::{applies-item} stack: ga 9.0-9.1
    Select **Add panel** in the application menu.
    :::
    ::::

2. Select **Image**. The **Add image** flyout appears and lets you add and configure the image you want to display.
3. Add your image and configure the settings, and then click **Save**.

:::{image} /explore-analyze/images/kibana-dashboard_addImageEditor_8.7.0.png
:alt: Add image editor
:screenshot:
:::

To manage your uploaded image files, go to the **Files** management page using the navigation menu or the [global search field](../../explore-analyze/find-and-organize/find-apps-and-objects.md).

::::{warning}
When you export a dashboard, the uploaded image files are not exported. When importing a dashboard with an image panel, and the image file is unavailable, the image panel displays a `not found` warning. Such panels have to be fixed manually by re-uploading the image using the panel’s image editor.

::::


