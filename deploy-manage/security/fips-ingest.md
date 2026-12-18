---
products:
  - id: apm
  - id: elastic-agent
  - id: beats
  - id: fleet-server
  - id: security
applies_to:
  stack: preview 9.1-9.2, ga 9.3+
---

# FIPS mode for Ingest tools [fips-ingest]

{{agent}}, {{fleet-server}}, {{filebeat}}, {{metricbeat}}, {{auditbeat}}, and {{apm-server}} FIPS binaries are built and configured to use FIPS 140 validated cryptography. The FIPS standard and the platforms covered depend on the product and {{stack}} version:

:::{table}
:widths: 4-4-4

| Ingest tool | FIPS 140-2 | FIPS 140-3 |
|---|---|---|
| {{agent}} | 9.1–9.5 on Linux | 9.6+ on Linux, Windows, and macOS |
| {{fleet-server}} | 9.1–9.5 on Linux | 9.6+ on Linux and Windows |
| {{filebeat}}, {{metricbeat}}, and {{auditbeat}} | 9.1–9.5 on Linux | 9.6+ on Linux and Windows |
| {{apm-server}} | 9.1–9.5 on Linux | 9.6+ on Linux |
:::

FIPS 140-3 binaries use the [Go Cryptographic Module](https://go.dev/doc/security/fips140), the native FIPS 140-3 module in the Go standard library, which is validated under the Cryptographic Module Validation Program (CMVP). Specific components and configurations that fall outside the validated module boundary are documented in the [Limitations](#ingest-limitations-all) section.

{applies_to}`stack: ga 9.6+` {{agent}}, {{fleet-server}}, {{filebeat}}, {{metricbeat}}, {{auditbeat}}, and {{apm-server}} are FIPS 140-3 compliant. The 9.6 binaries use module version v1.0.0 (CMVP Certificate [#5247](https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5247)). {{elastic-defend}} uses a different module, described in [{{elastic-defend}} in FIPS mode](#fips-elastic-defend).

## FIPS-compatible binaries and configuration [fips-binaries]

FIPS compatible binaries are available for [download](https://www.elastic.co/downloads) for the following platforms and products:

* **Linux**:
  * **{{agent}} (which includes {{fleet-server}}), {{filebeat}}, and {{metricbeat}}**: Look for the `Linux 64-bit (FIPS)` or `Linux aarch64 (FIPS)` platform option on the product download pages.
  * **{{auditbeat}}**: Look for the `Linux x86_64 (FIPS)` or `Linux aarch64 (FIPS)` platform option on the {{auditbeat}} download page.
  * **{{apm-server}}**: Look for the `Linux x86_64 (FIPS)` or `Linux aarch64 (FIPS)` platform option on the {{apm-server}} download page.
* {applies_to}`stack: ga 9.6+` **Windows**:
  * **{{agent}} (which includes {{fleet-server}}), {{filebeat}}, {{metricbeat}}, and {{auditbeat}}**: Look for the Windows FIPS platform options on the product download pages.
* {applies_to}`stack: ga 9.6+` **macOS**:
  * **{{agent}}**: Look for the macOS FIPS platform options on the {{agent}} download page. The macOS FIPS {{agent}} doesn't include {{fleet-server}}, so it can't run as a {{fleet-server}}. It can enroll in a FIPS {{fleet-server}} running on Linux or Windows.

:::{important}
The default configurations provided in the binaries are FIPS compatible. Be sure to check and understand the implications of changing default configurations.
:::

## How {{fleet}} handles integrations that aren't FIPS compatible [fips-fleet-integrations]

To help you avoid using [integrations that aren't FIPS compatible](#ingest-limitations-integrations) with {{agent}} in FIPS mode, {{fleet}} warns you or blocks them:

* {applies_to}`stack: ga 9.2+` {{fleet}} shows a warning when you add an integration that isn't FIPS compatible to an agent policy with one or more enrolled agents running in FIPS mode. It also shows a warning when you enroll an agent in a policy containing integrations that aren't FIPS compatible. These warnings appear whether or not {{kib}} runs in FIPS mode.
* {applies_to}`stack: ga 9.6+` When {{kib}} runs in [FIPS mode](/deploy-manage/security/fips-kib.md#_enable_fips_mode), {{fleet}} hides integrations that aren't FIPS compatible from the **Integrations** catalog and blocks installing them or adding them to an agent policy. Through the {{fleet}} API, these requests fail unless you set `force: true`. Uploading an integration package that isn't FIPS compatible is always blocked. When only some of an integration's policy templates aren't FIPS compatible, the integration stays available and {{fleet}} shows only its FIPS compatible policy templates.

  Hiding integrations from the catalog requires [{{package-registry}}](/reference/fleet/air-gapped.md#air-gapped-diy-epr) version 1.41.0 or later. If you run your own registry with an earlier version, the integrations stay visible in the catalog, but {{fleet}} still blocks them.

## {{elastic-defend}} in FIPS mode [fips-elastic-defend]

```{applies_to}
stack: ga 9.6+
```

Starting with {{stack}} 9.6.1, you can use [{{elastic-defend}}](integration-docs://reference/endpoint.md) with {{agent}} in FIPS mode. In 9.6.0, {{elastic-defend}} isn't FIPS compatible. The FIPS validated cryptographic module that {{elastic-defend}} uses depends on the operating system:

* **Windows**: {{elastic-defend}} ships and loads the OpenSSL FIPS Provider 3.1.2, which is validated under FIPS 140-3 (CMVP Certificate [#4985](https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/4985)). For FIPS compliance, turn on the Windows FIPS policy **System cryptography: Use FIPS compliant algorithms for encryption, hashing, and signing**. {{elastic-defend}} doesn't check this setting. For file hashing, {{elastic-defend}} uses Windows Cryptography API: Next Generation (CNG), the Windows FIPS validated module.
* **macOS**: {{elastic-defend}} ships and loads the same OpenSSL FIPS Provider 3.1.2 (CMVP Certificate [#4985](https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/4985)).
* **Linux**: {{elastic-defend}} uses the FIPS provider of the host's OpenSSL 3, so the host vendor's FIPS validation applies, for example for Red Hat Enterprise Linux (RHEL) or Ubuntu Pro FIPS. The host needs OpenSSL 3 with its FIPS provider. Without it, {{elastic-defend}} doesn't start. For FIPS compliance, run the host in FIPS mode. {{elastic-defend}} doesn't check whether the host runs in FIPS mode. On a host that doesn't, {{elastic-defend}} runs without a warning.

For the operating environments in which OpenSSL FIPS Provider 3.1.2 was tested, refer to the certificate's [Security Policy](https://csrc.nist.gov/CSRC/media/projects/cryptographic-module-validation-program/documents/security-policies/140sp4985.pdf).

For the limitations that apply to {{elastic-defend}} in FIPS mode, refer to [FIPS limitations for {{elastic-defend}}](#ingest-limitations-defend).

## Limitations [ingest-limitations-all]

### TLS [ingest-limitations-tls]

Only FIPS-approved TLS protocols, cipher suites, and curve types are allowed. For FIPS 140-3 binaries, these are the algorithms approved in the CMVP validation of the Go Cryptographic Module, such as [CMVP Certificate #5247](https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5247). The certificate number changes with each new validation of the module.
* The supported TLS versions are `TLS v1.2` and `TLS v1.3`.
* The supported cipher suites are:
  * `TLS v1.2`: `ECDHE-RSA-AES-128-GCM-SHA256`, `ECDHE-RSA-AES-256-GCM-SHA384`, `ECDHE-ECDSA-AES-128-GCM-SHA256`, `ECDHE-ECDSA-AES-256-GCM-SHA384`
  * `TLS v1.3`: `TLS-AES-128-GCM-SHA256`, `TLS-AES-256-GCM-SHA384`
* The supported curve types are `P-256`, `P-384` and `P-521`.
* The minimum key length is 2048 bits for RSA keys. EC key size is determined by the curve in use.

Support for encrypted private keys is not available, as the cryptographic modules used for decrypting password protected keys are not FIPS validated. If an output or any other component with an SSL key that is password protected is configured, the components will fail to load the key. When running in FIPS mode, you must provide non-encrypted keys.
Be sure to enforce security in your FIPS environments through other means, such as strict file permissions and access controls on the key file itself, for example.

These TLS related restrictions apply to {{agent}}, {{fleet-server}}, {{filebeat}}, {{metricbeat}}, {{auditbeat}}, and {{apm-server}}.

### General output and input limitations (Kerberos protocol) [ingest-inputoutput-limitations]

The Kerberos protocol is not supported for any output or input. This impacts [Filebeat](beats://reference/filebeat/configuration-kerberos.md), [Metricbeat](beats://reference/metricbeat/configuration-kerberos.md), [Auditbeat](beats://reference/auditbeat/configuration-kerberos.md), and {{apm-server}}, as well as output configurations for {{agent}} with {{fleet-server}}.

This also limits the available `sasl.mechanism` values for Kafka connections, including the Kafka output, the {{filebeat}} Kafka input, and the {{metricbeat}} Kafka module:

* {applies_to}`stack: ga 9.6+` `PLAIN`, `SCRAM-SHA-256`, and `SCRAM-SHA-512` are supported.
* {applies_to}`stack: preview 9.1-9.2, ga 9.3-9.5` Only `PLAIN` is supported.


### APM Server [ingest-apm-limitations]

* The [Secrets Keystore](/solutions/observability/apm/apm-server/secrets-keystore-for-secure-settings.md) is not supported.

### Filebeat [ingest-filebeat-limitations]

* The [Secrets Keystore](beats://reference/filebeat/keystore.md) is not supported.
* The [Translate GUID processor](beats://reference/filebeat/processor-translate-guid.md) is not supported.
* The [Fingerprint processor](beats://reference/filebeat/fingerprint.md) does not support the md5 and sha1 methods.
* The [Community ID Network Flowhash processor](beats://reference/filebeat/community-id.md) is not supported.
* The [Azure module](beats://reference/filebeat/filebeat-module-azure.md) including the [Azure eventhub input](beats://reference/filebeat/filebeat-input-azure-eventhub.md) and the [Azure Blob Storage Input](https://www.elastic.co/docs/reference/beats/filebeat/filebeat-input-azure-blob-storage) are not supported. The [Add Cloud Metadata processor](beats://reference/filebeat/add-cloud-metadata.md) does not support the Azure Virtual Machine provider.
* The [Office 365 module (Beta)](beats://reference/filebeat/filebeat-module-o365.md) and the [Office 365 input (Deprecated)](https://www.elastic.co/docs/reference/beats/filebeat/filebeat-input-o365audit) are not supported.
* The [GCP Pub/Sub input](beats://reference/filebeat/filebeat-input-gcp-pubsub.md) and the [Google Cloud Storage input](https://www.elastic.co/docs/reference/beats/filebeat/filebeat-input-gcs) are not supported.
* The [Entity Analytics input](https://www.elastic.co/docs/reference/beats/filebeat/filebeat-input-entity-analytics) is not supported.

### Metricbeat [ingest-metricbeat-limitations]

* The [Secrets Keystore](beats://reference/metricbeat/keystore.md) is not supported.
* The [Translate GUID processor](beats://reference/metricbeat/processor-translate-guid.md) is not supported.
* The [Fingerprint processor](beats://reference/metricbeat/fingerprint.md) does not support the md5 and sha1 methods.
* The [Community ID Network Flowhash processor](beats://reference/metricbeat/community-id.md) is not supported.
* The [Azure module](beats://reference/metricbeat/metricbeat-module-azure.md) is not supported. The [Add Cloud Metadata processor](beats://reference/metricbeat/add-cloud-metadata.md) does not support the Azure Virtual Machine provider.
* The [Google Cloud Platform module](https://www.elastic.co/docs/reference/beats/metricbeat/metricbeat-module-gcp) is not supported.
* The [Beta KVM module](beats://reference/metricbeat/metricbeat-module-kvm.md) is not supported.
* The [Mongo DB module](beats://reference/metricbeat/metricbeat-module-mongodb.md) is not supported.
* The [MySQL](beats://reference/metricbeat/metricbeat-module-mysql.md), [PostgreSQL](beats://reference/metricbeat/metricbeat-module-postgresql.md), [MSSQL](beats://reference/metricbeat/metricbeat-module-mssql.md) and [SQL](beats://reference/metricbeat/metricbeat-module-sql.md) modules are not supported.
* The [Oracle module](beats://reference/metricbeat/metricbeat-module-oracle.md) is not supported.

### Auditbeat [ingest-auditbeat-limitations]

* The [Secrets Keystore](beats://reference/auditbeat/keystore.md) is not supported.
* The [Translate GUID processor](beats://reference/auditbeat/processor-translate-guid.md) is not supported.
* The [Fingerprint processor](beats://reference/auditbeat/fingerprint.md) does not support the md5 and sha1 methods.
* The [Community ID Network Flowhash processor](beats://reference/auditbeat/community-id.md) is not supported.
* The [Add Cloud Metadata processor](beats://reference/auditbeat/add-cloud-metadata.md) does not support the Azure Virtual Machine provider.
* The [File Integrity module](beats://reference/auditbeat/auditbeat-module-file_integrity.md) and the [System `process` dataset](beats://reference/auditbeat/auditbeat-dataset-system-process.md) do not support the `md5`, `sha1`, and `blake2b_*` values in `hash_types`, and the default value is `sha256` instead of `sha1`. If you configure an unsupported hash type, the module fails to start. `xxh64` is still allowed, but it is not a cryptographic hash.
* The [File Integrity module](beats://reference/auditbeat/auditbeat-module-file_integrity.md) `file_parsers` setting does not populate the `import_hash`, `imphash`, `symhash`, and `go_import_hash` fields for ELF, Mach-O, and PE files. The other fields depend on the version:
  * {applies_to}`stack: ga 9.5+` All other fields are available.
  * {applies_to}`stack: ga 9.1-9.4` Only the `sections` fields and `go_stripped` are populated. The `imports` and `go_imports` lists and their entropy fields (`imports_names_entropy`, `imports_names_var_entropy`, `go_imports_names_entropy`, and `go_imports_names_var_entropy`) are not available.
* The [System `socket` dataset](beats://reference/auditbeat/auditbeat-dataset-system-socket.md) does not populate `network.community_id`.

### {{agent}} and {{fleet-server}} [ingest-limitations-agent]

When you use {{agent}} and {{fleet-server}}, these limitations apply:
* Some Elastic integrations are not FIPS compatible, as they depend on functionality that is not supported for FIPS configuration. In general, when using {{agent}} and {{fleet-server}}, the same restrictions listed previously for {{metricbeat}}, {{filebeat}}, and {{auditbeat}} modules, inputs, datasets, and processors apply.
* The [File Integrity Monitoring integration](integration-docs://reference/fim.md) fails to start on FIPS builds when its `hash_types` setting includes `sha1`. Integration versions earlier than 1.19.0 set `sha1` by default, and policies created with those versions keep it after an upgrade. For the supported hash types and how to update existing policies, refer to the integration's [Hash algorithms](integration-docs://reference/fim.md#hash-algorithms) section.
* Agent upgrade artifact verification uses GPG signature checking, which is outside the validated FIPS module boundary.
* Browser Synthetics monitors are not supported in FIPS mode.
* {applies_to}`stack: ga 9.6+` Lightweight Synthetics monitors don't support NTLM authentication for HTTP monitors.
* {applies_to}`stack: preview 9.1-9.2, ga 9.3-9.5` Lightweight Synthetics monitors are not supported, because {{heartbeat}} is not included in the {{agent}} FIPS build.

#### {{agent}} configured as an OTel Collector [ingest-limitations-edot]

::::{applies-switch}

:::{applies-item} stack: ga 9.3+
When you run [{{agent}} configured as an OTel Collector](/reference/fleet/otel-agent.md), these additional limitations apply:

* **Azure integrations**: PKCS#12 (`.pfx`) client certificates are not supported for Azure Active Directory authentication. Use client secrets, workload identity, managed identity, or PEM-encoded certificate and key files instead.
* {applies_to}`stack: ga 9.4+` **Kafka metrics receiver**: SASL GSSAPI (Kerberos) is not supported. Use SASL/PLAIN or SASL/SCRAM over TLS, or mTLS. In 9.4.0 and 9.4.1, SASL/SCRAM uses cryptography outside the validated FIPS module boundary, so use SASL/PLAIN over TLS or mTLS instead.
* **Kafka receiver** and **Kafka exporter**: Not included in FIPS builds in 9.3, 9.4.0–9.4.8, and 9.5.0–9.5.4. Included starting in 9.4.9, 9.5.5, and 9.6.0. When included, SASL GSSAPI (Kerberos) is not supported. Use SASL/PLAIN or SASL/SCRAM over TLS, or mTLS.
* **Prometheus receiver**: Not included in FIPS builds.
* The following receivers are not supported in FIPS mode:
  * **MongoDB receiver**
  * **MySQL receiver**
  * **Microsoft SQL Server receiver**
* **Kerberos authentication for beat receivers**: Kerberos/GSSAPI authentication for beat receivers ({{filebeat}} receiver, {{metricbeat}} receiver) is not supported.
* **API key authentication extension**: Uses a PBKDF2 implementation outside the validated FIPS module boundary when active, so it is not supported in FIPS mode.

If you are using a component not listed here and are unsure whether it is supported in FIPS mode, contact [Elastic Support](https://www.elastic.co/support).
:::

:::{applies-item} stack: preview 9.1-9.2
Running [{{agent}} configured as an OTel Collector](/reference/fleet/otel-agent.md) is not supported in FIPS mode. This includes all receivers, such as the {{filebeat}} receiver, the {{metricbeat}} receiver, and the [Prometheus receiver](https://www.elastic.co/docs/reference/integrations/prometheus).
:::

::::

### {{elastic-defend}} [ingest-limitations-defend]

```{applies_to}
stack: ga 9.6+
```

Starting with {{stack}} 9.6.1, when you use [{{elastic-defend}} with {{agent}} in FIPS mode](#fips-elastic-defend), these limitations apply:

* {{elastic-defend}} doesn't collect MD5 or SHA-1 file hashes:
  * If an [MD5 or SHA-1 advanced setting](/solutions/security/configure-elastic-defend/configure-data-volume-for-elastic-endpoint.md#md5-sha1-hashes) is turned on, the `configure_hashes` action fails in the policy response and {{elastic-defend}} shows a degraded status. The same happens when a trusted application, {{elastic-endpoint}} exception, event filter, or blocklist entry references an MD5 or SHA-1 field. The status recovers when you turn off the setting or remove the entries.
  * Conditions on MD5 or SHA-1 fields never match, except a top-level `does not exist` condition, which always matches. An entry that relies on that condition can match more events than you intend. Use SHA-256 hashes instead.
* {{elastic-defend}} ignores output TLS settings that FIPS mode doesn't allow, such as TLS 1.0 or 1.1, cipher suites with RSA key exchange or ChaCha20, or the X25519 curve:
  * It keeps the allowed values in those settings.
  * It reports a warning for the `load_config` action, so the policy response shows a warning for every protection and {{elastic-defend}} shows a degraded status.
  * The status recovers when you remove the unsupported settings.
* To switch a host between the FIPS and non-FIPS {{agent}}, [uninstall {{agent}}](/solutions/security/configure-elastic-defend/uninstall-elastic-agent.md) and install the other package. If tamper protection is on, the uninstall requires the uninstall token. Upgrading {{agent}} doesn't switch between the FIPS and non-FIPS packages.

### Elastic integrations that are not FIPS compatible [ingest-limitations-integrations]

The following {{fleet}}-managed Elastic integrations use cryptographic implementations outside Go's validated FIPS module boundary for core functionality. These integrations cannot be used in FIPS environments, even if combined with other ingest tools that offer FIPS mode. For how {{fleet}} warns about or blocks these integrations, refer to [How {{fleet}} handles integrations that aren't FIPS compatible](#fips-fleet-integrations).

For limitations that apply when {{agent}} is configured as an OTel Collector, refer to [{{agent}} configured as an OTel Collector](#ingest-limitations-edot).

- [Azure Logs Integration (v2 preview)](integration-docs://reference/azure/events.md)
- [Azure Event Hub Input](integration-docs://reference/azure/eventhub.md)
- [Microsoft Foundry Integration](integration-docs://reference/azure_ai_foundry.md)
- [Azure App Service Integration](integration-docs://reference/azure_app_service.md)
- [Azure Application Insights Integration](integration-docs://reference/azure_application_insights.md)
- [Azure Billing Metrics Integration](integration-docs://reference/azure_billing.md)
- [Azure Functions Integration](integration-docs://reference/azure_functions.md)
- [Custom Azure Logs Integration](integration-docs://reference/azure_logs.md)
- [Azure Resource Metrics Integration](integration-docs://reference/azure_metrics.md)
- [Azure OpenAI Integration](integration-docs://reference/azure_openai.md)
- [SQL Input](integration-docs://reference/sql.md)
- [PostgreSQL Integration](integration-docs://reference/postgresql.md)
- [MongoDB Integration](integration-docs://reference/mongodb.md)
- [MySQL Integration](integration-docs://reference/mysql.md)
- [Microsoft SQL Server Integration](integration-docs://reference/microsoft_sqlserver.md)
- [Oracle Integration](integration-docs://reference/oracle.md)
- {applies_to}`stack: preview 9.1-9.2, ga 9.3-9.5` [Elastic Defend](integration-docs://reference/endpoint.md). For 9.6.1 and later, refer to [{{elastic-defend}} in FIPS mode](#fips-elastic-defend).
