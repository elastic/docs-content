---
navigation_title: Elasticsearch API docs
description: "Set up a local Elasticsearch API docs workflow, from environment setup to generating and previewing your changes."
applies_to:
  stack:
  serverless:
---

# Contribute to Elasticsearch API docs locally

## Overview

The Elasticsearch APIs are the foundation of the Elastic Stack and the largest API set we maintain. Because the workflow is complex, we created this quickstart guide to help you get started.

This is a step-by-step local development workflow. While CI runs these steps automatically on PR branches in the `elasticsearch-specification` repo (see [Makefile](https://github.com/elastic/elasticsearch-specification/blob/main/Makefile)), working locally enables you to validate, preview and debug before submitting your changes. For a complete list of available make targets, run `make help`.

For the official Elasticsearch specification contribution guidance, see [`CONTRIBUTING.md`](https://github.com/elastic/elasticsearch-specification/blob/main/CONTRIBUTING.md#contributing-to-the-elasticsearch-specification).

## Quickstart

Follow these steps to contribute to Elasticsearch API docs locally:

:::::{stepper}

::::{step} Clone the specification repo
```shell
git clone https://github.com/elastic/elasticsearch-specification.git
cd elasticsearch-specification
```
:::{warning}
You must [create PRs from a branch](https://github.com/elastic/elasticsearch-specification/blob/main/CONTRIBUTING.md#send-your-pull-request-from-a-branch) in the `elasticsearch-specification` repo, not a fork.
:::
::::

::::{step} Prepare your environment

Run this command to set up your Node.js environment:

```shell
nvm use
```
If you don't have Node.js installed, refer to the [setup guide](https://github.com/elastic/elasticsearch-specification/tree/main?tab=readme-ov-file#prepare-the-environment).
::::

::::{step} Install dependencies
```shell
make setup
```

:::{important}
You should run `make setup` every time you begin work on a contribution, because the `elasticsearch-specification` repository is under active development. This ensures you have the latest dependencies and tools.
:::

::::

::::{step} Make your docs changes
Edit the relevant TypeScript files in the `specification` directory. Use JSDoc comments to describe your API interfaces, following the [guidelines](./guidelines.md). Add or update summaries, descriptions, tags, metadata, links, and examples as needed.
::::

::::{step} Format your changes
```shell
make spec-format-fix
```
Run this command to format your changes according to the standard used in the specification.
::::

::::{step} Open a pull request

Once you're satisfied with your docs changes:
1. Create a pull request from a branch on your local clone
2. Do not include generated files in the PR, including files under `output/` and `docs/examples/languageExamples.json`. CI regenerates these files, and committing them can cause backport jobs to fail.
3. The CI will generate the output and validate your additions
4. Once approved, merge your changes and ensure they are backported to the appropriate branches
::::

:::::

This is everything that is needed to contribute to the spec, as most validation is performed by CI. The CI also deploys a preview of the API Explorer for your pull request. Your changes appear under `/api/elasticsearch/next/` and `/api/elasticsearch-serverless/`.
If you want to check how your changes look before you push them, a few more steps are needed.

## Preview the API Explorer locally

:::::{stepper}
::::{step} Format, generate and validate your changes
```shell
make contrib
```
This command runs multiple steps in sequence:

1. Lints the specification (`lint`)
2. Generates the schema JSON (`generate`) and compiles it (`compile`)
3. Checks the license headers (`license-check`)
4. Formats your code (`spec-format-fix`)
5. Transforms to OpenAPI format for language clients (`transform-to-openapi`)
6. Filters for serverless (`filter-for-serverless`)
7. Lints the OpenAPI documents (`lint-docs`)

:::{note}
Some linter errors at this stage can be false alarms, and are fixed by path consolidation and overlays. You'll need to run `make lint-docs` again later against the docs-specific OpenAPI files.
:::
::::

::::{step} Generate docs-specific OpenAPI files
```shell
make transform-to-openapi-for-docs
```
Generates the OpenAPI files specifically for docs purposes. This step also runs `generate-language-examples` to autogenerate examples for the various language clients and `curl`.

:::{note}
The `transform-to-openapi` command (run by `make contrib`) is used for client libraries and does not generate the JSON schema files needed for docs purposes.
:::
::::

::::{step} Apply overlays

[OpenAPI overlays](https://github.com/OAI/Overlay-Specification?tab=readme-ov-file#overlay-specification) are used to handle publisher-specific requirements or work around rendering limitations. For example, they define the tags with their descriptions and display names, and they add the `info` text.

The overlays are applied with the [BinkyLabs OpenAPI Overlays CLI](https://github.com/BinkyLabs/openapi-overlays-dotnet), so you need the [.NET SDK](https://dotnet.microsoft.com/download) 8 or later. The `make` target installs the pinned version of the tool.

```shell
make overlay-api-explorer
```

This writes `output/openapi/elasticsearch-openapi-docs-api-explorer.json` and `output/openapi/elasticsearch-serverless-openapi-docs-api-explorer.json`. These are the files that the CI publishes for the API Explorer.
::::

::::{step} Lint your docs

Run this command to lint your docs-specific OpenAPI files:
```shell
make lint-docs
```
:::{tip}
You should try to fix all linter warnings and not only errors. Fixing errors alone will not ensure your docs are complete (helpful for users).
:::
::::

::::{step} Preview your changes

Copy the API Explorer files into the `docs/api-preview` folder. Git ignores this folder.

```shell
mkdir -p docs/api-preview
cp output/openapi/elasticsearch-openapi-docs-api-explorer.json docs/api-preview/elasticsearch.json
cp output/openapi/elasticsearch-serverless-openapi-docs-api-explorer.json docs/api-preview/elasticsearch-serverless.json
```

[Install docs-builder](../locally.md), then serve the `docs` folder:

```shell
docs-builder serve --path docs
```

A local spec replaces only the unreleased version of an API. Open `http://localhost:3000/api/elasticsearch/next/` to see your changes to the {{es}} APIs, and `http://localhost:3000/api/elasticsearch-serverless/` for the {{es-serverless}} APIs.

After you preview your changes, make sure files under `output/` and `docs/examples/languageExamples.json` are not included in your pull request. CI regenerates these files.
::::

:::::
