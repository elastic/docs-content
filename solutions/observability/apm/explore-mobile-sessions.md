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

1. Copy the `session.id` from a document for the session you want to investigate. For example, you can find it in the metadata for a crash.

   :::{image} /solutions/images/observability-mobile-session-error-details.png
   :alt: Session ID in the metadata for a mobile error
   :screenshot:
   :::

2. Open Discover and set the time range to include the session.

   :::{image} /solutions/images/observability-mobile-session-explorer-nav.png
   :alt: Discover in the navigation menu
   :screenshot:
   :::

3. Find the spans and events for the copied session ID.

   - In **{{esql}} mode**, replace `<copied session ID>` with your value and run the query to see the events and spans oldest first.

     ```esql
     FROM traces-apm*,logs-apm*,apm-*,traces-*.otel-*,logs-*.otel-*
     | WHERE session.id == "<copied session ID>"
     | SORT @timestamp
     ```

     If you use custom APM indices, replace the patterns in `FROM` with the ones that contain your spans and events.

   - To filter with a data view, [switch to **classic mode**](/explore-analyze/discover/switch-esql-mode.md#revert-to-classic-mode) if needed.

     1. Select the **APM** data view to search across your configured APM indices, or select a data view that covers your session.

        :::{image} /solutions/images/observability-mobile-session-explorer-apm.png
        :alt: APM selected as the data view in Discover
        :screenshot:
        :::

     2. Filter on the copied ID, for example `session.id: "<copied session ID>"`.

        :::{image} /solutions/images/observability-mobile-session-filter-discover.png
        :alt: Mobile session results filtered by session ID in Discover
        :screenshot:
        :::

The results can include crashes, lifecycle events, network requests, errors, and custom events from the same session.
