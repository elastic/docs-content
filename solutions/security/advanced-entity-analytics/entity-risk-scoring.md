---
description: Learn how Elastic Security calculates entity risk scores for hosts, users, and services from detection alerts, asset criticality, and watchlist membership.
mapped_pages:
  - https://www.elastic.co/guide/en/security/current/entity-risk-scoring.html
  - https://www.elastic.co/guide/en/serverless/current/security-entity-risk-scoring.html
applies_to:
  stack: all
  serverless:
    security: all
products:
  - id: security
  - id: cloud-serverless
---

# Entity risk scoring [security-entity-risk-scoring]

Entity risk scoring is an advanced {{elastic-sec}} analytics feature that helps security analysts detect changes in an entity’s risk posture, hunt for new threats, and prioritize incident response.

Entity risk scoring allows you to monitor risk score changes of hosts, users, and services in your environment. When generating advanced scoring analytics, risk scoring utilizes threats from its end-to-end XDR use cases, such as SIEM, cloud, and endpoint. It leverages the Elastic SIEM detection engine to generate host, user, and service risk scores from the last 30 days.

It also generates risk scores on a recurring interval, and allows for easy onboarding and management. Risk scoring is built to factor in risks from all {{elastic-sec}} use cases, and allows you to customize and control how and when risk is calculated.


## Risk scoring inputs [security-entity-risk-scoring-risk-scoring-inputs]

Entity risk scores are determined by the following risk inputs:

:::::{applies-switch}

:::{applies-item} { stack: ga 9.4+, serverless: ga }
| Risk input | Storage location |
| --- | --- |
| [Alerts](../detect-and-alert/manage-detection-alerts.md) | `.alerts-security.alerts-<space-id>` index alias |
| [Asset criticality level](asset-criticality.md) | `.asset-criticality.asset-criticality-<space-id>` index alias |
| [Watchlist membership](watchlists.md) | `.entity_analytics.watchlists.<space-id>` |
:::

:::{applies-item} { stack: ga 9.0-9.3 }
| Risk input | Storage location |
| --- | --- |
| [Alerts](../detect-and-alert/manage-detection-alerts.md) | `.alerts-security.alerts-<space-id>` index alias |
| [Asset criticality level](asset-criticality.md) | `.asset-criticality.asset-criticality-<space-id>` index alias |
| [Privileged user status](privileged-user-monitoring.md) {applies_to}`stack: removed 9.4+, ga =9.3, preview 9.1-9.2` | `.entity_analytics.monitoring.users-<space-id>` index alias |
:::

:::::

The resulting entity risk scores are stored in the `risk-score.risk-score-<space-id>` data stream alias. Where the latest score for each entity is stored depends on your version:

* {applies_to}`serverless: ga` {applies_to}`stack: ga 9.4+` On the entity itself, in the `entity.risk` fields of the `entities-latest-<space-id>` index alias.
* {applies_to}`stack: ga 9.0-9.3` In the `risk-score.risk-score-latest-<space-id>` index.


## How are risk scores calculated? [how-is-risk-score-calculated]

:::::{applies-switch}

:::{applies-item} { stack: ga 9.4+, serverless: ga }
1. The risk scoring maintainer runs hourly to aggregate `Open` and `Acknowledged` alerts from the last 30 days, including [building block alerts](/solutions/security/detect-and-alert/about-building-block-rules.md). Up to 10,000 alerts are processed per entity.

    ::::{note}
    * Only entities that exist in the [entity store](/solutions/security/advanced-entity-analytics/entity-store.md) receive a risk score. Alerts referencing entities not in the entity store do not contribute to any risk score. To learn why an alert's user or host might not exist in the entity store, refer to [How entities are created](/solutions/security/advanced-entity-analytics/entity-store.md#entity-store-creation-criteria).

    * By default, only `Open` and `Acknowledged` alerts are included. When [turning on risk scoring](turn-on-risk-scoring-engine.md), you can choose to also include `Closed` alerts and apply additional KQL filters. Entities with no alerts that match the configured filters are not assigned a risk score.

    * By default, risk scoring uses the last 30 days of alerts. When turning on risk scoring, you can configure a different date and time range.
    ::::

