---
mapped_pages:
  - https://www.elastic.co/guide/en/cloud-on-k8s/current/k8s-tls-certificates.html
  - https://www.elastic.co/guide/en/cloud-on-k8s/current/k8s-custom-http-certificate.html
  - https://www.elastic.co/guide/en/cloud-on-k8s/current/k8s-kibana-http-configuration.html
applies_to:
  deployment:
    eck:
products:
  - id: cloud-kubernetes
---

# Manage HTTP certificates on ECK

ECK offers several options for securing the HTTP endpoints of {{es}} and {{kib}}. By default, the operator generates a dedicated HTTP CA per resource and uses it to issue the required certificates. Alternatively, you can supply your own certificates or integrate with external solutions like `cert-manager`.

:::{note}
This section only covers TLS certificates for the HTTP layer. TLS certificates for the transport layer that are used for internal communications between {{es}} nodes are managed by ECK and cannot be changed. You can however [set your own certificate authority for the transport layer](/deploy-manage/security/k8s-transport-settings.md#k8s-transport-ca).
:::

## {{es}} certificates [k8s-tls-certificates]

By default, the operator generates a dedicated HTTP CA for each {{es}} cluster and uses it to issue a certificate for HTTP access. The CA, the certificate, and the private keys are each stored in separate Kubernetes secrets.

```sh
> kubectl get secret | grep es-http
quickstart-es-http-ca-internal         Opaque  2   28m <1>
quickstart-es-http-certs-internal      Opaque  2   28m <2>
quickstart-es-http-certs-public        Opaque  1   28m <3>
```
1. Contains the CA certificate and private key (for internal use only)
2. Contains the HTTP certificate and private key (for internal use only)
3. Contains the CA and HTTP certificates (no private keys)

The CA and the HTTP certificate used by the instances are stored in a secret named `<name>-[es|kb|apm|ent|agent]-http-certs-public`.

* You can obtain the CA from the `ca.crt` key of that secret with the following command:

  ```sh
  kubectl get secret quickstart-es-http-certs-public -o go-template='{{index .data "ca.crt" | base64decode }}'
  ```

  ::::{note}
  The HTTP CA certificate is required to establish trusted connections from clients, for example using `curl` with `--cacerts` option.
  ::::

* To retrieve the HTTP certificate used by the instances, grab the `tls.crt` key of the same secret.

  ```sh
  kubectl get secret quickstart-es-http-certs-public -o go-template='{{index .data "tls.crt" | base64decode }}'
  ```

### Custom HTTP certificate [k8s-custom-http-certificate]

You can provide your own CA and certificates instead of using the default generated certificates to connect to {{stack}} applications through HTTPS using a Kubernetes secret.

Check [Setup your own certificate](./set-up-basic-security-plus-https.md#encrypt-http-communication) to learn how to do that with `elasticsearch-certutil` tool.

#### Custom self-signed certificate using OpenSSL [k8s_custom_self_signed_certificate_using_openssl]

This example illustrates how to create your own self-signed certificate for the [quickstart {{es}} cluster](/deploy-manage/deploy/cloud-on-k8s/elasticsearch-deployment-quickstart.md) using the OpenSSL command line utility. Note the subject alternative name (SAN) entry for `quickstart-es-http.default.svc`.

```sh
$ openssl req -x509 -sha256 -nodes -newkey rsa:4096 -days 365 -subj "/CN=quickstart-es-http" -addext "subjectAltName=DNS:quickstart-es-http.default.svc" -keyout tls.key -out tls.crt
$ kubectl create secret generic quickstart-es-cert --from-file=ca.crt=tls.crt --from-file=tls.crt=tls.crt --from-file=tls.key=tls.key
```

#### Custom self-signed certificate using cert-manager [k8s_custom_self_signed_certificate_using_cert_manager]

This example illustrates how to issue a self-signed certificate for the [quickstart {{es}} cluster](/deploy-manage/deploy/cloud-on-k8s/elasticsearch-deployment-quickstart.md) using a [cert-manager](https://cert-manager.io) self-signed issuer.

```yaml
---
apiVersion: cert-manager.io/v1
kind: Issuer
metadata:
  name: selfsigned-issuer
spec:
  selfSigned: {}
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: quickstart-es-cert
spec:
  isCA: false
  dnsNames:
    - quickstart-es-http
    - quickstart-es-http.default.svc
    - quickstart-es-http.default.svc.cluster.local
  issuerRef:
    kind: Issuer
    name: selfsigned-issuer
  secretName: quickstart-es-cert
  subject:
    organizations:
      - quickstart
```

#### Custom private CA and certificate using cert-manager [k8s_custom_http_ca_using_cert_manager]

To set up a private CA and issue {{es}} certificates, you can use `cert-manager`. Additional certificates can be issued from the same CA, allowing multiple clusters or services to share a common trust root. This is useful, for example, for [Remote clusters](/deploy-manage/remote-clusters/eck-remote-clusters.md), which need to trust each other’s CAs. Using a shared CA avoids having to configure and mount N different CAs when a cluster is connected to N other clusters.

```yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: selfsigned-issuer
spec:
  selfSigned: {}
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: selfsigned-ca
spec:
  isCA: true
  commonName: selfsigned-ca
  secretName: root-ca-secret
  privateKey:
    algorithm: ECDSA
    size: 256
  issuerRef:
    kind: ClusterIssuer
    name: selfsigned-issuer
---
apiVersion: cert-manager.io/v1
kind: Issuer
metadata:
  name: ca-issuer
spec:
  ca:
    secretName: root-ca-secret
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: quickstart-es-cert
spec:
  isCA: false
  dnsNames:
    - quickstart-es-http
    - quickstart-es-http.default.svc
    - quickstart-es-http.default.svc.cluster.local
  subject:
    organizations:
      - quickstart
  privateKey:
    algorithm: RSA
    encoding: PKCS1
    size: 2048
  issuerRef:
    kind: Issuer
    name: ca-issuer
  secretName: quickstart-es-cert
```

### Reserve static IP and custom domain [k8s-static-ip-custom-domain]

By default, ECK-generated HTTP certificates include DNS names for the {{k8s}} services of the corresponding cluster as Subject Alternative Names (SANs), such as `<name>-es-http.<namespace>.svc`.

If you need additional DNS names or IP addresses (for example, a custom domain, a static load balancer IP, or the DNS name of a [custom service used in `elasticsearchRef.serviceName`](/deploy-manage/deploy/cloud-on-k8s/requests-routing-to-elasticsearch-nodes.md#k8s-traffic-splitting-with-service-name)), add them through `selfSignedCertificate.subjectAltNames`:

```yaml
spec:
  http:
    service:
      spec:
        type: LoadBalancer
    tls:
      selfSignedCertificate:
        subjectAltNames:
        - ip: 160.46.176.15
        - dns: quickstart.<your-domain>
```

### Provide your own certificate or CA [k8s-setting-up-your-own-certificate]

You can bring your own certificate to configure TLS to ensure that communication between HTTP clients and the {{stack}} application is encrypted.

Create a Kubernetes secret with:

* `ca.crt`: CA certificate (optional if `tls.crt` was issued by a well-known CA).
* `tls.crt`: The certificate.
* `tls.key`: The private key to the first certificate in the certificate chain.

::::{warning}
If your `tls.crt` is signed by an intermediate CA you may need both the Root CA and the intermediate CA combined within the `ca.crt` file depending on whether the Root CA is globally trusted.
::::

```sh
kubectl create secret generic my-cert --from-file=ca.crt --from-file=tls.crt --from-file=tls.key
```

Alternatively you can also bring your own CA certificate including a private key and let ECK issue certificates with it. Any certificate SANs you have configured as described in [Reserve static IP and custom domain](#k8s-static-ip-custom-domain) will also be respected when issuing certificates with this CA certificate.

Create a Kubernetes secret with:

* `ca.crt`: CA certificate.
* `ca.key`: The private key to the CA certificate.

```sh
kubectl create secret generic my-cert --from-file=ca.crt --from-file=ca.key
```

In both cases, you have to reference the secret name in the `http.tls.certificate` section of the resource manifest.

```yaml
spec:
  http:
    tls:
      certificate:
        secretName: my-cert
```

### Provide additional HTTP certificate authorities [k8s-http-certificate-authorities]

{applies_to}`eck: ga 3.7`

If your HTTP certificate secret lacks the issuing CA, provide its certificates in a ConfigMap. This lets associated resources, such as {{kib}}, and Stack Monitoring Beats trust the HTTP endpoint without changing the certificate secret.

Create the ConfigMap in the resource's namespace with one or more CA certificates in PEM format under `ca.crt`:

```sh
kubectl create configmap my-http-ca --from-file=ca.crt=./ca.crt
```

Reference it alongside your HTTP certificate secret, which contains `tls.crt` and `tls.key`:

```yaml
spec:
  http:
    tls:
      certificate:
        secretName: my-cert
      certificateAuthorities:
        configMapName: my-http-ca
```

ECK combines these certificates with any CAs already provided by the HTTP certificate configuration. Clients trust only the resulting bundle, so include all CAs they need. You can [retrieve the bundle from the public HTTP certificate secret](#k8s-tls-certificates).

For Fleet Server, configure this field on the Agent resource. For Logstash, configure it on the `spec.services` entry named `api`:

```yaml
spec:
  services:
    - name: api
      tls:
        certificate:
          secretName: my-cert
        certificateAuthorities:
          configMapName: my-http-ca
```

For Logstash, these CAs apply only to API clients, such as Stack Monitoring Metricbeat. They do not configure TLS for pipeline inputs or outputs.

#### Updates and limitations

ECK updates client trust automatically when the ConfigMap changes. These changes can restart associated resources, such as {{kib}}. With Stack Monitoring enabled, adding a CA bundle for the first time can also restart the monitored resource. Later bundle updates do not restart the monitored resource.

Beats 9.5 and later reload CA changes automatically. Earlier versions with certificate reloading off need a restart to use the updated bundle.

These CAs configure client trust of the HTTP endpoint, not authentication of incoming client certificates.

## {{kib}} HTTP configuration in ECK [k8s-kibana-http-configuration]

By default, ECK creates a `ClusterIP` [Service](https://kubernetes.io/docs/concepts/services-networking/service/) and associates it with the {{kib}} deployment.

If you need to expose {{kib}} externally or customize the service settings, ECK provides flexible options, including support for load balancers, custom DNS/IP SANs, and user-provided certificates.

### Load balancer settings and TLS SANs [k8s-kibana-http-publish]

If you want to expose {{kib}} externally with a [load balancer](https://kubernetes.io/docs/concepts/services-networking/service/#loadbalancer), it is recommended to include a custom DNS name or IP in the self-generated certificate.

```yaml
apiVersion: kibana.k8s.elastic.co/v1
kind: Kibana
metadata:
  name: kibana-sample
spec:
  version: 8.16.1
  count: 1
  elasticsearchRef:
    name: "elasticsearch-sample"
  http:
    service:
      spec:
        type: LoadBalancer # default is ClusterIP
    tls:
      selfSignedCertificate:
        subjectAltNames:
        - ip: 1.2.3.4
        - dns: kibana.<your-domain>
```


### Provide your own certificate [k8s-kibana-http-custom-tls]

If you want to use your own certificate, the required configuration is identical to {{es}}. Refer to [setup your own {{es}} certificate](#k8s-setting-up-your-own-certificate) for more information.

## Rotate operator-generated certificates [k8s-http-certificate-rotation]

ECK rotates the HTTP certificates that it generates for {{es}} and {{kib}} before they expire. You can configure the validity and the rotation window with the `cert-validity`, `cert-rotate-before`, `ca-cert-validity`, and `ca-cert-rotate-before` flags. Refer to [ECK configuration flags](cloud-on-k8s://reference/eck-configuration-flags.md).

To rotate a certificate immediately, delete the secret that holds it. ECK generates a new certificate during the next reconciliation. The secret names follow the pattern `<name>-<type>-http-...`, where `<name>` is the name of the resource and `<type>` is `es` for {{es}} or `kb` for {{kib}}. For example, for an {{es}} cluster named `quickstart`:

```sh
kubectl delete secret quickstart-es-http-certs-internal
```

| Secret to delete | Result |
| --- | --- |
| `<name>-<type>-http-certs-internal` | ECK issues a new HTTP certificate with the same CA, and updates `<name>-<type>-http-certs-public`. |
| `<name>-<type>-http-ca-internal` | ECK generates a new CA and issues a new HTTP certificate. It updates the CA in `<name>-<type>-http-certs-public` and in the secrets of the resources associated with an {{es}} cluster, for example `<kibana-name>-kb-es-ca`. Associated resources, such as {{kib}}, restart to use the new CA. |

::::{important}
To force certificate regeneration, delete only the `-internal` secrets. ECK recreates the `-http-certs-public` secret, and the CA copies in associated resources, such as `<kibana-name>-kb-es-ca`, from the internal secrets, so deleting them doesn't change the certificate.

After you delete the CA secret, `ca.crt` contains only the new CA. Resources managed by ECK that reference the cluster, such as {{kib}}, Beats, or {{agent}}, receive the new CA automatically. Clients that ECK doesn't manage, for example your own applications, must be updated with the new CA from `<name>-<type>-http-certs-public` before they can connect again.
::::

## Disable TLS [k8s-disable-tls]

You can explicitly disable the generation of the default certificates and hence disable TLS for {{kib}}, APM Server, and the HTTP layer of {{es}}.

::::{important}
Disabling TLS is not recommended outside of test or development environments.
::::

To disable TLS, add the following setting to the appropriate resource:

```yaml
spec:
  http:
    tls:
      selfSignedCertificate:
        disabled: true
```
