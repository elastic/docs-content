---
applies_to:
  deployment:
    self:
    ece:
    eck:
navigation_title: Cloud Connect
products:
  - id: cloud-enterprise
  - id: cloud-kubernetes
  - id: elasticsearch
---

# Cloud Connect

Cloud Connect enables you to use [{{ecloud}}](/deploy-manage/deploy/elastic-cloud.md) services in your [ECE](/deploy-manage/deploy/cloud-enterprise.md), [ECK](/deploy-manage/deploy/cloud-on-k8s.md), or [self-managed](/deploy-manage/deploy/self-managed.md) cluster without having to install and maintain their infrastructure yourself. In this way, you can get faster access to new features without adding to your operational overhead.

Elastic runs these services on {{ecloud}}, and your cluster connects to them while it stays on your own infrastructure. To use Cloud Connect, you need an {{ecloud}} organization.

::::{note}
Cloud Connect is not available in [FedRAMP authorized Cloud offerings](/deploy-manage/deploy/elastic-cloud/fedramp.md).
::::

The following services are available for use with Cloud Connect. More services are coming soon.

## AutoOps

[AutoOps](/deploy-manage/monitor/autoops.md) is a monitoring tool that helps you manage your cluster with real-time issue detection, performance recommendations, and resolution paths. By analyzing hundreds of {{es}} metrics, your configuration, and your usage patterns, AutoOps recommends operational and monitoring insights that deliver real savings in administration time and hardware cost. 

AutoOps can be connected to clusters on {{es}} version 7.17 and later.

Learn how to set up and use [](/deploy-manage/monitor/autoops/cc-autoops-as-cloud-connected.md). 

:::{include} /deploy-manage/monitor/_snippets/cc-autoops-all-licenses.md
:::

## Elastic {{infer-cap}} Service (EIS)

[Elastic {{infer-cap}} Service](/explore-analyze/elastic-inference/eis.md) enables you to add AI-powered search and assistance to your {{es}} deployment without running models yourself.
You can use EIS to enable features such as:

- [Semantic search](/solutions/search/semantic-search.md)
- [AI Assistants](/explore-analyze/ai-features/ai-chat-experiences/ai-assistant.md)
- [Agent Builder](/explore-analyze/ai-features/elastic-agent-builder.md)
- [Attack Discovery](/solutions/security/ai/attack-discovery/index.md)

For a full list of EIS-powered features, refer to [AI features powered by EIS](/explore-analyze/elastic-inference/eis.md#ai-features-powered-by-eis).

You can connect EIS to {{ece}}, {{eck}}, and self-managed clusters on {{es}} 9.3 and later.

Learn how to set up and use [](/explore-analyze/elastic-inference/connect-self-managed-cluster-to-eis.md).

## FAQ

Find answers to your questions about Cloud Connect.

* [Does Cloud Connect require additional payment?](#cc-additional-payment)
* [Can I use Cloud Connect to connect my Elastic Cloud Hosted clusters to EIS?](#cc-ech-eis)
* [Are more services going to be available with Cloud Connect?](#cc-more-services)

$$$cc-additional-payment$$$ **Does Cloud Connect require additional payment?** 
:   :::{include} /deploy-manage/_snippets/cc-license-and-payment.md

$$$cc-ech-eis$$$ **Can I use Cloud Connect to connect my Elastic Cloud Hosted clusters to EIS?**
:   For {{ech}} deployments with an Enterprise license, EIS is set up and enabled automatically.


$$$cc-more-services$$$ **Are more services going to be available with Cloud Connect?**
:   Yes. Cloud Connect will support additional services over time. After AutoOps and the Elastic Inference Service (EIS), the next planned cloud connected service is Synthetics.