2. Alert risk scores (`kibana.alert.risk_score`) are aggregated for each entity, with entities identified by their Entity Unique Identifier (EUID) — a stable ID derived from ECS identity fields. Alerts with higher risk scores contribute more than those with lower risk scores. The resulting aggregated risk score is assigned to the **Alerts** category in the entity's [risk score section](/solutions/security/advanced-entity-analytics/view-entity-details.md#risk-score).

3. The score is then updated based on the following risk inputs:

   - **[Asset criticality](asset-criticality.md)**: If there is no asset criticality assigned, the entity risk score remains equal to the aggregated score from the **Alerts** category. If a criticality level is assigned, the risk score is calculated based on the default risk weight for each criticality level. This risk input is assigned to the **Asset Criticality** category in the entity's risk summary.

      | Asset criticality level | Default risk weight |
      | --- | --- |
      | Low impact | 0.5 |
      | Medium impact | 1 |
      | High impact | 1.5 |
      | Extreme impact | 2 |

      ::::{note}
      Asset criticality levels and default risk weights are subject to change.
      ::::

   - **[Watchlist membership](watchlists.md)**: If an entity is a member of one or more watchlists, each watchlist's configured risk weighting is applied using a Bayesian update model. This risk input is assigned to the **Watchlist** category in the entity's risk summary.

4. Based on all risk inputs, a single entity risk score of 0-100 is generated. A risk level is assigned by mapping the risk score to one of these levels:

    | Risk level | Risk score |
    | --- | --- |
    | Unknown | < 20 |
    | Low | 20-40 |
    | Moderate | 40-70 |
    | High | 70-90 |
    | Critical | > 90 |

### Resolution scoring [resolution-scoring]

When an entity belongs to a [resolution group](/solutions/security/advanced-entity-analytics/entity-resolution.md), a **Resolution group risk score** is produced in addition to the entity's individual score. Resolution scoring works as follows:

* **Alert aggregation**: All alerts from all members of a resolution group are combined and scored together, producing a single resolution group score. This score will typically be higher than any individual member's base score because it incorporates alerts from multiple entity records.
* **Watchlist membership**: The resolution group score includes watchlist membership from all members of the group (union of all watchlists).
* **Asset criticality**: The resolution group score uses the highest asset criticality value from any member of the group.
* **Related entities**: The resolution group score includes a list of the contributing entity aliases in the group.
:::

:::{applies-item} { stack: ga 9.0-9.3 }
1. The risk scoring engine runs hourly to aggregate `Open` and `Acknowledged` alerts from the last 30 days, including [building block alerts](/solutions/security/detect-and-alert/about-building-block-rules.md). For each entity, the engine processes up to 10,000 alerts.

    ::::{note}
    * By default, only `Open` and `Acknowledged` alerts are included. When [turning on risk scoring](turn-on-risk-scoring-engine.md), you can choose to also include `Closed` alerts and apply additional KQL filters. Entities with no alerts that match the configured filters are not assigned a risk score.

    * By default, risk scoring uses the last 30 days of alerts. When turning on risk scoring, you can configure a different date and time range.
    ::::

2. The engine groups alerts by `host.name`, `user.name`, or `service.name`, and aggregates the individual alert risk scores (`kibana.alert.risk_score`) such that alerts with higher risk scores contribute more than alerts with lower risk scores. The resulting aggregated risk score is assigned to the **Alerts** category in the entity's [risk summary](/solutions/security/advanced-entity-analytics/view-entity-details.md#risk-score).

