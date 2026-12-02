---
navigation_title: Entity analytics requirements
description: Privileges, subscription tiers, roles, and limitations required to use entity risk scoring, asset criticality, the entity store, and watchlists in Elastic Security.
mapped_pages:
  - https://www.elastic.co/guide/en/security/current/ers-requirements.html
  - https://www.elastic.co/guide/en/serverless/current/security-ers-requirements.html
applies_to:
  stack: all
  serverless:
    security: all
products:
  - id: security
  - id: cloud-serverless
---

# Entity analytics requirements

This page covers the requirements and guidelines for using the entity risk scoring, asset criticality, entity store, and watchlist features, as well as their known limitations.

To use these features in {{stack}}, your role must have certain cluster, index, and {{kib}} privileges. In {{serverless-short}}, you need the appropriate user roles or a custom role with the right privileges.

In {{stack}}, these features require a [Platinum subscription](https://www.elastic.co/pricing) or higher. In {{serverless-short}}, they require the Security Analytics Complete [project feature tier](/deploy-manage/deploy/elastic-cloud/project-settings.md).

::::{note}
For the requirements to run {{anomaly-jobs}} and behavioral detection rules, refer to [Machine learning job and rule requirements](/solutions/security/advanced-entity-analytics/machine-learning-job-rule-requirements.md).
::::


## Entity risk scoring [_entity_risk_scoring]

To install or run risk scoring, you need a role with the appropriate [privileges](#_privileges).

:::{tip}
In {{serverless-short}}, the [predefined Security user roles](#ers_roles) already include the necessary privileges.
:::


### Privileges [_privileges]


| Action | Cluster Privileges | Index Privileges | Kibana Privileges |
| --- | --- | --- | --- |
| Install risk scoring | `manage_index_templates`<br> `manage_transform`<br> `manage_ingest_pipelines` | `All` for `risk-score.risk-score-*` | **Read** for the **Security** feature |
| Run risk scoring | `manage_transform` | N/A | **Read** for the **Security** feature |
| {applies_to}`stack: ga 9.4+` {applies_to}`serverless: ga` Preview the risk score results | N/A | `Read` for `.alerts-security.alerts-*` | **Read** for the **Security** feature |
| {applies_to}`stack: ga 9.4+` {applies_to}`serverless: ga` View alert risk contributions in entity details | N/A | N/A | **Read** for the **Security** → **Alerts** feature |
| {applies_to}`stack: ga 9.4+` {applies_to}`serverless: ga` View the **Engine Status** tab | `manage_index_templates`<br>`manage_transform`<br>`manage_ingest_pipelines`<br>`manage_enrich` | `All` for `risk-score.risk-score-*` | **Read** for the **Security** feature |


### Predefined roles [ers_roles]
```yaml {applies_to}
serverless: all
```

| Action | Predefined role |
| --- | --- |
| Install risk scoring | - Platform engineer<br>- Admin |
| Run risk scoring | - Platform engineer<br>- Detections admin<br>- Admin |


### {{es}} resource guidelines [_es_resource_guidelines]
```yaml {applies_to}
stack:
```

Follow these guidelines to ensure clusters have adequate memory to handle data volume:

* With 2GB of Java Virtual Machine (JVM) heap memory, risk scoring can safely process around 44 million documents, or 30 days of risk data with an ingest rate of 1000 documents per minute.
* With 1GB of JVM heap, risk scoring can safely process around 20 million documents, or 30 days of risk data with an ingest rate of around 450 documents per minute.


### Known limitations [_known_limitations]

* Risk scoring uses an internal user role to score all hosts, users, and services, and doesn’t respect privileges applied to custom users or roles. After you turn on risk scoring for a {{kib}} space, all alerts in the space will contribute to host, user, and service risk scores.
* You cannot customize alert data views or risk weights associated with alerts and asset criticality levels.


## Asset criticality [_asset_criticality]

To use asset criticality, you need a role with the appropriate [privileges](#_privileges_2).

:::{tip}
In {{serverless-short}}, the [predefined Security user roles](#ac_roles) already include the necessary privileges.
:::

### Privileges [_privileges_2]

::::{applies-switch}

:::{applies-item} { stack: ga 9.6+, serverless: ga }

| Action | Index privilege |
| --- | --- |
| View asset criticality | `read` for `entities-latest-<space-id>` and `.entities.v2.latest.<space-id>-*` |
| View, assign, unassign, or change asset criticality | `read` and `write` for `entities-latest-<space-id>` and `read`, `write`, and `view_index_metadata` for `.entities.v2.latest.<space-id>-*` |
:::

:::{applies-item} { stack: ga 9.4-9.5 }

| Action | Index privilege |
| --- | --- |
| View asset criticality | `read` for `entities-latest-<space-id>` and `.entities.v2.latest.security_<space-id>-*` |
| View, assign, unassign, or change asset criticality | `read` and `write` for `entities-latest-<space-id>` and `read`, `write`, and `view_index_metadata` for `.entities.v2.latest.security_<space-id>-*` |
:::

:::{applies-item} { stack: ga 9.0-9.3 }
| Action | Index privilege |
| --- | --- |
| View asset criticality | `read` for `.asset-criticality.asset-criticality-<space-id>` |
| View, assign, or change asset criticality | `read` and `write` for `.asset-criticality.asset-criticality-<space-id>` |
| Unassign asset criticality | `delete` for `.asset-criticality.asset-criticality-<space-id>` |
:::

::::

### Predefined roles [ac_roles]
```yaml {applies_to}
serverless: all
```

| Action | Predefined role |
| --- | --- |
| View asset criticality | - Viewer<br>- Tier 1 analyst<br> |
| View, assign, change, or unassign asset criticality | - Editor<br>- Tier 2 analyst<br>- Tier 3 analyst<br>- Threat intelligence analyst<br>- Rule author<br>- SOC manager<br>- Endpoint operations analyst<br>- Platform engineer<br>- Detections admin<br>- Endpoint policy manager<br> |


## Entity store [_entity_store]

To turn on the entity store, you need a role with the appropriate [privileges](#_privileges_3).

:::{tip}
In {{serverless-short}}, the Admin role already includes the necessary privileges.
:::

### Privileges [_privileges_3]

::::{applies-switch}

:::{applies-item} { stack: ga 9.6+, serverless: ga }

#### Cluster

- `manage_index_templates`
- `manage_ingest_pipelines`

#### Index

- `read` and `manage` for `risk-score.risk-score-*`
- `read`, `write`, and `manage` for `entities-latest-*`, `.entities.v2.latest.*`, `.entities.v2.updates.*`, and `.entities.v2.metadata.*`
- `read` and `view_index_metadata` for all {{elastic-sec}} indices

#### {{kib}}

**All** for the **Security** and **Saved Objects Management** features

$$$entity-store-update-api-key$$$
:::{important}
The entity store's background tasks run with an API key that holds the privileges of the user who turned on the entity store, as they were at that time. Changing that user's role, or removing that user, does not change the key.

To make the tasks use new privileges, call the update API key endpoint as a user who has the updated role and the [privileges](#_privileges_3) required to turn on the entity store. The tasks then run with that user's current privileges. Do this after you change the role of the user who turned on the entity store, or to move the tasks to another user:

```console
POST kbn://api/security/entity_store/update_api_key
{}
```

The call keeps the tasks' schedules and state, and it doesn't change entity data. The previous API keys are removed automatically after a short delay, or you can invalidate them yourself once the call returns.
:::

:::{important}
:applies_to: {serverless: ga}
Projects where the entity store was turned on before the index names changed use indices with the `security_` prefix. These projects are migrated once, automatically and in the background, to names without the prefix. The migration covers every space in the project where the entity store was already turned on, and you don't need to do anything for it. Projects that turn on the entity store after the change already use the names without the prefix, so the migration doesn't apply to them.

If your project uses custom roles that grant only the previous `security_` index patterns, those roles lose access to Entity analytics once the project is migrated. Users with such a role see a missing privileges message, entity details don't load, and the entity store's background tasks stop picking up new entities.

To avoid this, update each custom role now to grant the index privileges listed in this section, which use the names without the `security_` prefix. Then call the update API key endpoint (`POST kbn://api/security/entity_store/update_api_key`) so the background tasks use the updated privileges. Refer to [the update API key note](#entity-store-update-api-key) for details.
:::
:::

:::{applies-item} { stack: ga 9.4-9.5 }

#### Cluster

- `manage_index_templates`

#### Index

- `read` and `view_index_metadata` for `.asset-criticality.asset-criticality-*`
- `read` and `manage` for `risk-score.risk-score-*`
- `read` and `write` for `.entities.v2.latest.security_*`
- Additionally, `manage` for `.entities.v2.latest.security_*` is required to add or remove entities from a resolution group in the [Resolution](/solutions/security/advanced-entity-analytics/view-entity-details.md#resolution) section of the entity details flyout
- `read` and `view_index_metadata` for all {{elastic-sec}} indices

#### {{kib}}

**All** for the **Security** and **Saved Objects Management** features
:::

:::{applies-item} { stack: ga 9.0-9.3 }

#### Cluster

- `manage_enrich`
- `manage_index_templates`
- `manage_ingest_pipelines`
- `manage_transform`

#### Index

- `read` and `view_index_metadata` for `.asset-criticality.asset-criticality-*`
- `read` and `manage` for `risk-score.risk-score-*`
- `read` and `manage` for `.entities.v1.latest.*`
- `read` and `view_index_metadata` for all {{elastic-sec}} indices

#### {{kib}}

**All** for the **Security** and **Saved Objects Management** features
:::

::::

## Watchlists [_watchlists]
```yaml {applies_to}
stack: ga 9.4+
serverless: ga
```

To view or manage [watchlists](/solutions/security/advanced-entity-analytics/watchlists.md), you need a role with the appropriate [privileges](#_privileges_4).

:::{tip}
In {{serverless-short}}, the [predefined Security user roles](#watchlists_roles) already include the necessary privileges.
:::

### Privileges [_privileges_4]

:::::{applies-switch}

::::{applies-item} { stack: ga 9.6+, serverless: ga }

:::{table}
:widths: 3-6-3

| Action | Index privileges | {{kib}} privileges |
| --- | --- | --- |
| View watchlists | `read` for `.entity_analytics.watchlists.<space-id>` | **Read** for the **Security** feature |
| Edit watchlists | `read` for `.entity_analytics.watchlists.<space-id>`. For index sources, also `read` for the source index. | **All** for the **Security** feature |
| Create watchlists | `read` and `write` for `.entity_analytics.watchlists.<space-id>`, `read` for `entities-latest-<space-id>`, and `write` for `.entities.v2.latest.<space-id>-*`. For index sources, also `read` for the source index. | **All** for the **Security** feature |
| Delete watchlists, or assign or unassign entities | `read` and `write` for `.entity_analytics.watchlists.<space-id>`, `read` for `entities-latest-<space-id>`, and `write` for `.entities.v2.latest.<space-id>-*` | **All** for the **Security** feature |
:::
::::

::::{applies-item} { stack: ga =9.5 }

:::{table}
:widths: 3-6-3

| Action | Index privileges | {{kib}} privileges |
| --- | --- | --- |
| View watchlists | `read` for `.entity_analytics.watchlists.<space-id>` | **Read** for the **Security** feature |
| Edit watchlists | `read` for `.entity_analytics.watchlists.<space-id>`. For index sources, also `read` for the source index. | **All** for the **Security** feature |
| Create watchlists | `read` and `write` for `.entity_analytics.watchlists.<space-id>`, `read` for `entities-latest-<space-id>`, and `write` for `.entities.v2.latest.security_<space-id>-*`. For index sources, also `read` for the source index. | **All** for the **Security** feature |
| Delete watchlists, or assign or unassign entities | `read` and `write` for `.entity_analytics.watchlists.<space-id>`, `read` for `entities-latest-<space-id>`, and `write` for `.entities.v2.latest.security_<space-id>-*` | **All** for the **Security** feature |
:::
::::

::::{applies-item} { stack: ga =9.4 }

:::{table}
:widths: 3-6-3

| Action | Index privileges | {{kib}} privileges |
| --- | --- | --- |
| View watchlists | `read` for `.entity_analytics.watchlists.<space-id>` | **Read** for the **Security** feature |
| Create or edit watchlists | `read` for `.entity_analytics.watchlists.<space-id>`. For index sources, also `read` for the source index. | **All** for the **Security** feature |
| Delete watchlists, or assign or unassign entities | `read` and `write` for `.entity_analytics.watchlists.<space-id>`, `read` for `entities-latest-<space-id>`, and `write` for `.entities.v2.latest.security_<space-id>-*` | **All** for the **Security** feature |
:::

In {{stack}} 9.4.0 through 9.4.2, **Read** for the **Security** feature is also enough to create, edit, or delete watchlists.
::::

:::::

### Predefined roles [watchlists_roles]
```yaml {applies_to}
serverless: ga
```

:::{table}
:widths: 7-5

| Action | Predefined role |
| --- | --- |
| View watchlists | - Viewer<br>- Tier 1 analyst<br>- Tier 2 analyst |
| View and edit watchlists | - Threat intelligence analyst<br>- Rule author<br>- Endpoint operations analyst<br>- Endpoint policy manager<br>- Detections admin |
| View, create, edit, or delete watchlists, or assign or unassign entities | - Tier 3 analyst<br>- Editor<br>- SOC manager<br>- Platform engineer<br>- Admin |
:::
