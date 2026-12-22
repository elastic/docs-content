---
navigation_title: Example scenarios
---

# Cumulative docs example scenarios

:::{note}
If you have questions about how to write cumulative documentation while contributing,
reach out to **@elastic/docs** in the related GitHub issue or PR.
:::

Browse common scenarios you might run into as a docs contributor that require different approaches to labeling cumulative docs.

While you can use any of these tools at any stage, the tools and approaches you use for cumulative documentation often differ depending on the maturity and complexity of your documentation. The scenarios below are organized by documentation stage to help you find the right approach for your situation.

:::{note}
Screenshots might not exactly match the example pages linked to.
:::

## Early stage: New features and basics

When you're documenting a new feature or writing new guides or procedures, start with page-level tagging and section-level clarifications.

### Content applies to both stateful and serverless [stateful-serverless]

If an entire page is primarily about using or interacting with both Elastic Stack components and
the Serverless UI, add both the `stack` and `serverless` keys to the `applies_to` in the frontmatter.

#### If released in Serverless, but not yet released in Elastic Stack

:::{include} /contribute-docs/_snippets/stack-serverless-lifecycle-example.md
:::

### Section applicability differs from page-level applicability [page-section-varies]

When a section has different applicability than the applicability indicated at the
page level in the frontmatter, use section-level `applies_to` badges.

#### If labeling serverless versus stateful [page-section-varies-product]

<!--
TO DO: Consider other alternative titles:
* If labeling versioned products or serverless versus stateful.
* If labeling available versus unavailable.
-->

