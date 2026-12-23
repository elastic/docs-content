---
navigation_title: Fleet Server client certificate authentication
applies_to:
  deployment:
    eck: ga 3.5
products:
  - id: cloud-kubernetes
---

# Fleet Server client certificate authentication on ECK [k8s-fleet-server-client-certificate-auth]

{{fleet-server}} can be configured to require client certificates from connecting {{agents}}, providing mutual TLS (mTLS) on the {{agent}}-to-{{fleet-server}} connection. This is independent of, and can be combined with, [{{es}} client certificate authentication](/deploy-manage/security/k8s-es-client-certificate-auth.md).

:::{note}
* This requires a valid Enterprise license or Enterprise trial license. Check [the license documentation](/deploy-manage/license/manage-your-license-in-eck.md) for more details about managing licenses.
* {{fleet-server}} client certificate authentication requires one of the following {{fleet-server}} versions: 8.19.19+, 9.3.8+, 9.4.4+, or 9.5.0+.
:::

## Enable client authentication [k8s-fleet-server-enable-client-auth]

Set `spec.http.tls.client.authentication` to `true` on the {{fleet-server}} Agent resource:

```yaml subs=true
apiVersion: agent.k8s.elastic.co/v1alpha1
kind: Agent
metadata:
  name: fleet-server
spec:
  version: {{version.stack}}
  mode: fleet
  fleetServerEnabled: true
  http:
    tls:
      client:
        authentication: true
```

When enabled, ECK does the following:

* Sets the `FLEET_SERVER_CLIENT_AUTH` environment variable to `required` on {{fleet-server}} pods.
* Automatically generates and manages client certificates for the {{fleet-server}}'s internal {{agent}} process and for all {{agents}} that reference this {{fleet-server}}.

Connecting {{agents}} require no additional configuration — ECK manages the full certificate lifecycle automatically.

:::{note}
If you have manually set `FLEET_SERVER_CLIENT_AUTH` in the pod template, that value takes precedence over the ECK-managed setting and the mTLS configuration may not apply as expected.
:::

## Use a custom client certificate for an Elastic Agent [k8s-agent-fleet-server-custom-client-cert]

To provide your own client certificate for an {{agent}} connecting to a {{fleet-server}} with client authentication enabled, set `clientCertificateSecretName` in the `fleetServerRef`. When you provide a custom certificate, ECK automatically configures {{fleet-server}} to trust it — no additional trust configuration is required.

```yaml subs=true
apiVersion: agent.k8s.elastic.co/v1alpha1
kind: Agent
metadata:
  name: elastic-agent
spec:
  version: {{version.stack}}
  mode: fleet
  fleetServerRef:
    name: fleet-server
    clientCertificateSecretName: my-custom-client-cert
```

The referenced secret must contain `tls.crt` and `tls.key` entries:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: my-custom-client-cert
type: kubernetes.io/tls
data:
  tls.crt: <base64-encoded certificate>
  tls.key: <base64-encoded private key>
```

:::{note}
* The secret must be in the same namespace as the resource that references it.
* All components are compatible with PKCS#8 private keys. If you supply a certificate in a different format, verify compatibility with {{fleet-server}} and {{agent}} before use.
:::

## Trust additional client certificate authorities [k8s-fleet-server-client-certificate-authorities]

```{applies_to}
deployment:
  eck: ga 3.7+
```

By default, when client authentication is enabled, ECK configures {{fleet-server}} to trust only ECK-managed client certificates: the certificate of the {{fleet-server}}'s internal {{agent}} process and the client certificates of associated {{agents}}. To also accept client certificates from {{agents}} or clients that ECK doesn't manage, reference a {{k8s}} ConfigMap containing one or more PEM-encoded CA certificates in `spec.http.tls.client.certificateAuthorities`:

```yaml subs=true
apiVersion: agent.k8s.elastic.co/v1alpha1
kind: Agent
metadata:
  name: fleet-server
spec:
  version: {{version.stack}}
  mode: fleet
  fleetServerEnabled: true
  http:
    tls:
      client:
        authentication: true
        certificateAuthorities:
          configMapName: my-client-cas
```

The referenced ConfigMap must contain a `ca.crt` entry with one or more PEM-encoded CA certificates:

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: my-client-cas
data:
  ca.crt: |
    -----BEGIN CERTIFICATE-----
    ...
    -----END CERTIFICATE-----
```

When client authentication is required, ECK adds the CA certificates from the ConfigMap to the client trust bundle alongside the ECK-managed certificates, so {{fleet-server}} accepts client certificates issued by those CAs. ECK watches the ConfigMap and automatically updates the trust bundle and restarts {{fleet-server}} pods when its contents change.

ECK applies these rules when it reads the ConfigMap:

* `spec.http.tls.client.certificateAuthorities` is only supported on {{agent}} resources with `spec.fleetServerEnabled: true` and HTTP TLS enabled.
* The ConfigMap must be in the same namespace as the {{fleet-server}} resource.
* Every certificate in `ca.crt` must be a CA certificate (with the `BasicConstraints` extension set to `CA:TRUE`). If any certificate isn't a CA certificate, none of the certificates in the ConfigMap are trusted. Other PEM blocks are ignored.
* If client authentication isn't required or an Enterprise license isn't enabled, ECK ignores the ConfigMap and emits a warning event.
* If the ConfigMap is missing or invalid, ECK emits an error event and omits it from the trust bundle without blocking pod reconciliation. ECK adds the CAs as soon as the ConfigMap is created or fixed.

## Disable client authentication on Fleet Server [k8s-fleet-server-disable-client-auth]

To turn off client authentication, set `spec.http.tls.client.authentication` to `false` or remove it from the {{fleet-server}} Agent resource:

```yaml
apiVersion: agent.k8s.elastic.co/v1alpha1
kind: Agent
metadata:
  name: fleet-server
spec:
  http:
    tls:
      client:
        authentication: false
```

ECK handles the transition gracefully.
