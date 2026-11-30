---
description: Requirements and known limitations for the privileged user monitoring feature in Elastic Security.
applies_to:
  stack: removed 9.4+, ga =9.3, preview 9.1-9.2
  serverless:
    security: ga
products:
  - id: security
  - id: cloud-serverless
---

# Privileged user monitoring requirements

::::{note}
:applies_to: {stack: removed 9.4+, serverless: removed}
Privileged user monitoring is removed. Use [Watchlists](/solutions/security/advanced-entity-analytics/watchlists.md) instead.
::::

This page covers the requirements for using the privileged user monitoring feature, as well as its known limitations.

The privileged user monitoring feature requires:

  ::::{applies-switch}
  :display: list

  :::{applies-item} stack:
  The appropriate [subscription](https://www.elastic.co/subscriptions)
  :::

  :::{applies-item} serverless:
  The appropriate [feature tier](https://www.elastic.co/pricing/serverless-security)
  :::
  ::::

{applies_to}`serverless: removed` {applies_to}`stack: removed 9.3` To enable this feature, turn on the `securitySolution:enablePrivilegedUserMonitoring` [advanced setting](kibana://reference/advanced-settings.md#kibana-siem-settings).

To use this feature, you need:

  ::::{applies-switch}
  :display: list

  :::{applies-item} stack:
  A role with the appropriate [privileges](#privmon_privs)
  :::

  :::{applies-item} serverless:
  Either the appropriate [predefined Security user role](#privmon_roles) or a [custom role](/deploy-manage/users-roles/cloud-organization/user-roles.md) with the right [privileges](#privmon_privs)
  :::
  ::::

## Privileges [privmon_privs]

:::{table}
:widths: 2-6-4

| Action | Index Privileges | Kibana Privileges |
| ------ | ---------------- | ----------------- |
| Enable privileged user monitoring | N/A | **All** for the **Security** feature |
| View Privileged user monitoring dashboard | `Read` for the following indices:<br> - `.entity_analytics.monitoring.users-<space-id>`<br> - `risk-score.risk-score-*`<br> - `.alerts-security.alerts-<space-id>`<br> -  `.ml-anomalies-shared`<br> - Security data view indices | {applies_to}`stack: ga 9.4+` {applies_to}`serverless: ga` **Read** for the **Security** feature and at least **Read** for the **Alerts** feature to view detection alert data on the dashboard. <br><br>{applies_to}`stack: ga =9.3` **Read** for the **Security** feature |

:::

## Predefined roles [privmon_roles]
```yaml {applies_to}
serverless: 
```

:::{table}
:widths: 4-8

| Action | Predefined role |
| --- | --- |
| Enable privileged user monitoring | - Platform engineer<br>- Admin |
| View the Privileged user monitoring dashboard | - Tier 1 analyst<br>- Tier 2 analyst<br>- Tier 3 analyst<br>- Rule author<br>- SOC manager<br>- Platform engineer<br>- Detections admin<br>- Admin |

:::

## Known limitations

* Currently, none of the privileged user monitoring visualizations support [cross-cluster search](/explore-analyze/cross-cluster-search.md) as part of the data that they query from. 

* You can define up to 10,000 privileged users per data source.

