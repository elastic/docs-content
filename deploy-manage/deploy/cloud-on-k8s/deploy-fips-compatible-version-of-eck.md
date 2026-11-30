---
navigation_title: FIPS compatibility
mapped_pages:
  - https://www.elastic.co/guide/en/cloud-on-k8s/current/k8s-fips.html
  - https://www.elastic.co/guide/en/cloud-on-k8s/current/k8s_installation.html
applies_to:
  orchestration:
    eck:
products:
  - id: cloud-kubernetes
---

# Deploy a FIPS compatible version of ECK [k8s-fips]

The Federal Information Processing Standard (FIPS) Publication 140-2, (FIPS PUB 140-2), titled "Security Requirements for Cryptographic Modules" is a U.S. government computer security standard used to approve cryptographic modules. Since version 2.6 ECK offers a FIPS-enabled image that is a drop-in replacement for the standard image.

For the ECK operator, FIPS compatibility is ensured by:

* Using FIPS approved / NIST recommended cryptographic algorithms.

::::{applies-switch}
:display: list

:::{applies-item} orchestration: { eck: 'ga 3.5+' }
Using Go's native [FIPS 140-3 cryptographic module](https://go.dev/doc/security/fips140). The build pins the Go Cryptographic Module at v1.0.0 ([CMVP Certificate #5247](https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5247)), which is the certified version.
:::

:::{applies-item} orchestration: { eck: 'ga 3.0-3.4' }
Compiling the operator using the [BoringCrypto](https://github.com/golang/go/blob/dev.boringcrypto/README.boringcrypto.md) library for various cryptographic primitives.
:::
::::

::::{warning}
Due to a build configuration issue, ECK operator images published between versions 2.9.0 and 3.3.1 use the standard Go cryptography library instead of BoringCrypto. Standard Go **does not use FIPS 140-2/3 validated cryptographic libraries**. Upgrade to version 3.3.2 or later to get images built using FIPS 140-2/3 validated cryptographic libraries.
::::

:::{important}
This page covers FIPS compatibility for the ECK operator only. Making your managed {{es}} clusters FIPS-compatible requires additional configuration for each {{es}} node, including:

* `xpack.security.fips_mode.enabled: true`
* An external JDK with a FIPS-certified security provider
* FIPS-compatible TLS and keystore settings. On ECK 3.4+ with a compatible {{es}} version, the operator [manages the keystore password automatically](#k8s-fips-keystore-password) when FIPS mode is enabled.
* FIPS password hashing algorithms

For full requirements, refer to [FIPS compliance for {{es}}](/deploy-manage/security/fips-es.md).
:::

## FIPS compatible installation using Helm [k8s_fips_compliant_installation_using_helm]

Set `image.fips=true` to install a FIPS-enabled version of the ECK Operator. Refer to [Install ECK using the Helm chart](../../../deploy-manage/deploy/cloud-on-k8s/install-using-helm-chart.md) for full Helm installation instructions.

```sh
helm install elastic-operator elastic/eck-operator \
  -n elastic-system --create-namespace \
  --set=image.fips=true
```

## FIPS compatible installation using manifests [k8s_fips_compliant_installation_using_manifests]

The `StatefulSet` definition within the yaml installation manifest will need to be patched prior to installation to append `-fips` to the `spec.template.spec.containers[*].image` to install a FIPS-enabled version of the ECK Operator. Refer to [Install ECK using the YAML manifests](../../../deploy-manage/deploy/cloud-on-k8s/install-using-yaml-manifest-quickstart.md) for full manifest installation instructions.

::::{note}
`${ECK_VERSION}` in the following command needs to be replaced with the version of the Operator that is to be installed.
::::

```sh
curl -s https://download.elastic.co/downloads/eck/${ECK_VERSION}/operator.yaml | sed -r 's#(image:.*eck-operator)(:.*)#\1-fips\2#' | kubectl apply -f -
```

If the Operator has already been installed using the manifests, the installation can be patched instead:

```sh
kubectl patch sts elastic-operator -n elastic-system -p '{"spec":{"template":{"spec":{"containers":[{"name":"manager", "image":"docker.elastic.co/eck/eck-operator-fips:${ECK_VERSION}"}]}}}}'
```

## Operator-managed {{es}} FIPS keystore password [k8s-fips-keystore-password]

```{applies_to}
orchestration:
  eck: ga 3.4
```

When FIPS mode is enabled in {{es}} (`xpack.security.fips_mode.enabled: true`), {{es}} requires a password-protected keystore. Starting with ECK 3.4.0 and {{es}} 9.4.0+, the operator automatically manages this for you by generating, storing, and configuring the {{es}} keystore password, eliminating the need for manual `podTemplate` overrides.

The operator creates a Secret named `<cluster-name>-es-keystore-password` containing the generated password and mounts it into the {{es}} pods. The keystore init container uses this password to create a password-protected keystore.

This feature activates automatically when all of the following conditions are met:

* `xpack.security.fips_mode.enabled: true` is set in any NodeSet config or via a StackConfigPolicy
* {{es}} version is 9.4.0 or later
* No user-provided keystore password is detected

If you have already configured a keystore password through environment variables (`KEYSTORE_PASSWORD`, `KEYSTORE_PASSWORD_FILE`, or `ES_KEYSTORE_PASSPHRASE_FILE`) in the `podTemplate`, the operator respects your configuration and does not generate its own.

When FIPS mode is disabled or the {{es}} version is downgraded below 9.4.0, the operator automatically cleans up the managed keystore password Secret.

