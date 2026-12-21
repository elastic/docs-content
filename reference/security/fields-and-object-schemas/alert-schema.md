---
mapped_pages:
  - https://www.elastic.co/guide/en/security/current/alert-schema.html
  - https://www.elastic.co/guide/en/serverless/current/security-alert-schema.html
applies_to:
  stack: all
  serverless:
    security: all
products:
  - id: security
  - id: cloud-serverless
description: "Look up the fields that Elastic Security stores in each detection alert, from the rule that created it to the source event, and find the index alias to query alerts."
---

# Alert schema [alert-schema]

{{elastic-sec}} stores the alerts that detection rules generate in hidden {{es}} indices. To query them, use the `.alerts-security.alerts-<space-id>` [index alias](/solutions/security/detect-and-alert/query-alert-indices.md#alert-index-aliases).

::::{important}

* System indices, such as the alert indices, contain important configuration and internal data; do not change their mappings. Changes can lead to rule execution and alert indexing failures. Use [runtime fields](/solutions/security/get-started/create-runtime-fields-in-elastic-security.md) instead, which allow you to add fields to existing alert and event documents.
* We recommend to NOT to use the `_source` field in alert documents, but rather to use the `fields` option in the search API to programmatically obtain the list of fields used in these documents. Learn more about [retrieving selected fields from a search](elasticsearch://reference/elasticsearch/rest-apis/retrieve-selected-fields.md).
::::


::::{note}
The non-ECS fields listed below are beta and subject to change.
::::


| Alert field | Description |
| --- | --- |
| [`@timestamp`](ecs://reference/ecs-base.md#field-timestamp) | ECS field, represents the time when the alert was created or most recently updated. |
| [`message`](ecs://reference/ecs-base.md#field-message) | ECS field copied from the source document, if present, for custom query and indicator match rules. |
| [`tags`](ecs://reference/ecs-base.md#field-tags) | ECS field copied from the source document, if present, for custom query and indicator match rules. |
| [`labels`](ecs://reference/ecs-base.md#field-labels) | ECS field copied from the source document, if present, for custom query and indicator match rules. |
| [`ecs.version`](ecs://reference/ecs-ecs.md#field-ecs-version) | ECS mapping version of the alert. |
| [`event.kind`](ecs://reference/ecs-allowed-values-event-kind.md) | ECS field, always `signal` for alert documents. |
| [`event.category`](ecs://reference/ecs-allowed-values-event-category.md) | ECS field, copied from the source document, if present, for custom query and indicator match rules. |
| [`event.type`](ecs://reference/ecs-allowed-values-event-type.md) | ECS field, copied from the source document, if present, for custom query and indicator match rules. |
| [`event.outcome`](ecs://reference/ecs-allowed-values-event-outcome.md) | ECS field, copied from the source document, if present, for custom query and indicator match rules. |
| [`agent.*`](ecs://reference/ecs-agent.md) | ECS `agent.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`client.*`](ecs://reference/ecs-client.md) | ECS `client.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`cloud.*`](ecs://reference/ecs-cloud.md) | ECS `cloud.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`container.*`](ecs://reference/ecs-container.md) | ECS `container.* fields` copied from the source document, if present, for custom query and indicator match rules. |
| [`destination.*`](ecs://reference/ecs-destination.md) | ECS `destination.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`dll.*`](ecs://reference/ecs-dll.md) | ECS `dll.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`dns.*`](ecs://reference/ecs-dns.md) | ECS `dns.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`error.*`](ecs://reference/ecs-error.md) | ECS `error.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`event.*`](ecs://reference/ecs-event.md) | ECS `event.*` fields copied from the source document, if present, for custom query and indicator match rules.<br>**Note:** categorization fields (`event.kind`, `event.category`, `event.type`, `event.outcome`) are listed separately. |
| [`file.*`](ecs://reference/ecs-file.md) | ECS `file.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`group.*`](ecs://reference/ecs-group.md) | ECS `group.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`host.*`](ecs://reference/ecs-host.md) | ECS `host.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`http.*`](ecs://reference/ecs-http.md) | ECS `http.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`log.*`](ecs://reference/ecs-log.md) | ECS `log.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`network.*`](ecs://reference/ecs-network.md) | ECS `network.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`observer.*`](ecs://reference/ecs-observer.md) | ECS `observer.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`orchestrator.*`](ecs://reference/ecs-orchestrator.md) | ECS `orchestrator.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`organization.*`](ecs://reference/ecs-organization.md) | ECS `organization.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`package.*`](ecs://reference/ecs-package.md) | ECS `package.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`process.*`](ecs://reference/ecs-process.md) | ECS `process.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`registry.*`](ecs://reference/ecs-registry.md) | ECS `registry.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`related.*`](ecs://reference/ecs-related.md) | ECS `related.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`rule.*`](ecs://reference/ecs-rule.md) | ECS `rule.*` fields copied from the source document, if present, for custom query and indicator match rules.<br>**Note:** These fields are not related to the detection rule that generated the alert. |
| [`server.*`](ecs://reference/ecs-server.md) | ECS `server.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`service.*`](ecs://reference/ecs-service.md) | ECS `service.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`source.*`](ecs://reference/ecs-source.md) | ECS `source.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`span.*`](ecs://reference/ecs-tracing.md#field-span-id) | ECS `span.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`threat.*`](ecs://reference/ecs-threat.md) | ECS `threat.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`tls.*`](ecs://reference/ecs-tls.md) | ECS `tls.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`trace.*`](ecs://reference/ecs-tracing.md) | ECS `trace.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`transaction.*`](ecs://reference/ecs-tracing.md#field-transaction-id) | ECS `transaction.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`url.*`](ecs://reference/ecs-url.md) | ECS `url.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`user.*`](ecs://reference/ecs-user.md) | ECS `user.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`user_agent.*`](ecs://reference/ecs-user_agent.md) | ECS `user_agent.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| [`vulnerability.*`](ecs://reference/ecs-vulnerability.md) | ECS `vulnerability.*` fields copied from the source document, if present, for custom query and indicator match rules. |
| `kibana.alert.ancestors.*` | Type: object |
| `kibana.alert.depth` | Type: Long |
| `kibana.alert.new_terms` | The value of the new term that generated this alert.<br>Type: keyword |
| `kibana.alert.original_data_stream.*` {applies_to}`stack: ga 9.1`| Data stream information copied from the original source event, including `dataset`, `namespace`, and `type` fields.<br>Type: object |
| `kibana.alert.original_event.*` | Event information copied from the original source event.<br>Type: object |
| `kibana.alert.original_time` | The value copied from the source event (`@timestamp`). On an EQL sequence alert, this is when the rule created the alert. Refer to [](/solutions/security/detect-and-alert/triage-eql-alerts.md).<br>Type: date |
| `kibana.alert.reason` | Type: keyword |
| `kibana.alert.rule.author` | The value of the `author` who created the rule. Refer to [configure advanced rule settings](/solutions/security/detect-and-alert/common-rule-settings.md#rule-ui-advanced-params).<br>Type: keyword |
| `kibana.alert.building_block_type` | The value of `building_block_type` from the rule that generated this alert. Refer to [configure advanced rule settings](/solutions/security/detect-and-alert/common-rule-settings.md#rule-ui-advanced-params).<br>Type: keyword |
| `kibana.alert.rule.created_at` | The value of `created.at` from the rule that generated this alert.<br>Type: date |
| `kibana.alert.rule.created_by` | Type: keyword |
| `kibana.alert.rule.description` | Type: keyword |
| `kibana.alert.rule.enabled` | Type: keyword |
| `kibana.alert.rule.false_positives` | The rule's **False positive examples**. Refer to [configure advanced rule settings](/solutions/security/detect-and-alert/common-rule-settings.md#rule-ui-advanced-params).<br>Type: keyword |
| `kibana.alert.rule.from` | Type: keyword |
| `kibana.alert.rule.uuid` | Type: keyword |
| `kibana.alert.rule.immutable` | Type: keyword |
| `kibana.alert.rule.interval` | Type: keyword |
| `kibana.alert.rule.license` | Type: keyword |
| `kibana.alert.rule.max_signals` | Type: long |
| `kibana.alert.rule.name` | The name of the rule that generated this alert. If the rule sets a **Rule name override**, this field holds the value of the override field from the source event instead. Refer to [configure advanced rule settings](/solutions/security/detect-and-alert/common-rule-settings.md#rule-ui-advanced-params).<br>Type: keyword |
| `kibana.alert.rule.note` | The rule's **Investigation guide**, in Markdown.<br>Type: keyword |
| `kibana.alert.rule.references` | Type: keyword |
| `kibana.alert.risk_score` | Type: float |
| `kibana.alert.rule.rule_id` | Type: keyword |
| `kibana.alert.rule.rule_name_override` | Type: keyword |
| `kibana.alert.severity` | Alert severity, populated by the `rule_type` at alert creation. Must have a value of `low`, `medium`, `high`, `critical`.<br>Type: keyword |
| `kibana.alert.rule.tags` | Type: keyword |
| `kibana.alert.rule.threat.*` | Type: object |
| `kibana.alert.rule.timeline_id` | Type: keyword |
| `kibana.alert.rule.timeline_title` | Type: keyword |
| `kibana.alert.rule.timestamp_override` | Type: keyword |
| `kibana.alert.rule.to` | Type: keyword |
| `kibana.alert.rule.type` | Type: keyword |
| `kibana.alert.rule.updated_at` | Type: date |
| `kibana.alert.rule.updated_by` | Type: keyword |
| `kibana.alert.rule.version` | A number that represents a rule’s version.<br>Type: keyword |
| `kibana.alert.rule.revision` | A number that gets incremented each time you edit a rule.<br>Type: long |
|`kibana.alert.workflow_status` | Type: keyword |
|`kibana.alert.workflow_status_updated_at` | The timestamp of when the alert’s status was last updated.<br>Type: date |
| `kibana.alert.threshold_result.*` | Type: object |
| `kibana.alert.group.id` | Links an EQL sequence alert to its building block alerts, which all have the same value.<br>Type: keyword |
| `kibana.alert.group.index` | The position of a building block alert's event in its EQL sequence, starting from `0`.<br>Type: integer |
| `kibana.alert.rule.parameters.index` | Type: flattened |
| `kibana.alert.rule.parameters.language` | Type: flattened |
| `kibana.alert.rule.parameters.query` | Type: flattened |
| `kibana.alert.rule.parameters.risk_score_mapping` | Type: flattened |
| `kibana.alert.rule.parameters.saved_id` | Type: flattened |
| `kibana.alert.rule.parameters.severity_mapping` | Type: flattened |
| `kibana.alert.rule.parameters.threat_filters` | Type: flattened |
| `kibana.alert.rule.parameters.threat_index` | Names of the indicator indices.<br>Type: flattened |
| `kibana.alert.rule.parameters.threat_indicator_path` | Type: flattened |
| `kibana.alert.rule.parameters.threat_language` | Type: flattened |
| `kibana.alert.rule.parameters.threat_mapping.*` | Controls which fields will be compared in the indicator and source documents.<br>Type: flattened |
| `kibana.alert.rule.parameters.threat_query` | Type: flattened |
| `kibana.alert.rule.parameters.threshold.*` | Type: flattened |
| `kibana.space_ids` | Space ID(s) of the {{kib}} space where the rule that created this alert runs.<br>Type: keyword |
| `kibana.cps_scope.expression` {applies_to}`serverless: ga` {applies_to}`stack: unavailable` | The [{{cps}}](/explore-analyze/cross-project-search.md) scope that was in effect when the detection rule generated this alert. Present only when the rule ran with {{cps}} enabled.<br>Type: keyword |
| `kibana.cps_scope.linked_projects` {applies_to}`serverless: ga` {applies_to}`stack: unavailable` | The linked projects that were in scope when this alert was generated. Each entry includes `id`, `alias`, `type`, and `organization`. Present only when the rule ran with {{cps}} enabled.<br>Type: flattened |
| `kibana.alert.rule.consumer` | Type: keyword |
| `kibana.alert.status` | Type: keyword |
| `kibana.alert.rule.category` | Type: keyword |
| `kibana.alert.rule.execution.uuid` | Type: keyword |
| `kibana.alert.rule.producer` | Type: keyword |
| `kibana.alert.rule.rule_type_id` | Type: keyword |
| `kibana.alert.suppression.terms.field` | The fields used to group alerts for suppression.<br>Type:	keyword |
| `kibana.alert.suppression.terms.value` | The values in the suppression fields.<br>Type: keyword |
| `kibana.alert.suppression.start` | The timestamp of the first document in the suppression group.<br>Type: date |
| `kibana.alert.suppression.end` | The timestamp of the last document in the suppression group.<br>Type: date |
| `kibana.alert.suppression.docs_count` | The number of suppressed alerts.<br>Type: long |
| `kibana.alert.url` | The shareable URL for the alert.<br>**Note:** This field appears only if you’ve set the [`server.publicBaseUrl`](kibana://reference/configuration-reference/general-settings.md#server-publicbaseurl) configuration setting in the [`kibana.yml`](/deploy-manage/stack-settings.md) file.<br>Type: long |
| `kibana.alert.workflow_tags` | List of tags added to an alert.<br><br>This field can contain an array of values, for example: `["False Positive", "production"]`<br><br>Type: keyword<br> |
| `kibana.alert.workflow_assignee_ids` | List of users assigned to an alert.<br><br>An array of unique identifiers (UIDs) for user profiles, for example: `["u_1-0CcWliOCQ9T2MrK5YDjhpxZ_AcxPKt3pwaICcnAUY_0, u_2-0CcWliOCQ9T2MrK5YDjhpxZ_AcxPKt3pwaICcnAUY_1"]`<br><br>UIDs are linked to user profiles that are automatically created when users first log into a deployment. These profiles contain names, emails, profile avatars, and other user settings.<br><br>Type: string[]<br> |
| `kibana.alert.intended_timestamp` | Shows the alert’s estimated timestamp, had the alert been created when the source event initially occurred. The value in this field is determined by the way the rule was run:<br><br>- **Scheduled run**: Alerts created by scheduled runs have the same timestamp as the `@timestamp` field, which shows when the alert was created.<br>- **Manual run**: Alerts created by manual runs have a timestamp that falls within the time range specified for the manual run. For example, if you set a rule to manually run on event data from `10/01/2024 05:00 PM` to `10/07/2024 05:00 PM`, the `kibana.alert.intended_timestamp` value will be a date and time within that range.<br><br>Type: date<br> |
| `kibana.alert.rule.execution.type` | Shows if an alert was created by a manual run or a scheduled run. The value can be `manual` or `scheduled`.<br><br>Type: keyword<br> |
