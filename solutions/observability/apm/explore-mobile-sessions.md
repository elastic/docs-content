---
mapped_pages:
  - https://www.elastic.co/guide/en/observability/current/apm-mobile-session-explorer.html
applies_to:
  stack: ga
products:
  - id: observability
  - id: apm
---

# Explore mobile sessions with Discover [apm-mobile-session-explorer]

Elastic Mobile APM provides session tracking by attaching a `session.id`, a guid, to every span and event. This allows for the recall of the activities of a specific user during a specific period of time. The best way recall these data points is using [Discover](/explore-analyze/discover/document-explorer.md). This guide will explain how to do that.

## Viewing sessions with Discover [viewing-sessions-with-discover]

The first step is to find the relevant `session.id`. In this example, we’ll walk through investigating a crash. Since all events and spans have `session.id` attributes, a crash is no different.

The steps to follow are:

* Copy the `session.id` from the relevant document.
* Open Discover and set the time range to include the session.
* In {{esql}} mode, use the copied `session.id` to find the spans and events for that session, oldest first.

  ```esql
  FROM traces-apm*,logs-apm*,apm-*,traces-*.otel-*,logs-*.otel-*
  | WHERE session.id == "<copied session ID>"
  | SORT @timestamp
  ```

  If you use custom APM indices, replace the patterns in `FROM` with the ones that contain your spans and events.

* To use classic mode, [switch to it](/explore-analyze/discover/switch-esql-mode.md#revert-to-classic-mode) if Discover opens in {{esql}} mode. Then select the appropriate data view (use `APM` to search all data streams), and set the filter to the copied `session.id`.

Here we can see the `session.id` guid in the metadata viewer in the error detail view:

:::{image} /solutions/images/observability-mobile-session-error-details.png
:alt: Example of session.id in error details
:screenshot:
:::

Copy this value and open the Discover page:

:::{image} /solutions/images/observability-mobile-session-explorer-nav.png
:alt: Example view of navigation to Discover
:screenshot:
:::

In classic mode, set the data view. `APM` selected in the example:

:::{image} /solutions/images/observability-mobile-session-explorer-apm.png
:alt: Example view of Explorer selecting APM data view
:screenshot:
:::

In classic mode, filter using the `session.id`: `session.id: "<copied session id guid>"`:

:::{image} /solutions/images/observability-mobile-session-filter-discover.png
:alt: Filter Explor using session.id
:screenshot:
:::

Explore all the documents associated with that session id including crashes, lifecycle events, network requests, errors, and other custom events!

