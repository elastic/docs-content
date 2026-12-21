---
navigation_title: Inference API
mapped_pages:
  - https://www.elastic.co/guide/en/kibana/current/inference-endpoints.html
applies_to:
  stack:
  serverless:
products:
  - id: kibana
---
# Configure and use {{infer}} endpoints

{{es}} provides a machine learning [{{infer}} API]({{es-apis}}group/endpoint-inference) to create and manage {{infer}} endpoints that integrate with services such as {{es}} (for built-in NLP models like [ELSER](/explore-analyze/machine-learning/nlp/ml-nlp-elser.md) and [E5](/explore-analyze/machine-learning/nlp/ml-nlp-e5.md)), as well as  popular third-party services like Amazon Bedrock, Anthropic, Azure AI Studio, Cohere, Google AI, Mistral, OpenAI, Hugging Face, and more.

You can use the default {{infer}} endpoints your deployment contains or create a new {{infer}} endpoint using the [create an {{infer}} endpoint API]({{es-apis}}operation/operation-inference-put).
Alternatively, you can use [EIS](/explore-analyze/elastic-inference/eis.md) or [External {{infer}}](/explore-analyze/elastic-inference/external.md) apps in {{kib}}.

## Default {{infer}} endpoints [default-enpoints]

Your {{es}} deployment contains preconfigured {{infer}} endpoints, which makes them easier to use when defining [`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md) fields, using {{infer}} processors, or calling the {{infer}} API directly. These endpoints come in two forms:

- **Elastic Inference Service (EIS) endpoints**, which provide {{infer}} as a managed service and do not consume resources from your own nodes.

- **ML node-based endpoints**, which run on your dedicated {{ml}} nodes.

:::{tip}
If you omit `inference_id`, `semantic_text` automatically selects a [default endpoint](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text-setup-configuration.md#default-endpoints).
:::

The following sections describe the default {{infer}} endpoints, identified by their `inference_id`, grouped by whether they are EIS- or ML node-based.

### Default endpoints for Elastic {{infer-cap}} Service (EIS) [default-endpoints-eis]

When [EIS is available in your deployment](/explore-analyze/elastic-inference/eis-region-and-hosting.md), {{es}} automatically provides preconfigured endpoints for different task types. Each preconfigured endpoint has an `inference_id` that starts with `.`.

Available endpoints depend on your {{stack}} version, [region preferences](/explore-analyze/elastic-inference/eis-region-and-hosting.md#inference-region-preferences), and model availability. To see which ones are available in your deployment, open the [**Elastic inference**](/explore-analyze/elastic-inference/eis.md#manage-models) page in {{kib}} or call the [Get {{infer}} API]({{es-apis}}operation/operation-inference-get):

```console
GET _inference
```

For the full list of models available on EIS, refer to [Supported models](/explore-analyze/elastic-inference/eis-supported-models.md).

### Default endpoints used on ML-nodes

The following preconfigured endpoints run built-in models on your cluster's {{ml}} nodes through the `elasticsearch` service:

- `.elser-2-elasticsearch`: uses the [ELSER](/explore-analyze/machine-learning/nlp/ml-nlp-elser.md) built-in trained model for `sparse_embedding` tasks (recommended for English language text). The `model_id` is `.elser_model_2_linux-x86_64` on Linux x86_64 nodes, or `.elser_model_2` on other architectures.
- `.multilingual-e5-small-elasticsearch`: uses the [E5](/explore-analyze/machine-learning/nlp/ml-nlp-e5.md) built-in trained model for `text_embedding` tasks (recommended for non-English language texts). The `model_id` is `.multilingual-e5-small_linux-x86_64` on Linux x86_64 nodes, or `.multilingual-e5-small` on other architectures.
- `.rerank-v1-elasticsearch`: uses the [Elastic Rerank](/explore-analyze/machine-learning/nlp/ml-nlp-rerank.md) built-in trained model for `rerank` tasks. The `model_id` is `.rerank-v1`.

Use the `inference_id` of the endpoint in a [`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md) field definition, when creating an [{{infer}} processor](elasticsearch://reference/enrich-processor/inference-processor.md), or in a [`text_similarity_reranker` retriever](elasticsearch://reference/elasticsearch/rest-apis/retrievers/text-similarity-reranker-retriever.md) (which uses `.rerank-v1-elasticsearch` when you omit `inference_id`).

The first {{infer}} request that uses the endpoint—such as the first document indexed into a `semantic_text` field or the first search using the rerank endpoint—automatically downloads and deploys the model, which can take a few minutes. While the model deploys, a request can time out and fail (either on a client with a short timeout or at {{es}}'s default 30-second inference timeout). The deployment continues in the background, so wait and retry, or check progress with the [get trained models statistics API]({{es-apis}}operation/operation-ml-get-trained-models-stats).

Default ML-node {{infer}} endpoints have adaptive allocations enabled with a minimum of `0` allocations. When there is no {{infer}} activity that uses the endpoint, the number of allocations scales down to `0` automatically:

- {applies_to}`stack: ga 9.1+` {applies_to}`serverless: ga` After 24 hours by default. Refer to [Cooldown periods](/deploy-manage/autoscaling/trained-model-autoscaling.md#cooldown-periods) for configuration details.
- {applies_to}`stack: ga =9.0` After 15 minutes.

For an end-to-end tutorial on using {{infer}} endpoints with `semantic_text` fields, refer to [Semantic search with `semantic_text`](/solutions/search/semantic-search/semantic-search-semantic-text.md).

## Adaptive allocations [adaptive-allocations]

Adaptive allocations allow {{infer}} services to dynamically adjust the number of model allocations based on the current load.
This feature is only supported for models deployed in Elastic's infrastructure, such as ELSER, E5, or models uploaded through Eland. It is not available for models used through the Elastic {{infer-cap}} Service (EIS) and third-party services (for example, Alibaba Cloud, Cohere, or OpenAI), because those models are not deployed within your Elasticsearch cluster.

When adaptive allocations are enabled:

- The number of allocations scales up automatically when the load increases.
- Allocations scale down to a minimum of 0 when the load decreases, saving resources.

### Allocation scaling behavior

The behavior of allocations depends on several factors:

- Deployment type (Elastic Cloud Hosted, Elastic Cloud Enterprise, or Serverless)
- Usage level (low, medium, or high)
- Optimization type ([ingest](/deploy-manage/autoscaling/trained-model-autoscaling.md#ingest-optimized) or [search](/deploy-manage/autoscaling/trained-model-autoscaling.md#search-optimized))

::::{important}
If you enable adaptive allocations and set the `min_number_of_allocations` to a value greater than `0`, you will be charged for the machine learning resources, even if no inference requests are sent.

However, setting the `min_number_of_allocations` to a value greater than `0` keeps the model always available without scaling delays. Choose the configuration that best fits your workload and availability needs.
::::

For more information about adaptive allocations and resources, refer to the [trained model autoscaling](/deploy-manage/autoscaling/trained-model-autoscaling.md) documentation.

## Configuring chunking [infer-chunking-config]

{{infer-cap}} endpoints have a limit on the amount of text they can process at once, determined by the model's input capacity. Chunking is the process of splitting the input text into pieces that remain within these limits.
It occurs when ingesting documents into [`semantic_text` fields](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md). Chunking also helps produce sections that are digestible for humans. Returning a long document in search results is less useful than providing the most relevant chunk of text.

Each chunk will include the text subpassage and the corresponding embedding generated from it.

By default, documents are split into sentences and grouped in sections up to 250 words with 1 sentence overlap so that each chunk shares a sentence with the previous chunk. Overlapping ensures continuity and prevents vital contextual information in the input text from being lost by a hard break.

{{es}} uses the [ICU4J](https://unicode-org.github.io/icu-docs/) library to detect word and sentence boundaries for chunking. [Word boundaries](https://unicode-org.github.io/icu/userguide/boundaryanalysis/#word-boundary) are identified by following a series of rules, which include detecting the presence of a whitespace character. For written languages that do not use whitespace, such as Chinese or Japanese, dictionary lookups are used to detect word boundaries.

### Chunking strategies

Several strategies are available for chunking:

#### `sentence`

The `sentence` strategy splits the input text at sentence boundaries. Each chunk contains one or more complete sentences ensuring that the integrity of sentence-level context is preserved, except when a sentence causes a chunk to exceed a word count of `max_chunk_size`, in which case it will be split across chunks. The `sentence_overlap` option defines the number of sentences from the previous chunk to include in the current chunk which is either `0` or `1`.

The following example creates an {{infer}} endpoint with the `elasticsearch` service that deploys the ELSER model and configures the chunking behavior with the `sentence` strategy.

```console
PUT _inference/sparse_embedding/sentence_chunks
{
  "service": "elasticsearch",
  "service_settings": {
    "model_id": ".elser_model_2",
    "num_allocations": 1,
    "num_threads": 1
  },
  "chunking_settings": {
    "strategy": "sentence",
    "max_chunk_size": 100,
    "sentence_overlap": 0
  }
}
```

The default chunking strategy is `sentence`.

#### `word`

The `word` strategy splits the input text on individual words up to the `max_chunk_size` limit. The `overlap` option is the number of words from the previous chunk to include in the current chunk.

The following example creates an {{infer}} endpoint with the `elasticsearch` service that deploys the ELSER model and configures the chunking behavior with the `word` strategy, setting a maximum of 120 words per chunk and an overlap of 40 words between chunks.

```console
PUT _inference/sparse_embedding/word_chunks
{
  "service": "elasticsearch",
  "service_settings": {
    "model_id": ".elser_model_2",
    "num_allocations": 1,
    "num_threads": 1
  },
  "chunking_settings": {
    "strategy": "word",
    "max_chunk_size": 120,
    "overlap": 40
  }
}
```

#### `recursive`

```{applies_to}
stack: ga 9.1
```

The `recursive` strategy splits the input text based on a configurable list of separator patterns, such as paragraph boundaries or Markdown structural elements like headings and horizontal rules. The chunker applies these separators in order, recursively splitting any chunk that exceeds the `max_chunk_size` word limit. If no separator produces a small enough chunk, the strategy falls back to [sentence-level splitting](#sentence).

You can configure the `recursive` strategy using either:
- [Predefined separator groups](#separator-groups): [`Plaintext`](#plaintext) or [`markdown`](#markdown)
- [Custom separators](#custom-separators): Define your own regular expression patterns

##### Predefined separator groups [separator-groups]

Predefined separator groups provide optimized patterns for common text formats: [`plaintext`](#plaintext) works for simple line-structured text without markup, and [`markdown`](#markdown) works for Markdown-formatted content.

###### `plaintext`

The `plaintext` separator group splits text at paragraph boundaries, first attempting to split on double newlines (paragraph breaks), then falling back to single newlines when chunks are still too large.

:::{dropdown} Regular expression patterns for the `plaintext` separator group

1. `(?<!\\n)\\n\\n(?!\\n)`: Splits on consecutive newlines that indicate paragraph breaks.
2. `(?<!\\n)\\n(?!\\n)`: Splits on single newlines when double newlines don't produce small enough chunks.

:::

The following example configures chunking with the `recursive` strategy using the `plaintext` separator group and a maximum of 200 words per chunk.

```console
PUT _inference/sparse_embedding/recursive_plaintext_chunks
{
  "service": "elasticsearch",
  "service_settings": {
    "model_id": ".elser_model_2",
    "num_allocations": 1,
    "num_threads": 1
  },
  "chunking_settings": {
    "strategy": "recursive",
    "max_chunk_size": 200,
    "separator_group": "plaintext"
  }
}
```

###### `markdown`

The `markdown` separator group splits text based on Markdown structural elements, processing separators hierarchically from highest to lowest level: H1 through H6 headings, then horizontal rules.

:::{dropdown} Regular expression patterns for the `markdown` separator group

1. `\n# `: Splits on level 1 headings (H1).
2. `\n## `: Splits on level 2 headings (H2).
3. `\n### `: Splits on level 3 headings (H3).
4. `\n#### `: Splits on level 4 headings (H4).
5. `\n##### `: Splits on level 5 headings (H5).
6. `\n###### `: Splits on level 6 headings (H6).
7. `\n^(?!\\s*$).*\\n-{1,}\\n`: Splits on horizontal rules created with hyphens.
8. `\n^(?!\\s*$).*\\n={1,}\\n`: Splits on horizontal rules created with equals signs.

:::

The following example configures chunking with the `recursive` strategy using the `markdown` separator group and a maximum of 200 words per chunk.

```console
PUT _inference/sparse_embedding/recursive_markdown_chunks
{
  "service": "elasticsearch",
  "service_settings": {
    "model_id": ".elser_model_2",
    "num_allocations": 1,
    "num_threads": 1
  },
  "chunking_settings": {
    "strategy": "recursive",
    "max_chunk_size": 200,
    "separator_group": "markdown"
  }
}
```

##### Custom separators

If the [predefined separator groups](#separator-groups) don't meet your needs, you can define custom separators using regular expressions. The following example configures chunking with the `recursive` strategy using a custom list of separators to split text into chunks of up to 180 words.

```console
PUT _inference/sparse_embedding/recursive_custom_chunks
{
  "service": "elasticsearch",
  "service_settings": {
    "model_id": ".elser_model_2",
    "num_allocations": 1,
    "num_threads": 1
  },
  "chunking_settings": {
    "strategy": "recursive",
    "max_chunk_size": 180,
    "separators": [
      "^(#{1,6})\\s",
      "\\n\\n",
      "\\n[-*]\\s",
      "\\n\\d+\\.\\s",
      "\\n"
    ]
  }
}
```

#### `none`

```{applies_to}
stack: ga 9.1
```

The `none` strategy disables chunking and processes the entire input text as a single block, without any splitting or overlap. When using this strategy, you can instead [pre-chunk](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/semantic-text#auto-text-chunking) the input by providing an array of strings, where each element acts as a separate chunk to be sent directly to the inference service without further chunking.

The following example creates an {{infer}} endpoint with the `elasticsearch` service that deploys the ELSER model and disables chunking by setting the strategy to `none`.

```console
PUT _inference/sparse_embedding/none_chunking
{
  "service": "elasticsearch",
  "service_settings": {
    "model_id": ".elser_model_2",
    "num_allocations": 1,
    "num_threads": 1
  },
  "chunking_settings": {
    "strategy": "none"
  }
}
```

### Late chunking [infer-late-chunking]

```{applies_to}
stack: ga 9.3+
serverless: ga
```

Standard chunking embeds each chunk in isolation and batches chunks across multiple documents. For external Jina AI `text_embedding` endpoints (and `embedding` endpoints in {{stack}} 9.4 and later) using `"service": "jinaai"`, you can enable [late chunking](https://jina.ai/news/late-chunking-in-long-context-embedding-models/) by setting `task_settings.late_chunking` to `true` (defaults to `false`).

During automatic chunking (such as ingesting into `semantic_text` or `semantic` fields), enabling `late_chunking` on the endpoint causes {{es}} to send all chunks of a single document together in one request to the Jina API so the model can encode the full document context before pooling per-chunk embeddings. On direct `POST _inference` requests, {{es}} forwards the request's inputs together rather than isolating per document.

Consider `late_chunking` when chunks depend on surrounding context and lose meaning on their own, such as in technical manuals, legal contracts, or research papers. For self-contained content where chunks already make sense in isolation, standard chunking is usually a better fit. Stopping cross-document batching can reduce indexing throughput and increase indexing latency, while query-time search behavior remains unchanged.

{{es}} automatically sends `late_chunking: false` for an outgoing request if the combined text in that request exceeds 5,500 words (including any overlapping text between chunks) or if the request includes non-text entries (for example, in multimodal `embedding` tasks).

`task_settings.late_chunking` is only supported on external Jina AI {{infer}} endpoints (`"service": "jinaai"`) with models whose Jina API schema supports it. It is not available on [Elastic {{infer-cap}} Service (EIS)](/explore-analyze/elastic-inference/eis.md), where `text_embedding` and `embedding` endpoints do not accept `task_settings`.

For a complete configuration example, refer to [Late chunking](/explore-analyze/machine-learning/nlp/ml-nlp-jina.md#jina-late-chunking) in the Jina models documentation or the [create a JinaAI {{infer}} endpoint]({{es-apis}}operation/operation-inference-put-jinaai) API reference.

## Chat completion: Streaming and non-streaming [chat-completion]

For {{infer}} endpoints that use the `chat_completion` task type, you can receive the response in chunks ([streaming](#chat-completion-streaming)) or as a single JSON object ([non-streaming](#chat-completion-non-streaming)), depending on the service.

### Streaming [chat-completion-streaming]

Use the [streaming chat completion API]({{es-apis}}v9/operation/operation-inference-chat-completion-unified) to display text as the model generates it, for example in a chat interface. {{es}} returns the response in chunks as server-sent events (SSE).

Chat completion models available through EIS support streaming. For third-party services, refer to the [list of integrations and supported task types]({{es-apis}}v9/operation/operation-inference-put) and look for `chat_completion`.

This example sends a streaming request to the Claude Haiku 4.5 endpoint on EIS using the `/_stream` suffix:

```console
POST _inference/chat_completion/.anthropic-claude-4.5-haiku-chat_completion/_stream
{
  "messages": [
    {
      "role": "user",
      "content": "What is Elastic? Answer in one sentence."
    }
  ]
}
```

The following example shows the beginning and end of the stream. The ellipsis (`...`) marks omitted chunks.

```console-result
event: message
data: {
  "id": "msg_vrtx_011Ci1SpooqH1NsC5qP1FJvS",
  "choices": [
    {
      "delta": { "content": "Elastic is a company that", "role": "assistant" }, <1>
      "index": 0
    }
  ],
  "model": "anthropic-claude-4.5-haiku",
  "object": "chat.completion.chunk" <2>
}

event: message
data: {
  "id": "msg_vrtx_011Ci1SpooqH1NsC5qP1FJvS",
  "choices": [
    { "delta": { "content": " develops" }, "index": 0 }
  ],
  "model": "anthropic-claude-4.5-haiku",
  "object": "chat.completion.chunk"
}

...

event: message
data: {
  "id": "msg_vrtx_011Ci1SpooqH1NsC5qP1FJvS",
  "choices": [
    { "delta": {}, "finish_reason": "stop", "index": 0 } <3>
  ],
  "model": "anthropic-claude-4.5-haiku",
  "object": "chat.completion.chunk"
}

event: message
data: {
  "id": "msg_vrtx_011Ci1SpooqH1NsC5qP1FJvS",
  "choices": [],
  "model": "anthropic-claude-4.5-haiku",
  "object": "chat.completion.chunk",
  "usage": {
    "completion_tokens": 41,
    "prompt_tokens": 17,
    "total_tokens": 58
  }
}

event: message
data: [DONE]
```

1. `delta.content` contains only the new text in each chunk. A chat application can display `Elastic is a company that` immediately, then append ` develops` when the next chunk arrives.
2. `chat.completion.chunk` identifies a single chunk of the streaming response.
3. `stop` indicates that the model has finished generating text.

### Non-streaming [chat-completion-non-streaming]
```{applies_to}
stack: ga 9.6+
serverless: ga
```

Use a non-streaming request to receive the full response as a single JSON object. This is useful if your client or proxy doesn't support server-sent events (SSE) or if your application processes the response as a whole.

Chat completion models available through EIS support non-streaming. For third-party services, refer to the [non-streaming chat completion API]({{es-apis}}v9/operation/operation-inference-non-streaming-chat-completion). Calling an unsupported service without `/_stream` returns a `400` error.

This example sends a non-streaming request to the Claude Haiku 4.5 endpoint on Elastic {{infer-cap}} Service (EIS) without the `/_stream` suffix:

```console
POST _inference/chat_completion/.anthropic-claude-4.5-haiku-chat_completion
{
  "messages": [
    {
      "role": "user",
      "content": "What is Elastic? Answer in one sentence."
    }
  ]
}
```

{{es}} returns a response similar to the following:

```console-result
{
  "id": "msg_vrtx_011Ci1RaiXKjyxmtPryuLCzL",
  "choices": [
    {
      "message": { <1>
        "content": "Elastic is a company that develops open-source search and analytics engine software, most notably Elasticsearch, which is used to search, analyze, and visualize data at scale.",
        "role": "assistant"
      },
      "finish_reason": "stop",
      "index": 0
    }
  ],
  "model": "anthropic-claude-4.5-haiku",
  "object": "chat.completion", <2>
  "usage": { <3>
    "completion_tokens": 39,
    "prompt_tokens": 17,
    "total_tokens": 56
  }
}
```

1. `message.content` contains the full text for this choice. You don't need to assemble chunks.
2. `chat.completion` identifies a complete, non-streaming response.
3. When available, `usage` shows how many tokens the request and response used.

:::{note}
You can also [turn off streaming for {{infer}} endpoint responses](/explore-analyze/ai-features/manage-access-to-ai-assistant.md#turn-off-inference-streaming) in {{kib}}.
:::
