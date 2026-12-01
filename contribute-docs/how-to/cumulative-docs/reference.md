---
description: "Quick reference for the applies_to directive syntax used in cumulative Elastic documentation."
---

# Quick reference

:::{note}
If you have questions about how to write cumulative documentation while contributing,
reach out to **@elastic/docs** in the related GitHub issue or PR. 
:::

The `applies_to` directive uses the following format:

```
<key>: <lifecycle> <version>
```

This page provides minimal reference information on the `applies_to` directive. For more detailed information, refer to [the applies_to syntax guide](https://elastic.github.io/docs-builder/syntax/applies).

## Dimensions

The `applies_to` keys fall into four dimensions:

| Dimension | Values |
| --- | --- |
| Cloud | `cloud` |
| Stack/Serverless | `stack`, `serverless` |
| Deployment | `deployment` (with subkeys: `ece`, `eck`, `ech`, `self`), `serverless` |
| Product | `product` (with subkeys, including those for APM agents, EDOT SDKs, and client libraries) |

Use one dimension at the page level.  `serverless` can appear in both the Stack/Serverless and Deployment dimensions. [Learn more](/contribute-docs/how-to/cumulative-docs/guidelines.md#dimensions).

:::{note}
[Overview pages that disambiguate which features are available in which contexts](/contribute-docs/how-to/cumulative-docs/guidelines.md#overview-pages-and-dimensions) can tag keys from more than one dimension at the page level.
:::

## Key reference

### key

:::{include} /contribute-docs/_snippets/applies_to-key.md
:::

### lifecycle

:::{include} /contribute-docs/_snippets/applies_to-lifecycle.md
:::

### version

:::{include} /contribute-docs/_snippets/applies_to-version.md
:::
