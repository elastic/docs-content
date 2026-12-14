---
navigation_title: Anonymization
description: Mask email addresses, IP addresses, host names, and other sensitive values before Kibana sends AI requests to a large language model, and restore matching tokens in the response.
type: how-to
applies_to:
  stack: preview 9.6+
  serverless: preview
products:
  - id: kibana
  - id: elasticsearch
  - id: observability
  - id: security
  - id: cloud-serverless
---

# Anonymize data sent to LLMs [anonymize-ai-requests]

The **Anonymization** page lets you mask sensitive values, such as email addresses, IP addresses, and host names, before {{kib}} sends an AI request to a large language model (LLM). The model receives a token in place of each value, and {{kib}} restores matching tokens in the response.

Masking is configured separately for each [space](/deploy-manage/manage-spaces.md) and is off by default in new spaces.

:::{note}
:applies_to: { stack: preview 9.2-9.5 }
In these versions, anonymization is available through the [`ai:anonymizationSettings`](kibana://reference/advanced-settings.md#ai-anonymization-settings) advanced setting.
:::

## Requirements [anonymize-ai-requests-requirements]

- {applies_to}`stack: preview 9.6+` An [Enterprise license](https://www.elastic.co/subscriptions).
- {applies_to}`serverless: preview` An [{{es}}](/solutions/elasticsearch-solution-project.md), [{{observability}}](/solutions/observability.md), [{{elastic-sec}}](/solutions/security.md), or [vector database](/solutions/vector-database.md) project with a [feature tier](/deploy-manage/deploy/elastic-cloud/project-settings.md) that includes connector access.
- The **All** privilege for **Advanced Settings**, and the **Read** or **All** privilege for **Actions and Connectors**. Refer to [{{kib}} privileges](/deploy-manage/users-roles/cluster-or-deployment-auth/kibana-privileges.md).

If you don't meet these requirements, the page doesn't appear in the navigation. If another user with access turns on masking for the space, it still applies to your AI requests.

## What gets masked [anonymize-ai-requests-scope]

Masking applies to AI features in the space that use {{kib}}'s shared AI integration, with any connector. It applies only when {{kib}} sends text to the model.

When masking is on, the following are masked:

- [{{agent-builder}}](/explore-analyze/ai-features/elastic-agent-builder.md) chat, including attached alerts and tool calls
- [{{observability}} AI Assistant](/solutions/observability/ai/observability-ai-assistant.md)
- [AI steps](/explore-analyze/workflows/steps/ai-steps.md) in workflows that send text to an LLM: `ai.prompt`, `ai.classify`, `ai.summarize`, and `ai.agent`
- [Automatic Migration](/solutions/security/get-started/automatic-migration.md) of detection rules
- Attack Discovery that you run from the UI on an AI Connector

The following are never masked, even when masking is on:

- Requests sent directly to a connector
- Workflow steps that start with `gen-ai.`, `bedrock.`, `gemini.`, or `inference.`: These steps send text to the connector as is. They're deprecated. Use `ai.prompt` instead.
- Attack Discovery on OpenAI, Amazon Bedrock, or Google Gemini connectors
- Scheduled Attack Discovery runs, with any connector
- Data inside a workflow, outside the model call, such as the output of a search step

  For example, a workflow runs a search step and then an `ai.summarize` step. The model receives masked values. The search step output keeps the original host names, IP addresses, and email addresses. So does any later step, such as a case comment or a Slack message. {{kib}} also stores step input and output.

- Data returned to external clients through {{agent-builder}}'s MCP server
- Images, numbers, and booleans
- Field names in structured data, such as tool call arguments: {{kib}} masks values but not names. For example, in `{"jdoe@example.com": 3}`, the key is sent as written. Put sensitive data in values, not in keys.

The {{elastic-sec}} AI Assistant also has separate [field-level anonymization settings](/solutions/security/ai/ai-assistant.md#ai-assistant-anonymization) that control which alert fields are sent to the LLM and which are obfuscated.

## How masking works [anonymize-ai-requests-how]

Each enabled pattern scans text values in the request, including the system prompt, messages, and tool call arguments and responses. Each matched value is replaced with a token made of the entity type and a hash of the value, for example `EMAIL_ee4587b4…`. The same entity type and value always produce the same token, so the model can tell values apart and keep track of them without seeing them.

When the model responds, {{kib}} restores tokens that the model returns unchanged before you see the response, including while it streams. Masked values in tool call arguments are also restored before the tool runs, so tools such as {{esql}} queries run against the real values. Stored conversations keep the original values.

:::{important}
Tokens are pseudonyms, not encryption. When a value comes from a small set, such as an IP address range or a list of user names, someone with access to the token can recover the value by guessing.
:::

## Turn on masking [anonymize-ai-requests-turn-on]

1. Find the **Anonymization** settings page in the navigation menu or use the [global search field](/explore-analyze/find-and-organize/find-apps-and-objects.md).
2. Review the [**Built-in patterns**](#anonymize-ai-requests-built-in) and [**Custom patterns**](#anonymize-ai-requests-custom) tabs and turn on the patterns you want to apply.
3. Turn on **Masking enabled** in the page header. This switch is the same as **Mask PII in AI requests** on the **Settings** tab.

When masking is off, no patterns apply and requests are sent to the model unmasked.

## Configure patterns [anonymize-ai-requests-patterns]

Patterns define which values are masked. You can use the built-in patterns or add your own. You can also test them before you turn on masking.

### Built-in patterns [anonymize-ai-requests-built-in]

Elastic maintains the built-in patterns. You can turn each one on or off, but you can't edit them. In a new space, the following patterns are enabled when you turn on masking:

| Name | Entity type | Enabled in new spaces |
| --- | --- | --- |
| Email addresses | `EMAIL` | Yes |
| IPv4 addresses | `IP` | Yes |
| IPv6 addresses | `IP` | Yes |
| Host and machine names | `HOST_NAME` | Yes |
| Account and login names | `USER_NAME` | No |

The built-in patterns have the following limits:

- **Host and machine names** match only dot-separated names that end in a recognized suffix. Single-label names such as `server01`, and names such as `nas.local` that have only one label before an internal suffix, aren't masked.
- **Account and login names** match only the `DOMAIN\name` form, where the domain is upper case and 2 to 15 characters long. Only the `name` part is masked, so `CORP\jdoe` becomes `CORP\USER_NAME_…`. Lower-case domains, such as `corp\jdoe`, and bare names, such as `jdoe`, aren't masked.
- **IPv4 addresses** also mask four-part version numbers, such as `3.11.4.2`, because they look the same as addresses.
- Some well-known public sites stay readable so that links in responses keep working:
  - These sites and all their subdomains: `github.com`, `githubusercontent.com`, `gitlab.com`, `stackoverflow.com`, `wikipedia.org`, `virustotal.com`, `owasp.org`, and `ss64.com`.
  - These exact hosts only: `attack.mitre.org`, `nvd.nist.gov`, `www.cisa.gov`, `learn.microsoft.com`, `docs.microsoft.com`, `www.microsoft.com`, `elastic.co`, `www.elastic.co`, and `docs.elastic.co`. Other hosts under these domains, such as `corp.mitre.org`, are masked.

To mask values that the built-in patterns miss, such as your own host naming convention, add a custom pattern.

### Add a custom pattern [anonymize-ai-requests-custom]

1. On the **Custom patterns** tab, add a new pattern.
2. Fill in the following fields:
   - **Name**: Shown in the pattern list and in audit records.
   - **Entity type**: Becomes the token prefix, so the model knows what kind of value it is. Choose one of `EMAIL`, `IP`, `URL`, `HOST_NAME`, `USER_NAME`, `CLOUD_ACCOUNT`, `ENTITY_NAME`, `RESOURCE_NAME`, or `RESOURCE_ID`.
   - **Pattern**: A regular expression in RE2 syntax, for example `EMP-\d+`.
   - **Enabled**: Whether the pattern applies when masking is on.
3. Click **Test pattern** to check the pattern against sample input.
4. Click **Save pattern**.

A space supports up to 150 rules, including built-in patterns and any named entity recognition (NER) rules carried over from an earlier version.

Patterns use [RE2 syntax](https://github.com/google/re2/wiki/Syntax), not JavaScript regular expressions:

- Lookahead, lookbehind, and backreferences aren't supported.
- `\uXXXX` escapes aren't supported. Use `\x{00e9}` instead.
- Matching is case-sensitive. Start the pattern with `(?i)` to ignore case.
- `\s` and `\w` match ASCII characters only. Use classes such as `\p{L}` to match letters in any script.

Custom patterns saved in an earlier version that aren't valid RE2 keep working. When you edit one, it shows an error until you rewrite it in RE2 syntax.

### Test your patterns [anonymize-ai-requests-test]

Use the **Pattern tester** tab to check what the model would receive before you turn on masking. Paste JSON or plain text as input, then click **Test pattern**. The output shows what the model receives, and a table lists each value that was masked and its token. The tester doesn't save the input or send it to a model.

The tab doesn't appear if `xpack.aiAnonymizationSettings.patternTester.enabled` is set to `false` in `kibana.yml`.
Testing also requires `xpack.inference.workers.anonymization.enabled` to be `true`.

## Choose what happens when masking can't run [anonymize-ai-requests-on-failure]

A pattern might fail to run, for example because it doesn't compile or it times out. On the **Settings** tab, under **If masking cannot run**, select one of the following:

- **Block the request** (default): If a regular expression can't compile or times out, the request isn't sent to the model.
- **Allow the request through without the patterns that cannot run**: The request continues.

  If a pattern doesn't compile, {{kib}} skips only that pattern, and the other patterns still apply. If the patterns fail while they run, for example because of a timeout, {{kib}} applies none of them. The request is sent unmasked, including values that the built-in patterns would have masked. For example, a request that times out in this mode sends `web-01.corp.local` and `jdoe@example.com` to the model as written.

## Upgrade from an earlier version [anonymize-ai-requests-upgrade]

In earlier versions, anonymization rules were set in the [`ai:anonymizationSettings`](kibana://reference/advanced-settings.md#ai-anonymization-settings) advanced setting. That setting no longer appears on the **Advanced Settings** page. Use the **Anonymization** page instead.

If a space had anonymization rules saved before the upgrade:

- Masking stays on if at least one rule was enabled.
- Built-in patterns are added turned off. Turn on the ones you want.
- NER rules don't appear on the page, but enabled NER rules remain active.