<!--
TO DO: Please make this better
-->
When a documentation set or page is primarily about using a product following its own
versioning schema or some combination of Elastic Stack components and the Serverless UI,
it usually includes content that is meant to be used together (that is, not parallel sections
like in [If labeling deployment modes](#page-section-varies-deployment)), but is only
available in specific versions or either serverless or stateful.

% Contributor experience
In this case, docs contributors should include the following at the page level:

* `stack` with the lowest version that applies to any content (unless it is lower
  than the base version, {{version.stack.base}}, in which case omit the version number altogether).
* `serverless` if applicable.

Then if a section contains content that applies to a different context than what is
defined at the page level, include section-level `applies_to` only with the items
that are different than the page-level `applies_to`.

% Reader experience
The reader should assume that content in a section with a section-level `applies_to`
is applicable to all the contexts included in the page-level `applies_to` unless
explicitly stated.

:::{tip}
**Don’t overload with badges that restate the page-level applicability.**
In content that is primarily about serverless versus stateful, use `unavailable`
if functionality is not available at all in `serverless` or `stack`.
Do not use `unavailable` for specific `stack` versions.
Instead, include the lifecycle and version and the fact that it is not applicable
to other versions will be implied.
:::

% Example
For example, if a whole page is generally applicable to Elastic Stack 9.0.0 and to Serverless, but one specific section isn’t applicable to Serverless. The content on the [Spaces](https://www.elastic.co/docs/deploy-manage/manage-spaces) page is generally applicable to both Serverless and stateful, but one section only applies stateful:

* In the frontmatter, specify that the content on the page applies to both unless otherwise specified.
* In a section-level annotation, specify that the content is `unavailable` in `serverless`.

:::::{tab-set}
::::{tab-item} Image
:::{image} ./images/page-section-varies-product.png
:screenshot:
:alt:
:::
::::
::::{tab-item} Code
````
---
applies_to:
  stack: ga
  serverless: ga
---

# Spaces

[...]

## Configure a space-level landing page [space-landing-page]

```{applies_to}
serverless: unavailable
```

[...]
````
::::
:::::

:::{tip}
Likewise, when the difference is specific to one paragraph or list item, the same rules apply.
The syntax slightly differs so that it stays inline: `` {applies_to}`serverless: unavailable` ``.
:::

#### If labeling deployment modes [page-section-varies-deployment]

<!--
TO DO: Consider other alternative titles:
* If labeling parallel content on a single page.
* If labeling applicable versus not applicable.
-->

<!--
TO DO: Please make this better
-->
When a documentation set or page is primarily about orchestrating, deploying,
or configuring an installation, it usually includes parallel content about multiple
deployment modes (the reader picks one of several sections that is applicable to them).

% Contributor experience
In this case, docs contributors include all the deployment types that are mentioned
throughout the page in the frontmatter `applies_to`, and in each section they include
only the applicable deployment modes using section-level `applies_to`.

% Reader experience
The reader should assume that content in a section with a section-level `applies_to` is
not applicable to any deployment modes that are omitted.

:::{tip}
**Don’t overload with exclusions unless it is necessary.**
In content that is primarily about deployment modes, we do not include `unavailable` badges
for anything in `applies_to` > `deployment`.
:::

% Example
For example, the content on the [Security](https://www.elastic.co/docs/deploy-manage/security) page is generally applicable to all deployment types, but the first section only applies to Elastic Cloud Hosted and Serverless:

* In the frontmatter, specify that the content on the page applies to all deployment types unless otherwise specified.
* In a section-level annotation, specify that the content only applies to `ech` and `serverless`.

:::::{tab-set}
::::{tab-item} Image
:::{image} ./images/page-section-varies-deployment.png
:screenshot:
:alt:
:::
::::
::::{tab-item} Code
````
---
applies_to:
  deployment: all
---

# Security

[...]

## Managed security in Elastic Cloud

```{applies_to}
deployment:
  ech: ga
serverless: ga
```

[...]
````
::::
:::::

:::{tip}
Likewise, when the difference is specific to one paragraph or list item, the same rules apply.
The syntax slightly differs so that it stays inline: `` {applies_to}`ech: ga` {applies_to}`serverless: ga` ``.
:::

### Choosing a primary dimension for your page [primary-dimension]

When your content has requirements that span multiple [dimensions](/contribute-docs/how-to/cumulative-docs/guidelines.md), choose one dimension as the primary for the page-level `applies_to` frontmatter, and document secondary dimension information as requirements, prerequisites, or in tagged sections.

Overview pages that disambiguate which features are available in which contexts can tag keys from more than one dimension at the page level. Refer to [Overview pages and dimensions](/contribute-docs/how-to/cumulative-docs/guidelines.md#overview-pages-and-dimensions).

#### Example: A stack/serverless feature with deployment-specific requirements

For example, a page about a Kibana feature (Stack/Serverless dimension) might have deployment-specific configuration requirements. Use the Stack/Serverless dimension at the page level, and document deployment-specific information in prose or tagged sections:

````markdown
---
applies_to:
  stack: ga
  serverless: ga
---

# Configure Kibana feature

Feature description.

## Prerequisites

* If using ECE, requires ECE 4.0+ or later.

## Configuration

[... main configuration steps ...]

## Deployment-specific settings

```{applies_to}
deployment:
  ech: ga
  ece: ga 4.0+
```

For Elastic Cloud Hosted and Elastic Cloud Enterprise deployments, you must also configure the following setting:

[...]
````

#### Example: A product feature that is only compatible with specific deployments

If a feature in a product like a client library or {{edot}} distribution requires a specific version of the stack, or a specific deployment type, then the page-level applies to should be about the product, and the stack version should be listed as a requirement or prerequisite:

```markdown
---
applies_to:
  product:
    my_product: ga 1.1+
---

# My product feature

The product feature adds functionality. You can use it.

## Prerequisites

* One of the following:
  * A deployment running Elastic Stack 9.0 or later
  * An Elastic Observability Serverless project

## Configuration
...
```

#### Example: A Cloud Connect feature for specific deployment types [primary-dimension-cloud-connect]

A page about connecting a cluster to a Cloud Connect service, such as AutoOps, describes a feature that only users with ECE, ECK, or self-managed deployments can use. The deployment types define who the page is for, so tag the `deployment` keys at the page level. {{ecloud}} is a requirement, so list it as a prerequisite:

```markdown
---
applies_to:
  deployment:
    ece: ga
    eck: ga
    self: ga
---

# Connect your cluster to a Cloud Connect service

The Cloud Connect service adds functionality to your cluster.

## Prerequisites

* An {{ecloud}} account

## Connect your cluster
...
```

#### Example: An overview page that disambiguates a feature [primary-dimension-disambiguation]

An overview page that disambiguates a feature describes the feature and its equivalents in other contexts, and routes readers to the page for their context. For example, the [API keys](https://www.elastic.co/docs/deploy-manage/api-keys) page points readers to the type of API key that applies to them. Tag the keys for each context that the page points to. In this example, you manage and use each type of API key in a different context, so each context needs its own `applies_to` key:

* `cloud`: {{ecloud}} API keys, which you manage in your {{ecloud}} organization and use with the {{ecloud}} APIs.
* `stack`: {{es}} API keys, which you manage and use in a stack-versioned deployment.
* `serverless`: {{serverless-short}} project API keys, which you manage and use in a {{serverless-short}} project.
* `ece`: {{ece}} API keys, which you manage and use on the ECE platform.

:::{tip}
The `cloud` key doesn't replace `ech` or `serverless`. The `cloud` key describes the organization level, while `serverless` is present to describe a different key specific to that deployment type.

```markdown
---
applies_to:
  cloud: ga
  stack: ga
  serverless: ga
  deployment:
    ece: ga
---

# API keys

Different types of API keys are available, depending on what you need to access.

* [Elastic Cloud API keys](...)
* [Elasticsearch API keys](...)
* [Serverless project API keys](...)
* [Elastic Cloud Enterprise API keys](...)
...
```



## Mid-stage: Features evolve and documentation needs updates

As features change over time, you'll need to update your documentation to reflect lifecycle changes, additions, and removals.

### Functionality is added to an unversioned product [unversioned-added]

When functionality is _first added_ to an unversioned product/deployment mode,
how it is labeled depends on if the functionality is in technical preview, beta, or GA.

#### If the section lifecycle is the same as the page level [unversioned-added-same]

For example, on the [Project settings](https://www.elastic.co/docs/deploy-manage/deploy/elastic-cloud/project-settings#obs-serverless-project-features) page we added content about the Observability Logs Essentials feature tier, that was added to Serverless in GA.
Because the page's frontmatter already includes `serverless: ga`, there is no need to label the added content.

However, if the functionality is also applicable to a specific version of a versioned product/deployment mode,
label the content with both versioned and unversioned applicability information.

For example, on the [Lens](https://www.elastic.co/docs/explore-analyze/visualize/lens) page we added information
about a new option that was added to Serverless in GA and the Elastic Stack in GA in 9.1.0.
Even though it is added to Serverless, an unversioned product, in the same lifecycle state as the page-level annotation,
we still include an inline annotation to make it clear that this is not only available in the Elastic Stack.

:::::{tab-set}
::::{tab-item} Image
:::{image} ./images/example-unversioned-added-same-exception.png
:screenshot:
:alt:
:::
::::
::::{tab-item} Code
```
---
applies_to:
  stack: ga
  serverless: ga
---

# Lens [lens]

[...]

##### Tables

**Density** {applies_to}`stack: ga 9.1+` {applies_to}`serverless: ga`
:   Make the table more or less compact. Choose between **Compact**, **Normal** (default), and **Expanded**.
```
::::
:::::

#### If the section lifecycle is different than the page level [unversioned-added-different]

For example, on the [Add variable controls with ES|QL](https://www.elastic.co/docs/explore-analyze/visualize/add-variable-controls) page we added content about new ES|QL controls functionality that was added to Serverless in preview.
Because this is different than the page-level applicability in the frontmatter, `serverless: ga`,
label the content about the new functionality with `serverless: preview`.

:::::{tab-set}
::::{tab-item} Image
:::{image} ./images/example-unversioned-added-different.png
:screenshot:
:alt:
:::
::::
::::{tab-item} Code
````
---
serverless: ga
---

# Add filter controls

[...]

## Add ES|QL controls

```{applies_to}
serverless: preview
```

[...]
````
::::
:::::

### Functionality changes lifecycle state [lifecycle-changed]

When the functionality described in any content changes lifecycle state,
how it is labeled varies by whether the product/deployment mode is versioned or unversioned.

For example, the majority of the content on the [Lens](https://www.elastic.co/docs/explore-analyze/visualize/lens)
page was applicable to both Elastic Stack and to Serverless.
One specific section describes functionality that was in technical preview in Elastic Stack 9.0.0 and
Serverless at the time Elastic Stack 9.0.0 was released.
Then, the functionality became generally available in Elastic Stack in 9.1.0 and shortly before the
Elastic Stack 9.1.0 release in Serverless.

* For Serverless, an unversioned product, update the section label from `serverless: preview` to `serverless: ga`.
  Do _not_ list both lifecycles.
* For Elastic Stack, a versioned product, label the section with both lifecycles: `ga 9.1+` and `preview =9.0`.
  The latest released version is rendered in the badge and other lifecycle/versions is included in the popover attached to the badge.
  Hover over the badge to see the popover.

:::::{tab-set}
::::{tab-item} Image
:::{image} ./images/example-lifecycle-changed.png
:screenshot:
:alt:
:::
::::
::::{tab-item} Code
````
---
applies_to:
  stack: ga
  serverless: ga
---

# Lens [lens]

[...]

##### Assign colors to terms [assign-colors-to-terms]

```{applies_to}
stack: ga 9.1+, preview =9.0
serverless: ga
```

[...]

````
::::
:::::

### Functionality is removed [removed]

When the functionality described in any level of content is removed,
how to handle it varies by which lifecycle it was in before being removed and
whether the product/deployment mode is versioned or unversioned.

#### If a GA or deprecated feature is removed from a versioned product

For example, we removed the `securitySolution:enableVisualizationsInFlyout` setting that was described on the
**Configure advanced settings** page from the Elastic Stack in 9.1.0 and from Serverless around the same time.
Because this functionality is still available before 9.1.0, we need that content to continue to be
available to users on Elastic Stack earlier versions while communicating to users on later versions
that it is no longer available.

:::::{tab-set}
::::{tab-item} Image
:::{image} ./images/example-removed-unversioned-exception.png
:screenshot:
:alt:
:::
::::
::::{tab-item} Code
````
---
applies_to:
  stack: all
  serverless:
    security: all
---

# Configure advanced settings for Elastic Security

[...]

## Access the event analyzer and Session View from the event or alert details flyout [visualizations-in-flyout]

```{applies_to}
stack: removed 9.1
serverless: removed
```

[...]
````
::::
:::::

#### If a beta or technical preview feature is removed [beta-removed]

If the functionality was only ever available in beta or technical preview before being removed,
you can remove the content altogether regardless of whether it is versioned or unversioned.

#### If a feature is removed from an unversioned product

If the functionality was only ever available in an unversioned product or deployment mode,
remove the content altogether.

### Functionality is added to multiple patch versions [multiple-patch]

Sometimes, features and enhancements slip through into patch versions, and the same functionality might be added for the first time to multiple patch versions at the same time.

- **Standard case**: Our docs are aligned with the latest patch of any given minor version. That means that in most cases, we don't need to call out the exact patch version that introduced a change (that's for the release notes).
- **Exceptions**: In rare cases, it can happen that the change is important enough to be explicitly called out in the docs with a precise patch-level information. In that case, you can add a callout and indicate patch-level versions using plain text to explain the change.

For example, on the [HTTP JSON input](https://www.elastic.co/docs/reference/beats/filebeat/filebeat-input-httpjson) page, the `terminate` helper function was added to a 9.0.x and 9.1.x patch version at the same time. Because the new functionality is available in the latest patch of both 9.0.x and 9.1.x, use the earlier version: 9.0.x.

:::::{tab-set}
::::{tab-item} Image
:::{image} ./images/example-multiple-patch.png
:screenshot:
:alt:
:::
::::
::::{tab-item} Code
```markdown
* `terminate`: exits the template without falling back to the default value
  and without causing an error. It takes a single string argument that is
  logged in debug logging. {applies_to}`stack: ga 9.0+`
```
::::
:::::

However, if the exact patch versions are critical for users, keep the badge at the earlier minor version and state the patch versions in plain text.

For example, on the [OpenTelemetry intake API](https://www.elastic.co/docs/solutions/observability/apm/opentelemetry-intake-api) page, the OTLP request size limit was added to a 9.4.x and 9.5.x patch version at the same time. The badge uses the earlier version, 9.4.x, and the text states the exact patch versions.

:::::{tab-set}
::::{tab-item} Image
:::{image} ./images/example-multiple-patch-exception.png
:screenshot:
:alt:
:::
::::
::::{tab-item} Code
```markdown
{applies_to}`stack: ga 9.4+` {{apm-server}} accepts OTLP requests of up to 64 MiB, after decompression when applicable, as recommended in the [OpenTelemetry Protocol (OTLP) specification](https://opentelemetry.io/docs/specs/otlp/). This limit was added in 9.4.9, 9.5.6, and 9.6.0.
```
::::
:::::

## Mature and complex: Documentation with many variations

When your documentation has accumulated many variations across different contexts, you'll need more sophisticated approaches to present the differences clearly.

### Code block content varies [code-block]

Often the content in a code block will vary between situations (versions, deployment types, and so on).
There are a couple possible solutions.

#### Solution A: Use a code callout [code-block-callout]

Using a code callout is the lightest-touch solution, but might not be sufficient in all cases.

**When to use a code callout**:

* The code block and its callouts fit vertically on a typical laptop screen.
  This will reduce the risk of users copying the code snippet without reading the information in the callout.
* Syntax is either added or removed — syntax is not modified.
  It is difficult to communicate that some syntax is needed in more than one situation but varies depending on the situation.
* The code block will not require more than 3 `applies_to`-related callouts.
  At that point, the code becomes more difficult to read and use.

**Best practices**:

* Place the badge at the beginning of the callout.

**Example**: On the [Entity Analytics](https://www.elastic.co/docs/reference/beats/filebeat/filebeat-input-entity-analytics#_configuration_3) page, we added a new option to a code block that was only made available in 9.1.0.

::::{image} ./images/example-code-block-callout.png
:screenshot:
::::

#### Solution B: Use applies switch tabs [code-block-tabs]

**When to use applies switch tabs**: If using a [code callout](#code-block-callout) isn't appropriate.

**Best practices**:

* Try to minimize the number of tabs where possible,
  but do not mix applies switch and `applies_to`-related code callouts.
* Try not to include information surrounding a code block in the tabs.
  Make the tab content as small as possible apart from the procedure itself.

**Example**: On the [Upstream OpenTelemetry Collectors and language SDKs](https://www.elastic.co/docs/solutions/observability/apm/upstream-opentelemetry-collectors-language-sdks#apm-connect-open-telemetry-collector) page, separate tabs show the Serverless and Elastic Stack code blocks. The code sample puts the Serverless tab first, which is the order to write.

::::::{tab-set}
:::::{tab-item} Image
::::{image} images/example-code-block-tabs.png
:screenshot:
::::
:::::

:::::{tab-item} Code

````
Connect your OpenTelemetry Collector instances to Elastic {{observability}}
or {{obs-serverless}} using the OTLP exporter:

::::{applies-switch}
:::{applies-item} serverless: ga

```
[...]
```

:::
:::{applies-item} stack: ga

```
[...]
```

:::
::::
````

:::::
::::::

### Workflows vary [workflow]

When one or more steps in a process differs.

#### Solution A: Use inline `applies_to` [workflow-inline]

Using inline `applies_to` badges to a few line items in an ordered list is the lightest-touch solution,
but might not be sufficient in all cases.

**When to use inline `applies_to`**:

* Workflow steps that vary between situations can be isolated.
* Each step that varies, only varies between 3 or fewer situations (deployment types, versions, and so on).
* There are no more than 3 steps that need to be split into multiple lines with `applies_to` badges.

**Best practices**:

* Follow the [best practices for ordered and unordered lists](badge-placement.md#ordered-and-unordered-lists)
  including the order of items and the placement of labels.

**Example**: Only one item in an ordered list varies between Serverless and stateful.

:::::{tab-set}

::::{tab-item} Image
:::{image} ./images/workflow-inline.png
:screenshot:
:::
::::

::::{tab-item} Code
```md
1. Get started:
    * {applies_to}`serverless: ga` In your {{obs-serverless}} project, go to **Add Data**.
    * {applies_to}`stack: ga` In {{kib}}, go to the **Observability** UI and click **Add Data**.
1. Under **What do you want to monitor?** select **Host**, and then select **Elastic Agent: Logs & Metrics**.
1. Copy the install command.
```
::::
:::::

#### Solution B: Use applies switch tabs [workflow-tabs]

Applies switch tabs are minimally disruptive in many situations.

**When to use applies switch tabs**:

* Using [inline `applies_to` badges](#workflow-inline) isn't appropriate.
* All the tabs fit horizontally on a single row on a typical laptop screen.
  This is usually around a maximum of four tabs.
* The tab with the most content fits vertically on a typical laptop screen.
  This is usually around of 20 lines.

**Best practices**:

* Write alternative tabs newest first.
  Refer to [Newest-first alternatives](guidelines.md#order-alternatives).
* Try to minimize the number of tabs where possible. Try to work around small differences by
  rewording or adding context in prose or in `note` style admonitions.
* Try not to include information surrounding a procedure in the tabs.
  Make the tab content as small as possible apart from the procedure itself.
* Consider breaking up procedures into sets of procedures if only one section differs between contexts.

**Example**: On the [Enable audit logging](/deploy-manage/monitor/stack-audit-logging/enabling-audit-logs.md#enable-audit-logging-procedure) page, we use applies switch tabs to show separate ordered lists outlining the workflow for each deployment type.

::::::{tab-set}

:::::{tab-item} Image
::::{image} ./images/example-workflow-tabs.png
:screenshot:
::::
:::::

:::::{tab-item} Code

```
::::{applies-switch}

:::{applies-item} ech: ga
[...]
:::

:::{applies-item} eck: ga
[...]
:::

:::{applies-item} ece: ga
[...]
:::

:::{applies-item} self: ga
[...]
:::

::::
```

:::::

::::::

#### Solution C: Use sibling pages [workflow-sibling-pages]

Sibling pages are a last resort when no other solutions are appropriate.

**When to use sibling pages**:

* Neither [inline `applies_to` badges](#workflow-inline) or [applies switch tabs](#workflow-tabs) are appropriate.
* The workflow has significant differences across multiple procedures.
* There are chained procedures where not all the procedures are needed for all contexts
  or where the flow across procedures is muddied when versioning context is added.
* The workflow exists in a very complex page that is already heavily using tabs and other tools we use for versioning differences.
  This makes it difficult to add another “layer” of content.
* Product lifecycle state changes like when technical preview or beta transitions to GA.

**Best practices**:

* Use consistent structure and terminology across sibling pages.
* Use redirects when one version becomes the primary approach.

**Example**: We use separate pages for ECH and Serverless billing information:

* [Cloud Hosted deployment billing dimensions](https://elastic.co/docs/deploy-manage/cloud-organization/billing/cloud-hosted-deployment-billing-dimensions)
* [{{serverless-short}} project billing dimensions](https://elastic.co/docs/deploy-manage/cloud-organization/billing/serverless-project-billing-dimensions)

### Screenshots vary [screenshot]

Sometimes the UI differs between versions, deployment types or other conditions.

#### Solution A: Use applies switch tabs [screenshot-tabs]

**When to use applies switch tabs**:

* When the screenshot shows significantly different interfaces or workflows for each product, deployment type, or version.
* When the screenshot represents a specific, interactive action, like clicking a button or navigating a UI that changes meaningfully between contexts.

**Best practices**:

* Keep any explanatory text outside the tab unless it's specific to the screenshot inside.

**Example**:

On the [Update the lifecycle of a data stream](/manage-data/lifecycle/data-stream/tutorial-update-existing-data-stream.md) page, we use applies switch tabs to describe (and show screenshots for) the different user interfaces across versions.

#### Solution B: Add a note [screenshot-note]

In cases where only a small visual detail differs (for example, a button label or icon), it’s often more efficient to add a note rather than creating tabbed screenshots.

**When to use a note**:
* When the screenshot is mostly consistent, but includes minor visual or behavioral differences.
* When adding another screenshot would be redundant or distracting.

**Best practices**:
* Keep notes concise, ideally one sentence.
* Place the note directly after the screenshot.
* Use an `applies_to` badge at the start of the note if relevant.

**Example**: As of the Elastic Stack 9.1.0 release, there are no examples of this approach being used in live docs
except for with images used in workflows.

#### Solution C: Keep the screenshot aligned with the latest version [screenshot-latest]

In cases where the screenshot is rather conceptually demonstrating a capability, it's fine not to version it.

For example, versioning the screenshot on the [Dashboards](https://www.elastic.co/docs/explore-analyze/dashboards) parent page would not add tremendous value unless the capability drastically evolves.

### Multiple adjacent block elements vary [multiple-block]

#### Solution A: Use applies switch tabs [multiple-block-tabs]

**When to use applies switch tabs**:
* When the content is structurally similar but differs in detail — for example, slightly different instructions, outputs, or paths.
* When you want to avoid repeating most of the surrounding content and isolate the difference.

**Best practices**:
* Only include content that varies inside the tab — don’t wrap entire pages or unrelated information.
* Keep tabs short and focused to reduce cognitive load.
* Label tabs clearly and consistently (for example, by version or product).

% TO DO: Add example
% **Example**:
% <image>

#### Solution B: Use headings [multiple-block-headings]

_Work in progress._

% TO DO: Add all sections
% **When to use headings**:
% **Best practices**:
% **Example**:
