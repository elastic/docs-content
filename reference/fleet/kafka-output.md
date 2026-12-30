---
navigation_title: Kafka
mapped_pages:
  - https://www.elastic.co/guide/en/fleet/current/kafka-output.html
applies_to:
  stack: ga
  serverless: ga
products:
  - id: fleet
  - id: elastic-agent
---

# Kafka output [kafka-output]


The Kafka output sends events to Apache Kafka. Starting in 9.4.0, the Kafka client uses franz-go instead of Sarama, and some options are no longer configurable.

**Compatibility:** This output can connect to Kafka version 0.8.2.0 and later. Older versions might work as well, but are not supported.

:::{admonition} Kafka timestamps and {{agent}}
* Kafka 3.6+ introduces stricter timestamp validation with the introduction of two new broker/topic-level properties: [log.message.timestamp.before.max.ms](https://docs.confluent.io/platform/current/installation/configuration/topic-configs.html#message-timestamp-before-max-ms) and
[log.message.timestamp.after.max.ms](https://docs.confluent.io/platform/current/installation/configuration/topic-configs.html#message-timestamp-after-max-ms).

  These properties limit the time difference between the message timestamp (from {{agent}}) and the Kafka broker receive time.
  Messages can be rejected if the values are exceeded and `log.message.timestamp.type=CreateTime` is set.

  These checks are ignored if `log.message.timestamp.type=LogAppendTime` is set.

* For Kafka version 0.10.0.0+ the message creation timestamp is set by {{agent}} and equals the initial timestamp of the event. This behavior affects the retention policy in Kafka. For example, if an {{agent}} event was created 2 weeks ago, the retention policy is set to 7 days and the message from {{agent}} arrives to Kafka today, it is immediately discarded because the timestamp value is before the last 7 days.

  You can change this behavior by setting timestamps on message arrival instead.
  The message is not discarded but kept for 7 more days. Set `log.message.timestamp.type` to `LogAppendTime` (default `CreateTime`) in the Kafka configuration.
:::

This example configures a Kafka output called `kafka-output` in the {{agent}} `elastic-agent.yml` file, with settings as described further in:

```yaml
outputs:
  kafka-output:
    type: kafka
    hosts:
      - 'kafka1:9092'
      - 'kafka2:9092'
      - 'kafka3:9092'
    client_id: Elastic
    version: 1.0.0
    compression: gzip
    compression_level: 4
    username: <my-kafka-username>
    password: <my-kakfa-password>
    sasl:
      mechanism: SCRAM-SHA-256
    partition:
      round_robin:
        group_events: 1
    topic: 'elastic-agent'
    headers:
    - key: "some-key"
      value: "some value"
    - key: "another-key"
      value: "another value"
    timeout: 30
    broker_timeout: 30
    required_acks: 1
    ssl:
      verification_mode: full
```

## Kafka output and using {{ls}} to index data to {{es}} [_kafka_output_and_using_ls_to_index_data_to_es]

If you are considering using {{ls}} to ship the data from `kafka` to {{es}}, be aware the structure of the documents sent from {{agent}} to `kafka` must not be modified by {{ls}}. We suggest disabling `ecs_compatibility` on both the `kafka` input and the `json` codec in order to make sure the input doesn’t edit the fields and their contents.

The data streams set up by the integrations expect to receive events having the same structure and field names as they were sent directly from an {{agent}}.

Refer to [{{ls}} output for {{agent}}](/reference/fleet/logstash-output.md) documentation for more details.

```yaml
inputs {
  kafka {
    ...
    ecs_compatibility => "disabled"
    codec => json { ecs_compatibility => "disabled" }
    ...
  }
}
...
```


## Kafka output configuration settings [_kafka_output_configuration_settings]

The `kafka` output supports the following settings, grouped by category. Many of these settings have sensible defaults that allow you to run {{agent}} with minimal configuration.

* [Commonly used settings](#output-kafka-commonly-used-settings)
* [Authentication settings](#output-kafka-authentication-settings)
* [Memory queue settings](#output-kafka-memory-queue-settings)
* [Topics settings](#output-kafka-topics-settings)
* [Partition settings](#output-kafka-partition-settings)
* [Header settings](#output-kafka-header-settings)
* [Other configuration settings](#output-kafka-configuration-settings)

## Commonly used settings [output-kafka-commonly-used-settings]

`enabled` $$$output-kafka-enabled-setting$$$
:   (boolean) Enables or disables the output. If set to `false`, the output is disabled.

`hosts` $$$kafka-hosts-setting$$$
:   The addresses your {{agent}}s will use to connect to one or more Kafka brokers.

    Following is an example `hosts` setting with three hosts defined:

    ```yml
    hosts:
      - 'localhost:9092'
      - 'mykafkahost01:9092'
      - 'mykafkahost02:9092'
    ```
`version` $$$kafka-version-setting$$$
:   Kafka protocol version that {{agent}} will request when connecting. Defaults to 1.0.0.

    The protocol version controls the Kafka client features available to {{agent}}; it does not prevent {{agent}} from connecting to Kafka versions newer than the protocol version.


## Authentication settings [output-kafka-authentication-settings]

`username` $$$kafka-username-setting$$$
:   The username for connecting to Kafka. If username is configured, the password must be configured as well.

`password` $$$kafka-password-setting$$$
:   The password for connecting to Kafka.

`sasl.mechanism` $$$kafka-sasl.mechanism-setting$$$
:   The SASL mechanism to use when connecting to Kafka. It can be one of:
    * `PLAIN` for SASL/PLAIN.
    * `SCRAM-SHA-256` for SCRAM-SHA-256.
    * `SCRAM-SHA-512` for SCRAM-SHA-512.
    * {applies_to}`stack: ga 9.6+` `OAUTHBEARER` for SASL/OAUTHBEARER, which authenticates with an OAuth 2.0 access token. Can't be combined with `username` and `password`. To get the token from your authorization server, use the [OAuth 2.0 settings](#output-kafka-oauth2-settings).

    If `sasl.mechanism` is not set, `PLAIN` is used if `username` and `password` are provided. Otherwise, SASL authentication isn't used.

    {applies_to}`stack: ga 9.7+` To authenticate with Kerberos, leave `sasl.mechanism` unset and use the [Kerberos settings](#output-kafka-kerberos-settings).

    {applies_to}`stack: ga 9.7+` To authenticate with an access token that you get outside of {{agent}}, set `sasl.mechanism` to `OAUTHBEARER` and use the [bearer token settings](#output-kafka-bearer-token-settings).

`ssl` $$$kafka-ssl-setting$$$
:   When sending data to a secured cluster through the `kafka` output, {{agent}} can use SSL/TLS. For a list of available settings, refer to [SSL/TLS](/reference/fleet/elastic-agent-ssl-configuration.md), specifically the settings under [Table 7, Common configuration options](/reference/fleet/elastic-agent-ssl-configuration.md#common-ssl-options) and [Table 8, Client configuration options](/reference/fleet/elastic-agent-ssl-configuration.md#client-ssl-options).


### OAuth 2.0 settings [output-kafka-oauth2-settings]
```{applies_to}
stack: ga 9.6+
```

To authenticate to Kafka with OAuth 2.0, set `sasl.mechanism` to `OAUTHBEARER` and configure an OAuth 2.0 client under `auth.oauth2client`. {{agent}} requests an access token from your authorization server, uses it to authenticate to Kafka, and requests a new token before the current one expires.

{applies_to}`stack: ga 9.7+` If you get the access token outside of {{agent}}, for example as a Kubernetes projected service account token, use the [bearer token settings](#output-kafka-bearer-token-settings) instead.

OAuth 2.0 authentication works only when the inputs that send data to the output run as [Beat receivers](/reference/fleet/elastic-agent-as-otel-collector.md#beat-receivers) in the OpenTelemetry (OTel) runtime of {{agent}}.

{{agent}} supports two OAuth 2.0 grant types:

* **Client credentials** (default): {{agent}} authenticates to the authorization server with a client ID and a client secret.
* **JWT bearer** ([RFC 7523](https://datatracker.ietf.org/doc/html/rfc7523)): {{agent}} authenticates to the authorization server with a JSON Web Token (JWT) that it signs with your private key.

This example configures a Kafka output that uses the client credentials grant:

```yaml
outputs:
  kafka-output:
    type: kafka
    hosts:
      - 'kafka1:9093'
    topic: 'elastic-agent'
    sasl:
      mechanism: OAUTHBEARER
    auth:
      oauth2client:
        token_url: https://auth.example.com/oauth2/token
        client_id: <my-client-id>
        client_secret: <my-client-secret>
        scopes:
          - kafka
```

`auth.oauth2client.token_url`
:   (string) **Required**. The URL of the token endpoint of your OAuth 2.0 authorization server.

`auth.oauth2client.client_id`
:   (string) **Required** unless you set `client_id_file`. The client ID that your authorization server issued for {{agent}}.

`auth.oauth2client.client_id_file`
:   (string) The path to a file that contains the client ID. {{agent}} reads the file each time it requests a token, so you can rotate the client ID by updating the file. Takes precedence over `client_id`.

`auth.oauth2client.client_secret`
:   (string) **Required** for the client credentials grant, unless you set `client_secret_file`. The client secret that your authorization server issued for {{agent}}.

`auth.oauth2client.client_secret_file`
:   (string) The path to a file that contains the client secret. {{agent}} reads the file each time it requests a token, so you can rotate the secret by updating the file. Takes precedence over `client_secret`.

`auth.oauth2client.grant_type`
:   (string) The OAuth 2.0 grant type. Set to `client_credentials` for the client credentials grant or `urn:ietf:params:oauth:grant-type:jwt-bearer` for the JWT bearer grant.

    **Default:** `client_credentials`

`auth.oauth2client.scopes`
:   (list of strings) The scopes to request with the access token.

`auth.oauth2client.endpoint_params`
:   Additional parameters to send to the token endpoint, as a map of parameter names to lists of values. For example:

    ```yaml
    endpoint_params:
      audience:
        - kafka-cluster
    ```

`auth.oauth2client.timeout`
:   (string) How long to wait for a response from the token endpoint, for example `10s`.

`auth.oauth2client.expiry_buffer`
:   (string) How long before the access token expires that {{agent}} requests a new one.

    **Default:** `5m`

`auth.oauth2client.tls`
:   TLS settings for the connection to the authorization server. These settings are separate from the `ssl` settings of the output, and use the OpenTelemetry names, such as `ca_file`, `cert_file`, `key_file`, and `insecure_skip_verify`. For the full list, refer to the [OpenTelemetry TLS configuration settings](https://github.com/open-telemetry/opentelemetry-collector/blob/main/config/configtls/README.md).

#### JWT bearer grant settings [output-kafka-oauth2-jwt-bearer-settings]

The following settings apply only to the JWT bearer grant:

`auth.oauth2client.client_certificate_key`
:   (string) **Required** for the JWT bearer grant, unless you set `client_certificate_key_file`. The PEM-encoded RSA private key that {{agent}} uses to sign the JWT.

`auth.oauth2client.client_certificate_key_file`
:   (string) The path to a PEM file that contains the private key. {{agent}} reads the file each time it requests a token, so you can rotate the key by updating the file. Takes precedence over `client_certificate_key`.

`auth.oauth2client.client_certificate_key_id`
:   (string) The key ID (`kid`) to include in the JWT.

`auth.oauth2client.signature_algorithm`
:   (string) The algorithm used to sign the JWT. Can be `RS256`, `RS384`, or `RS512`.

    **Default:** `RS256`

`auth.oauth2client.iss`
:   (string) The issuer (`iss`) claim of the JWT.

    **Default:** the client ID

`auth.oauth2client.audience`
:   (string) The audience (`aud`) claim of the JWT.

    **Default:** the value of `token_url`

`auth.oauth2client.claims`
:   (map) Additional claims to include in the JWT.


### Bearer token settings [output-kafka-bearer-token-settings]
```{applies_to}
stack: ga 9.7+
```

To authenticate to Kafka with an access token that you get outside of {{agent}}, such as a Kubernetes projected service account token, set `sasl.mechanism` to `OAUTHBEARER` and configure the token under `auth.bearertoken`. Unlike the [OAuth 2.0 settings](#output-kafka-oauth2-settings), {{agent}} doesn't request or renew the token. It uses the token that you provide. You can't use `auth.bearertoken` and `auth.oauth2client` in the same output.

You can provide the token in a file or directly in the configuration. When you use a file, {{agent}} watches it for changes and uses the new token the next time it authenticates to Kafka. To rotate the token, update the file before the current token expires.

Bearer token authentication works only when the inputs that send data to the output run as [Beat receivers](/reference/fleet/elastic-agent-as-otel-collector.md#beat-receivers) in the OpenTelemetry (OTel) runtime of {{agent}}.

This example configures a Kafka output that reads the token from a file and keeps checking for the file if it doesn't exist when {{agent}} starts:

```yaml
outputs:
  kafka-output:
    type: kafka
    hosts:
      - 'kafka1:9093'
    topic: 'elastic-agent'
    sasl:
      mechanism: OAUTHBEARER
    auth:
      bearertoken:
        filename: /var/run/secrets/tokens/kafka-token
        retry_on_failure:
          enabled: true
          interval: 5s
```

`auth.bearertoken.filename`
:   (string) **Required** unless you set `token`. The path to a file that contains the token. {{agent}} uses the first non-empty line that doesn't start with `#`, and ignores any text after the first space or tab on that line, so you can add comments after the token. If you also set `token`, `filename` takes precedence.

    By default, if the file doesn't exist or is empty when {{agent}} starts, {{agent}} reports an error and can't authenticate to Kafka. If the file is created after {{agent}} starts, use `retry_on_failure`. If a later update to the file can't be read, {{agent}} keeps using the last token that it read.

`auth.bearertoken.token`
:   (string) **Required** unless you set `filename`. The access token that {{agent}} uses to authenticate to Kafka, set directly in the configuration. To rotate the token, update the configuration.

`auth.bearertoken.retry_on_failure.enabled`
:   (boolean) Optional. Whether {{agent}} keeps checking for the file set in `filename` when the file doesn't exist at startup, for example because it's created after {{agent}} starts. Requires `filename`.

    **Default:** `false`

`auth.bearertoken.retry_on_failure.interval`
:   (string) **Required** when `retry_on_failure.enabled` is `true`. How long to wait between checks for the file, for example `5s`.

`auth.bearertoken.retry_on_failure.max_retries`
:   (int) Optional. The maximum number of times to check for the file again. `0` means that {{agent}} keeps checking until the file exists.

    **Default:** `0`

`auth.bearertoken.wait_for_token_file`
:   (boolean) Optional. Whether {{agent}} waits until it reads the token file before it starts sending data. Requires `filename` and `retry_on_failure.enabled: true`.

    When this setting is `true`, none of the inputs that run as Beat receivers send data while {{agent}} waits, including inputs that use other outputs, because the OTel runtime doesn't start until the token file is read.

    With the default `retry_on_failure.max_retries` of `0`, {{agent}} waits until the file exists. If you set `max_retries` and the file still doesn't exist after that many checks, the inputs that run as Beat receivers don't start. {{agent}} restarts the OTel runtime, which checks for the file again. The delay between restarts grows to at most 10 seconds.

    When this setting is `false`, {{agent}} checks for the file in the background, and only authentication to Kafka fails until the file is read. If you set `max_retries` and the file still doesn't exist after that many checks, {{agent}} stops checking for the file, and authentication to Kafka keeps failing. To recover, restart {{agent}}.

    **Default:** `false`


### Kerberos settings [output-kafka-kerberos-settings]
```{applies_to}
stack: ga 9.7+
```

If your Kafka cluster uses Kerberos, {{agent}} can authenticate to it as a Kerberos principal, with either a password or a keytab file. To set this up, add a `kerberos` section to the output. This section holds all the credentials that {{agent}} needs, and {{agent}} selects the matching SASL mechanism (GSSAPI) for you. Leave `sasl.mechanism` and the output's `username` and `password` settings unset.

Before you configure Kerberos authentication, make sure that:

* Your `krb5.conf` file, and your keytab file if you use one, exist on each {{agent}} host that sends data to the output.
* {{agent}} doesn't run in FIPS mode. Kerberos authentication isn't supported in FIPS mode. For details, refer to [FIPS limitations](/deploy-manage/security/fips-ingest.md#ingest-inputoutput-limitations).

This example configures a Kafka output that authenticates with a principal name and password:

```yaml
outputs:
  kafka-output:
    type: kafka
    hosts:
      - 'kafka1.example.com:9092'
    topic: 'elastic-agent'
    kerberos:
      auth_type: password
      username: <my-principal>
      password: <my-password>
      config_path: /etc/krb5.conf
      realm: EXAMPLE.COM
      service_name: kafka
```

To authenticate with a keytab file instead, use this `kerberos` section:

```yaml
    kerberos:
      auth_type: keytab
      username: <my-principal>
      keytab: /etc/security/elastic-agent.keytab
      config_path: /etc/krb5.conf
      realm: EXAMPLE.COM
      service_name: kafka
```

`kerberos.enabled`
:   (boolean) Turns Kerberos authentication on or off. Kerberos authentication is on when the `kerberos` section is present, unless you set `enabled` to `false`.

    **Default:** `true`

`kerberos.auth_type`
:   (string) **Required**. How {{agent}} authenticates with the Kerberos Key Distribution Center (KDC). Set to `password` to authenticate with a principal name and password, or to `keytab` to authenticate with a keytab file.

`kerberos.username`
:   (string) **Required**. The name of the principal that {{agent}} authenticates as. With the `keytab` authentication type, this is the principal whose keys the keytab contains.

`kerberos.password`
:   (string) **Required** for the `password` authentication type. The password of the principal.

`kerberos.keytab`
:   (string) **Required** for the `keytab` authentication type. The path to the keytab file on the {{agent}} host.

`kerberos.config_path`
:   (string) **Required**. The path to the `krb5.conf` file on the {{agent}} host. {{agent}} uses this file to find the KDC.

`kerberos.realm`
:   (string) **Required**. The Kerberos realm, for example `EXAMPLE.COM`.

`kerberos.service_name`
:   (string) The Kerberos service name of the Kafka brokers, usually `kafka`. {{agent}} combines it with the host name of each broker to request a service ticket, for example `kafka/kafka1.example.com`.

`kerberos.enable_krb5_fast`
:   (boolean) Turns on Kerberos Flexible Authentication Secure Tunneling (FAST). FAST might conflict with some Active Directory installations.

    **Default:** `false`


## Memory queue settings [output-kafka-memory-queue-settings]

The memory queue keeps all events in memory.

The memory queue waits for the output to acknowledge or drop events. If the queue is full, no new events can be inserted into the memory queue. Only after the signal from the output will the queue free up space for more events to be accepted.

The memory queue is controlled by the parameters `flush.min_events` and `flush.timeout`. `flush.min_events` gives a limit on the number of events that can be included in a single batch, and `flush.timeout` specifies how long the queue should wait to completely fill an event request. If the output supports a `bulk_max_size` parameter, the maximum batch size will be the smaller of `bulk_max_size` and `flush.min_events`.

`flush.min_events` is a legacy parameter, and new configurations should prefer to control batch size with `bulk_max_size`. As of 8.13, there is never a performance advantage to limiting batch size with `flush.min_events` instead of `bulk_max_size`.

In synchronous mode, an event request is always filled as soon as events are available, even if there are not enough events to fill the requested batch. This is useful when latency must be minimized. To use synchronous mode, set `flush.timeout` to 0.

For backwards compatibility, synchronous mode can also be activated by setting `flush.min_events` to 0 or 1. In this case, batch size will be capped at 1/2 the queue capacity.

In asynchronous mode, an event request will wait up to the specified timeout to try and fill the requested batch completely. If the timeout expires, the queue returns a partial batch with all available events. To use asynchronous mode, set `flush.timeout` to a positive duration, for example 5s.

This sample configuration forwards events to the output when there are enough events to fill the output’s request (usually controlled by `bulk_max_size`, and limited to at most 512 events by `flush.min_events`), or when events have been waiting for

```yaml
  queue.mem.events: 4096
  queue.mem.flush.min_events: 512
  queue.mem.flush.timeout: 5s
```

`queue.mem.events` $$$output-kafka-queue.mem.events-setting$$$
:   The number of events the queue can store. This value should be evenly divisible by the smaller of `queue.mem.flush.min_events` or `bulk_max_size` to avoid sending partial batches to the output.

    **Default:** `3200 events`

`queue.mem.flush.min_events` $$$output-kafka-queue.mem.flush.min_events-setting$$$
:   `flush.min_events` is a legacy parameter, and new configurations should prefer to control batch size with `bulk_max_size`. As of 8.13, there is never a performance advantage to limiting batch size with `flush.min_events` instead of `bulk_max_size`

    **Default:** `1600 events`

`queue.mem.flush.timeout` $$$output-kafka-queue.mem.flush.timeout-setting$$$
:   (int) The maximum wait time for `queue.mem.flush.min_events` to be fulfilled. If set to 0s, events are available to the output immediately.

    **Default:** `10s`


## Topic settings [output-kafka-topics-settings]

Use these options to set the Kafka topic for each {{agent}} event.

`topic` $$$kafka-topic-setting$$$
:   The default Kafka topic used for produced events.

    You can set a static topic, for example `elastic-agent`, or you can use a format string to set a topic dynamically based on an [Elastic Common Schema (ECS)](ecs://reference/index.md) field. Available fields include:

    * `data_stream.type`
    * `data_stream.dataset`
    * `data_stream.namespace`
    * `@timestamp`
    * `event.dataset`
    
    For example:
    
    ```yaml
    topic: '%{[data_stream.type]}'
    ```

    You can also set a custom field. This is useful if you need to construct a more complex or structured topic name. For example, this configuration uses the `fields.kafka_topic` custom field to set the topic for each event:

    ```yaml
    topic: '%{[fields.kafka_topic]}'
    ```
    
    To set a dynamic topic value for outputting {{agent}} data to Kafka, you can add the [`add_fields` processor](/reference/fleet/add_fields-processor.md) to the input configuration settings of your standalone {{agent}}.
    
    For example, the following `add_fields` processor creates a dynamic topic value for the `fields.kafka_topic` field by interpolating multiple [data stream fields](ecs://reference/ecs-data_stream.md):

    ```yaml
    - add_fields:
        target: ''
        fields: 
          kafka_topic: '%{[data_stream.type]}-%{[data_stream.dataset]}-%{[data_stream.namespace]}' <1>
    ```
    1. Depending on the values of the data stream fields, this generates topic names such as `logs-nginx.access-production` or `metrics-system.cpu-staging` as the value of the custom `kafka_topic` field.

    For more information, refer to [](/reference/fleet/agent-processors.md).


## Partition settings [output-kafka-partition-settings]

The number of partitions created is set automatically by the Kafka broker based on the list of topics. Records are then published to partitions either randomly, in round-robin order, or according to a calculated hash. The default is hash partitioner.

In the following example, after each event is published to a partition, the partitioner selects the next partition in round-robin fashion.

```yaml
    partition:
      round_robin:
        group_events: 1
```

`random.group_events` $$$kafka-random.group-events-setting$$$
:   (int) Sets the number of events to be published to the same partition, before the partitioner selects a new partition by random. The default value is 1 meaning after each event a new partition is picked randomly.

`round_robin.group_events` $$$kafka-round_robin.group_events-setting$$$
:   (int) Sets the number of events to be published to the same partition, before the partitioner selects the next partition. The default value is 1 meaning after each event the next partition will be selected.

`hash.hash` $$$kafka-hash.hash-setting$$$
:   ([]string) List of fields used to compute the partitioning hash value from. If no field is configured, the events key value will be used.

`hash.random` $$$kafka-hash.random-setting$$$
:   (bool) Randomly distribute events if no hash or key value can be computed. The default value is `true`.


## Header settings [output-kafka-header-settings]

A header is a key-value pair, and multiple headers can be included with the same key. Only string values are supported. These headers will be included in each produced Kafka message.

`key` $$$kafka-key-setting$$$
:   The key to set in the Kafka header.

`value` $$$kafka-value-setting$$$
:   The value to set in the Kafka header.

`client_id` $$$kafka-client_id-setting$$$
:   The configurable ClientID used for logging, debugging, and auditing purposes. The default is `Elastic`. The Client ID is part of the protocol to identify where the messages are coming from.


## Other configuration settings [output-kafka-configuration-settings]

You can specify these various other options in the `kafka-output` section of the agent configuration file.

`backoff.init` $$$output-kafka-backoff.init-setting$$$
:   (string) The number of seconds to wait before trying to reconnect to Kafka after a network error. After waiting `backoff.init` seconds, {{agent}} tries to reconnect. If the attempt fails, the backoff timer is increased exponentially up to `backoff.max`. After a successful connection, the backoff timer is reset.

    **Default:** `1s`

`backoff.max` $$$kafka-backoff.max-setting$$$
:   (string) The maximum number of seconds to wait before attempting to connect to Kafka after a network error.

    **Default:** `60s`

`broker_timeout` $$$kafka-broker_timeout-setting$$$
:   The maximum length of time a Kafka broker waits for the required number of ACKs before timing out (see the `required_acks` setting further in).

    **Default:** `10` (seconds)

`bulk_flush_frequency` $$$kafka-bulk_flush_frequency-setting$$$ {applies_to}`stack: removed 9.4.0+`
:   (int) Duration to wait before sending bulk Kafka request. `0` is no delay.

    **Default:** `0`
    
    :::{note}
    :applies_to: stack: ga 9.4.0+
    Starting in 9.4.0, the Kafka client uses franz-go, so `bulk_flush_frequency` no longer applies.
    :::

`bulk_max_size` $$$kafka-bulk_max_size-setting$$$
:   (int) The maximum number of events to bulk in a single Kafka request.

    **Default:** `2048`

`channel_buffer_size` $$$kafka-channel_buffer_size-setting$$$ {applies_to}`stack: removed 9.4.0+`
:   (int) Per Kafka broker number of messages buffered in output pipeline.

    **Default:** `256`

    :::{note}
    :applies_to: stack: ga 9.4.0+
    Starting in 9.4.0, the Kafka client uses franz-go, so `channel_buffer_size` no longer applies.
    :::

    

`codec` $$$kafka-codec-setting$$$
:   Output codec configuration. You can specify either the `json` or `format` codec. By default the `json` codec is used.
    **`json.pretty`**: If `pretty` is set to true, events will be nicely formatted. The default is false.
    **`json.escape_html`**: If `escape_html` is set to true, html symbols will be escaped in strings. The default is false.
    Example configuration that uses the `json` codec with pretty printing enabled to write events to the console:

    ```yml
    output.console:
      codec.json:
        pretty: true
        escape_html: false
    ```

    **`format.string`**: Configurable format string used to create a custom formatted message.
    Example configurable that uses the `format` codec to print the events timestamp and message field to console:

    ```yml
    output.console:
      codec.format:
        string: '%{[@timestamp]} %{[message]}'
    ```

`compression` $$$kafka-compression-setting$$$
:   Select a compression codec to use. Supported codecs are `snappy`, `lz4` and `gzip`.

`compression_level` $$$kafka-compression_level-setting$$$
:   For the `gzip` codec you can choose a compression level. The level must be in the range of `1` (best speed) to `9` (best compression).
    Increasing the compression level reduces the network usage but increases the CPU usage.

    **Default:** `4`.

`keep_alive` $$$kafka-keep_alive-setting$$$
:   (string) The keep-alive period for an active network connection. If `0s`, keep-alives are disabled.

    **Default:** `0s`

`max_message_bytes` $$$kafka-max_message_bytes-setting$$$
:   (int) The maximum permitted size of JSON-encoded messages. Bigger messages will be dropped. This value should be equal to or less than the broker’s `message.max.bytes`.

    **Default:** `1000000` (bytes)

`metadata` $$$kafka-metadata-setting$$$
:   Kafka metadata update settings. The metadata contains information about brokers, topics, partition, and active leaders to use for publishing.

    `refresh_frequency`
    :   Metadata refresh interval. Defaults to 10 minutes.

    :::{note}
    :applies_to: stack: ga 9.4.0+
    Starting in 9.4.0, the Kafka client uses franz-go, so the `full`, `retry.max`, and `retry.backoff` metadata options no longer apply.
    :::

    `full` {applies_to}`stack: removed 9.4+`
    :   Strategy to use when fetching metadata. When this option is `true`, the client will maintain a full set of metadata for all the available topics. When set to `false` it will only refresh the metadata for the configured topics. The default is false.

    `retry.max` {applies_to}`stack: removed 9.4+`
    :   Total number of metadata update retries. The default is 3.

    `retry.backoff` {applies_to}`stack: removed 9.4+`
    :   Waiting time between retries. The default is 250ms.

`required_acks` $$$kafka-required_acks-setting$$$
:   The ACK reliability level required from broker. 0=no response, 1=wait for local commit, -1=wait for all replicas to commit. The default is 1.
    Note: If set to 0, no ACKs are returned by Kafka. Messages might be lost silently on error.
    **Default:** `1` (wait for local commit)

`timeout` $$$kafka-timeout-setting$$$
:   The number of seconds to wait for responses from the Kafka brokers before timing out. The default is 30 (seconds).
    **Default:** `1000000` (bytes)