3. The engine then updates the score based on the following risk inputs:

   - **[Asset criticality](asset-criticality.md)**: If there is no asset criticality assigned, the entity risk score remains equal to the aggregated score from the **Alerts** category. If a criticality level is assigned, the engine calculates the risk score based on the default risk weight for each criticality level. This risk input is assigned to the **Asset Criticality** category in the entity's risk summary.

      | Asset criticality level | Default risk weight |
      | --- | --- |
      | Low impact | 0.5 |
      | Medium impact | 1 |
      | High impact | 1.5 |
      | Extreme impact | 2 |

      ::::{note}
      Asset criticality levels and default risk weights are subject to change.
      ::::

   - **[Privileged user status](privileged-user-monitoring.md)**: If a user has privileged user status, it increases the risk score based on the default risk weight. This risk input is assigned to the **Privileged User** category in the entity's risk summary.

      | Privileged user status | Default risk weight |
      | --- | --- |
      | Yes | 2 |

4. Based on all risk inputs, the risk scoring engine generates a single entity risk score of 0-100. It assigns a risk level by mapping the risk score to one of these levels:

    | Risk level | Risk score |
    | --- | --- |
    | Unknown | < 20 |
    | Low | 20-40 |
    | Moderate | 40-70 |
    | High | 70-90 |
    | Critical | > 90 |
:::

:::::

The risk score is updated every hour based on the configured date and time range, which defaults to 30 days. Each update generates a new score, calculated independently of any previous scores.

{applies_to}`stack: ga 9.5+` {applies_to}`serverless: ga` Because every calculation is retained, you can [investigate an entity's risk score over time](/solutions/security/advanced-entity-analytics/view-entity-details.md#risk-score-history) and inspect the risk inputs behind an earlier score.

### Residual risk score

In some cases, entities can retain a residual risk score:

* If all alerts for an entity are closed
* If all of the entity’s open alerts fall outside of the configured date and time range

{applies_to}`stack: ga 9.2` {applies_to}`serverless: ga` By default, in these scenarios, entity risk scores are reset to zero if there are no new inputs. If, instead, you want entities to retain their last calculated risk score, select the **Retain last calculated risk scores** checkbox on the [Entity risk score page](/solutions/security/advanced-entity-analytics/turn-on-risk-scoring-engine.md#_turn_on_the_latest_risk_engine).

:::{note}
In versions 9.1 and earlier, residual risk scores are retained by default. This means that each entity keeps its last computed risk score until a new alert triggers a recalculation.
:::

::::{dropdown} Click for a risk score calculation example
:applies_to: stack: ga 9.0-9.3
This example shows how the risk scoring engine calculates the user risk score for `User_A`, whose asset criticality level is **Extreme impact**.

There are 5 open alerts associated with `User_A`:

* Alert 1 with alert risk score 21
* Alert 2 with alert risk score 45
* Alert 3 with alert risk score 21
* Alert 4 with alert risk score 70
* Alert 5 with alert risk score 21

To calculate the user risk score, the risk scoring engine:

1. Sorts the associated alerts in descending order of alert risk score:

    * Alert 4 with alert risk score 70
    * Alert 2 with alert risk score 45
    * Alert 1 with alert risk score 21
    * Alert 3 with alert risk score 21
    * Alert 5 with alert risk score 21

2. Generates an aggregated risk score of 36.16, and assigns it to `User_A`'s **Alerts** risk category.
3. Looks up `User_A`'s asset criticality level, and identifies it as **Extreme impact**.
4. Generates a new risk input under the **Asset Criticality** risk category, with a risk contribution score of 16.95.
5. Adds the asset criticality risk contribution score (16.95) to the aggregated risk score (36.16), and generates a user risk score of 53.11.
6. Assigns `User_A` a **Moderate** user risk level.

If `User_A` had no asset criticality level assigned, the user risk score would remain unchanged at 36.16.

::::


Learn how to [turn on risk scoring](turn-on-risk-scoring-engine.md).
