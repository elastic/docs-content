---
navigation_title: Unknown repositories
mapped_pages:
  - https://www.elastic.co/guide/en/elasticsearch/reference/current/diagnosing-unknown-repositories.html
applies_to:
  stack:
    version: <9.0+, unavailable serverless
    deployment: eck, self
products:
  - id: elasticsearch
---

# Diagnose unknown repositories [diagnosing-unknown-repositories]

When a snapshot repository is marked as "unknown", it means that an {{es}} node is unable to instantiate the repository due to an unknown repository type. This is usually caused by a missing plugin on the node. Make sure each node in the cluster has the required plugins by following the following steps:

1. Retrieve the affected nodes from the affected resources section of the health report.
2. Use the [nodes info API]({{es-apis}}operation/operation-nodes-info) to retrieve the plugins installed on each node.
3. Cross reference this with a node that works correctly to find out which plugins are missing and install the missing plugins.

Learn more about snapshot and restore plugins: 

* [Snapshot/restore repository plugins](elasticsearch://reference/elasticsearch-plugins/snapshotrestore-repository-plugins.md)
* [Installing plugins in self-managed clusters](/deploy-manage/plugins-and-custom-configuration-files/self-managed/manage-plugins.md)
* [Installing plugins on {{eck}}](/deploy-manage/plugins-and-custom-configuration-files/cloud-on-k8s/manage-plugins.md)

:::{tip}
{{ech}} and {{ece}} only support specific repository types, which can't be extended using plugins. [Learn more](/deploy-manage/tools/snapshot-and-restore.md).
:::

