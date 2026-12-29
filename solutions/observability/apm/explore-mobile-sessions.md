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

If your mobile app crashes, you can use [**Discover**](/explore-analyze/discover/document-explorer.md) to see what happened before the crash. Elastic Mobile APM assigns a unique ID to each session. Filter by `session.id` to find [spans](spans.md) and events from the same session.

## Viewing sessions with Discover [viewing-sessions-with-discover]

1. Copy the `session.id` from a document in the session you want to investigate. For a crash, you can find this ID in APM.

   1. Open your mobile service and set the time range to include the crash.
   2. Select **Errors & Crashes** → **Crashes** and open the crash group.
   3. In **Error sample**, find the occurrence you want to investigate. Open **Metadata** and copy the value of `session.id`.

   :::{image} /solutions/images/observability-mobile-session-error-details.png
   :alt: Session ID in the metadata for a mobile error
   :screenshot:
   :::

2. Open **Discover** and set the time range to include the session.

   :::{image} /solutions/images/observability-mobile-session-explorer-nav.png
   :alt: Discover in the navigation menu
   :screenshot:
   :::

3. Find the spans and events for the copied session ID.

   - In **{{esql}} mode**, replace `<copied session ID>` with your value. If you use custom APM indices, also replace the patterns in `FROM` with the ones that contain your spans and events. Then run the query to see the earliest records first.

     ```esql
     FROM traces-apm*,logs-apm*,apm-*,traces-*.otel-*,logs-*.otel-*
     | WHERE session.id == "<copied session ID>"
     | SORT @timestamp
     ```

   - To filter with a data view, [switch to **classic mode**](/explore-analyze/discover/switch-esql-mode.md#revert-to-classic-mode) if needed.

     1. Select the **APM** data view to search across your configured APM indices, or select a data view that covers your session.

        :::{image} /solutions/images/observability-mobile-session-explorer-apm.png
        :alt: APM selected as the data view in Discover
        :screenshot:
        :::

     2. In the search bar, enter `session.id: "<copied session ID>"`. Replace the placeholder with your ID and run the search.

        :::{image} /solutions/images/observability-mobile-session-filter-discover.png
        :alt: Mobile session results filtered by session ID in Discover
        :screenshot:
        :::

The results can include crashes, lifecycle events, network requests, errors, and custom events from the same session.
