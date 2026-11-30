---
mapped_pages:
  - https://www.elastic.co/guide/en/ingest/current/airgapped-env.html
applies_to:
  stack:
    version: <9.0+, unavailable serverless
    deployment: ga self
products:
  - id: elastic-agent
---

# Elastic air-gapped architectures [airgapped-env]

You can deploy the {{stack}} with some or all components in a data center or other environment with no access to any outside networks. Some stack components require additional configuration and local dependencies when deployed in air-gapped environments.


## {{agent}} to {{es}} architectures: air-gapped environments [airgapped-archs]

* [{{agent}} to {{es}}: Air-gapped environment](agent-es-airgapped.md)
* [{{agent}} to {{ls}}: Air-gapped environment](agent-ls-airgapped.md)



