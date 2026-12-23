---
navigation_title: In ECK
description: Choose how to install Elasticsearch plugins and custom configuration files on Elastic Cloud on Kubernetes.
applies_to:
  deployment:
    eck: all
products:
  - id: cloud-kubernetes
---

# Add plugins and custom configuration files in {{eck}} [eck-add-plugins-overview]

On {{eck}}, {{es}} and {{kib}} run in Kubernetes pods. Unlike {{ech}} and {{ece}}, {{eck}} does not host a catalog of plugins that you enable on a deployment. You must install any plugin that is not already in the base image before {{es}} starts. That includes [official {{es}} plugins](elasticsearch://reference/elasticsearch-plugins/index.md), community or third-party plugins, and [plugins you write yourself](elasticsearch://extend/index.md).

You can also add custom configuration files such as synonym dictionaries, SAML metadata, or CA certificates to the {{es}} configuration directory.

Refer to [](/deploy-manage/plugins-and-custom-configuration-files.md) for options that apply to other deployment types.

## Install {{es}} plugins [install-plugins]

You can install plugins with a custom container image, init containers, or the `spec.plugins` field. They differ in when the installation occurs: a custom image includes the plugins at build time, while init containers and the `spec.plugins` field install them each time a pod starts. This determines the infrastructure you need to maintain, how quickly nodes become ready, and whether node startup depends on network access.

With a [custom container image](/deploy-manage/deploy/cloud-on-k8s/create-custom-images.md), you build the plugins into an image based on the official Elastic images, so they are already in place when the container starts. Nodes start faster, need no internet access at runtime, and every node runs an identical image. In exchange, you need a container registry and build infrastructure, and each {{es}} version upgrade means building and publishing a new image. You can include custom configuration files in the image as well.

With [init containers](init-containers-for-plugin-downloads.md), an init container runs `elasticsearch-plugin install` before {{es}} starts. You can get started without a registry and change plugin versions by editing the manifest, but every new node repeats the download, which uses bandwidth and delays startup. It also ties node creation to network availability, so a network problem or an incorrect plugin reference can cause new nodes to fail. If your pods run in a service mesh, review [the note about using Istio](init-containers-for-plugin-downloads.md#istio-note).

{applies_to}`eck: ga 3.7+` With the [`spec.plugins` field](declarative-plugins.md), you list the plugins in the {{es}} resource, and {{es}} installs them when it starts. You change plugin versions by editing the manifest, and you don't need a registry or init containers. Keep the following in mind:

* The field requires {{es}} 8.17.0 or later. For earlier versions, use a custom image or init containers.
* When you change the list, ECK performs a rolling restart to apply it.
* Like with init containers, new nodes download the plugins, unless their location is a `file://` path.
* You can't combine the field with init containers that install or remove plugins.
* If you also use a custom image, {{es}} removes any installed plugin that isn't in the list. Refer to [](declarative-plugins.md#k8s-declarative-plugins-sync) for how to list official and custom plugins.

Use a custom image when reproducibility and predictable startup are priorities, such as in production environments. Use the `spec.plugins` field when your cluster runs {{es}} 8.17.0 or later and you want to manage plugins in the manifest without building images. Use init containers when you need to install plugins without maintaining a container registry and build pipeline, and `spec.plugins` doesn't fit, for example because your cluster runs {{es}} earlier than 8.17.0 or ECK earlier than 3.7, or because you need different plugins for each NodeSet.

## Add custom configuration files [add-configuration-files]

To make files such as synonym dictionaries, certificates, or SAML metadata available to {{es}}, [mount them from a ConfigMap or Secret](custom-configuration-files-plugins.md) using a volume and volume mount. This is the standard Kubernetes way to get files into a pod, and file content stays managed as Kubernetes objects, so updating a file means updating the ConfigMap or Secret instead of rebuilding an image. The trade-off is that you maintain those objects alongside your {{es}} manifests.

## {{kib}} plugins

To run {{kib}} with additional plugins, use a custom container image that already includes them. Refer to [Install {{kib}} plugins](k8s-kibana-plugins.md) for more information.
