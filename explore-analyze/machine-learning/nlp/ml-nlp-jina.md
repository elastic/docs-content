---
navigation_title: Jina
description: Use Elastic Jina embedding, reranker, reader, OCR, and decision models on Elastic Hosted and Serverless, the Jina platform, cloud marketplaces, or on-prem.
applies_to:
  stack: ga
  serverless: ga
products:
  - id: machine-learning
---

# Jina models [ml-nlp-jina]

Jina models are designed and trained for search, retrieval, and classification workflows. You can use them to create embeddings for text and multimodal semantic similarity search, rerank candidate results to improve the precision of hybrid search and retrieval-augmented generation (RAG) systems, extract structured content from HTML and complex documents before indexing, and return structured decisions with probabilities for text inputs.

## Model overview [jina-model-overview]

The following tables list the available Jina models and show where each model can be deployed and how you can access it.

* **Deployment** describes where the model can run: Elastic Hosted, Elastic Serverless, the hosted Jina platform, cloud marketplaces, or on-prem.
* **Access** describes how you call the model: through [Elastic {{infer-cap}} Service (EIS)](#jina-eis-getting-started), the [Jina API](#jina-external), or a [cloud marketplace endpoint](#jina-cloud-marketplaces-access). For setup details, refer to [Access models](#jina-access).

Select a deployment or access option to view the corresponding setup and usage instructions.

::::{note}
For models accessed through [Elastic {{infer-cap}} Service (EIS)](/explore-analyze/elastic-inference/eis.md), availability may vary by Stack version. For supported models and version requirements, refer to [Elastic {{infer-cap}} Service supported models](/explore-analyze/elastic-inference/eis-supported-models.md).
::::

### Text embedding models [jina-text-embeddings]

Text embedding models convert text into vector embeddings for semantic similarity search. 

| Model | Description | Deployment | Access |
| --- | --- | --- | --- |
| [`jina-embeddings-v5-text-small`](https://jina.ai/models/jina-embeddings-v5-text-small/) | Multilingual text embeddings with task-specific adapters. Accepts text input and produces 1024-dimensional vector embeddings. Supports input lengths up to 32K tokens. | [Elastic Hosted](#jina-elastic-hosted), [Elastic Serverless](#jina-elastic-hosted), [Jina](#jina-hosted), [Cloud Marketplaces](#jina-cloud-marketplaces), [On-prem](#jina-on-prem) | [EIS](#jina-eis-text-embedding), [Jina API](#jina-external), [Cloud marketplace endpoints](#jina-cloud-marketplaces-access) |
| [`jina-embeddings-v5-text-nano`](https://jina.ai/models/jina-embeddings-v5-text-nano/) | Multilingual embeddings for edge deployment. Accepts text input and produces 768-dimensional vector embeddings. Supports input lengths up to 8K tokens. | [Elastic Hosted](#jina-elastic-hosted), [Elastic Serverless](#jina-elastic-hosted), [Jina](#jina-hosted), [Cloud Marketplaces](#jina-cloud-marketplaces), [On-prem](#jina-on-prem) | [EIS](#jina-eis-text-embedding), [Jina API](#jina-external), [Cloud marketplace endpoints](#jina-cloud-marketplaces-access) |

#### Performance considerations [jina-text-embeddings-performance]

::::{tab-set}
:group: jina-text-embeddings

:::{tab-item} jina-embeddings-v5-text-small
:sync: text-small

- `jina-embeddings-v5-text-small` works best on small, medium or large sized fields that contain natural language. For connector or web crawler use cases, this aligns best with fields like title, description, summary, or abstract.
- Although the model supports an input token length of 32K, consider chunking very large fields to control latency and cost.
- Larger documents take longer at ingestion time, and {{infer}} time per document also increases the more fields in a document that need to be processed.
- The more fields your pipeline has to perform {{infer}} on, the longer it takes per document to ingest.

:::

:::{tab-item} jina-embeddings-v5-text-nano
:sync: text-nano

- `jina-embeddings-v5-text-nano` works best on small, medium or large sized fields that contain natural language. For connector or web crawler use cases, this aligns best with fields like title, description, summary, or abstract.
- Although the model supports an input token length of 8K, consider chunking very large fields to control latency and cost.
- Larger documents take longer at ingestion time, and {{infer}} time per document also increases the more fields in a document that need to be processed.
- The more fields your pipeline has to perform {{infer}} on, the longer it takes per document to ingest.

:::

::::

### Multimodal embedding models [jina-multimodal-embeddings]

Multimodal embedding models convert text, images, video, audio, and documents such as PDF into vector embeddings in a shared vector space.

:::{include} _snippets/jina-multimodal-embedding-models.md
:::

Jina also provides a vision-language model for visual question answering:

| Model | Description | Deployment | Access |
| --- | --- | --- | --- |
| [`jina-vlm`](https://jina.ai/models/jina-vlm/) | Vision-language model for visual question answering. Accepts image and text input and generates text output. Supports input lengths up to 32K tokens. | [Jina](#jina-hosted), [Cloud Marketplaces](#jina-cloud-marketplaces), [On-prem](#jina-on-prem) | [Jina API](#jina-external), [Cloud marketplace endpoints](#jina-cloud-marketplaces-access) |

#### Performance considerations [jina-omni-performance]

::::{tab-set}
:group: jina-omni

:::{tab-item} jina-embeddings-v5-omni-small
:sync: omni-small

- Use short video clips instead of long videos. Embeddings created from long videos are often less accurate for search because they try to represent too much content at once. Splitting videos into short clips or scenes improves retrieval quality.
- Image, video, and audio {{infer}} is typically more expensive than text alone. Batch and chunk content to control latency and cost.
- For long text fields: the model supports an input token length of 32K, but splitting very large passages into chunks often improves latency and per-chunk quality.

:::

:::{tab-item} jina-embeddings-v5-omni-nano
:sync: omni-nano

- Use short video clips instead of long videos. Embeddings created from long videos are often less accurate for search because they try to represent too much content at once. Splitting videos into short clips or scenes improves retrieval quality.
- Image, video, and audio {{infer}} is typically more expensive than text alone. Batch and chunk content to control latency and cost.
- `jina-embeddings-v5-omni-nano` works best on small, medium or large sized fields that contain natural language. For connector or web crawler use cases, this aligns best with fields like title, description, summary, or abstract.
- Although the model supports an input token length of 8K, consider chunking very large fields to control latency and cost.
- Larger documents take longer at ingestion time, and {{infer}} time per document also increases the more fields in a document that need to be processed.
- The more fields your pipeline has to perform {{infer}} on, the longer it takes per document to ingest.

:::

::::

### Code embedding models [jina-code-embeddings]

Code embedding models convert source code and technical text into dense vectors for code search, technical Q&A, and repository retrieval.

| Model | Description | Deployment | Access |
| --- | --- | --- | --- |
| [`jina-code-embeddings-1.5b`](https://jina.ai/models/jina-code-embeddings-1.5b/) | Code embeddings built on code generation models. Accepts source code and technical text and produces 1536-dimensional vector embeddings. Supports input lengths up to 32K tokens. | [Jina](#jina-hosted), [Cloud Marketplaces](#jina-cloud-marketplaces), [On-prem](#jina-on-prem) | [Jina API](#jina-external), [Cloud marketplace endpoints](#jina-cloud-marketplaces-access) |
| [`jina-code-embeddings-0.5b`](https://jina.ai/models/jina-code-embeddings-0.5b/) | Compact code embeddings for edge deployment. Accepts source code and technical text and produces 896-dimensional vector embeddings. Supports input lengths up to 32K tokens. | [Jina](#jina-hosted), [Cloud Marketplaces](#jina-cloud-marketplaces), [On-prem](#jina-on-prem) | [Jina API](#jina-external), [Cloud marketplace endpoints](#jina-cloud-marketplaces-access) |

### Reader models [jina-reader-models]

Reader models extract clean, structured content from HTML and complex documents for indexing and RAG pipelines.

| Model | Description | Deployment | Access |
| --- | --- | --- | --- |
| [`ReaderLM-v2`](https://jina.ai/models/ReaderLM-v2/) | Converts raw HTML into Markdown or JSON. Accepts HTML input and generates Markdown or JSON output. Supports input lengths up to 512K tokens. | [Jina](#jina-hosted), [Cloud Marketplaces](#jina-cloud-marketplaces), [On-prem](#jina-on-prem) | [Jina API](#jina-external), [Cloud marketplace endpoints](#jina-cloud-marketplaces-access) |

### OCR and document parsing models [jina-ocr]

Optical character recognition (OCR) models extract text, tables, formulas, and reading order from rendered pages or scanned documents and return structured output, ready for indexing and RAG pipelines.

| Model | Description | Deployment | Access |
| --- | --- | --- | --- |
| [`jina-ocr-v1`](https://jina.ai/models/jina-ocr-v1/) | Page-to-Markdown document parser. Accepts page images and generates Markdown output that preserves text, formulas, tables, and reading order. | [Elastic Hosted](#jina-elastic-hosted), [Elastic Serverless](#jina-elastic-hosted), [Jina](#jina-hosted) | [EIS](#jina-eis-ocr), [Jina API](#jina-external) |

### Rerankers [jina-rerankers]

Reranker models reorder candidate documents by predicted relevance to improve top query results.

| Model | Description | Deployment | Access |
| --- | --- | --- | --- |
| [`jina-reranker-v3.5`](https://jina.ai/models/jina-reranker-v3.5/) | Domain-ready listwise reranker for multilingual document retrieval. Accepts text queries and documents and returns relevance rankings. Supports input lengths up to 131K tokens. | [Elastic Hosted](#jina-elastic-hosted), [Elastic Serverless](#jina-elastic-hosted), [Jina](#jina-hosted), [Cloud Marketplaces](#jina-cloud-marketplaces), [On-prem](#jina-on-prem) | [EIS](#jina-eis-rerank), [Jina API](#jina-external), [Cloud marketplace endpoints](#jina-cloud-marketplaces-access) |
| [`jina-reranker-m0`](https://jina.ai/models/jina-reranker-m0/) | Multimodal reranker for visual documents. Accepts text or image queries and documents and returns relevance rankings. Supports input lengths up to 10K tokens. | [Jina](#jina-hosted), [Cloud Marketplaces](#jina-cloud-marketplaces), [On-prem](#jina-on-prem) | [Jina API](#jina-external), [Cloud marketplace endpoints](#jina-cloud-marketplaces-access) |
| [`jina-reranker-v2-base-multilingual`](https://jina.ai/models/jina-reranker-v2-base-multilingual/) | Cross-encoder reranker for multilingual search. Accepts text queries and documents and returns relevance rankings. Supports input lengths up to 1K tokens. | [Elastic Hosted](#jina-elastic-hosted), [Elastic Serverless](#jina-elastic-hosted), [Jina](#jina-hosted), [Cloud Marketplaces](#jina-cloud-marketplaces), [On-prem](#jina-on-prem) | [EIS](#jina-eis-rerank), [Jina API](#jina-external), [Cloud marketplace endpoints](#jina-cloud-marketplaces-access) |
| [`jina-colbert-v2`](https://jina.ai/models/jina-colbert-v2/) | Multilingual ColBERT model for embedding and reranking. Accepts text input and produces 128-dimensional multi-vector embeddings. Supports input lengths up to 8K tokens. | [Jina](#jina-hosted), [Cloud Marketplaces](#jina-cloud-marketplaces), [On-prem](#jina-on-prem) | [Jina API](#jina-external), [Cloud marketplace endpoints](#jina-cloud-marketplaces-access) |

#### Performance considerations [jina-rerankers-performance]

::::{tab-set}
:group: jina-rerankers

:::{tab-item} jina-reranker-v3.5
:sync: reranker-v35

- `jina-reranker-v3.5` is designed for top-k reranking in hybrid search and RAG workflows.
- For larger candidate sets, rerank the most relevant results returned by your first-stage retrieval.

:::

:::{tab-item} jina-reranker-v2-base-multilingual
:sync: reranker-v2

- `jina-reranker-v2-base-multilingual` works best on small, medium or large sized fields that contain natural language. This aligns best with fields like title, description, summary, or abstract.
- The model supports an input token length of 1K and automatically chunks larger content.
- Larger documents take longer to process, and {{infer}} time also increases the more documents are present in the reranking request.

:::

::::

### Decision models [jina-decision-models]

Decision models answer structured yes/no, multiple-choice, and ordered-scale questions about text and return probabilities instead of free-form text.

| Model | Description | Deployment | Access |
| --- | --- | --- | --- |
| [`jina-decision-v1`](https://jina.ai/models/jina-decision-v1/) | Multilingual decision model for classification, routing, and scoring. Accepts text input and returns structured answers with probabilities. Supports input lengths up to 32K tokens. | [Elastic Hosted](#jina-elastic-hosted), [Elastic Serverless](#jina-elastic-hosted), [Jina](#jina-hosted) | [EIS](#jina-eis-decision), [Jina API](#jina-external) |

## Deploy models [jina-deploy]

You can deploy Jina models in the following environments.

### Elastic Hosted and Elastic Serverless [jina-elastic-hosted]

Models run on Elastic infrastructure. Access them through [Elastic {{infer-cap}} Service (EIS)](#jina-eis-getting-started).

### Jina [jina-hosted]

Models run on the hosted [Jina AI](https://jina.ai/) platform. Access them through the [Jina API](#jina-external): with a [direct API call](#jina-direct-api), through [External {{infer}}](#jina-external-infer) in {{es}}, or [on-prem](#jina-on-prem).

### Cloud Marketplaces [jina-cloud-marketplaces]

Selected models are available on providers such as AWS, Azure, and Google Cloud. After you deploy a model in your cloud account, you call the provider endpoint. For details, refer to [Cloud marketplace endpoints](#jina-cloud-marketplaces-access).

### On-prem [jina-on-prem-overview]

Models run in Docker containers on your own infrastructure. Access them through the [Jina API](#jina-on-prem), including from {{es}} {{infer}} endpoints where supported.

## Access models [jina-access]

:::{include} _snippets/jina-deploy-and-access-options.md
:::

### Elastic {{infer-cap}} Service [jina-eis-getting-started]

With [Elastic {{infer-cap}} Service (EIS)](/explore-analyze/elastic-inference/eis.md), Elastic hosts Jina models on Elastic Hosted and Elastic Serverless and serves them through managed {{infer}} endpoints in your cluster. Use this option when you want GPU-accelerated inference without deploying or managing model infrastructure.

To use a model through EIS, create an {{infer}} endpoint with `"service": "elastic"` and set `model_id` to the name of the model you want to use.

#### Text embedding models [jina-eis-text-embedding]

The following examples use the `text_embedding` task type. Create an {{infer}} endpoint and reference the `inference_id` in `text_embedding` {{infer}} tasks or search queries:

::::{tab-set}
:group: jina-text-embeddings

:::{tab-item} jina-embeddings-v5-text-small
:sync: text-small

```console
PUT _inference/text_embedding/eis-jina-embeddings-v5-text-small
{
  "service": "elastic",
  "service_settings": {
    "model_id": "jina-embeddings-v5-text-small"
  }
}
```

```console
POST _inference/text_embedding/eis-jina-embeddings-v5-text-small
{
  "input": "The sky above the port was the color of television tuned to a dead channel.",
  "input_type": "ingest"
}
```

:::

:::{tab-item} jina-embeddings-v5-text-nano
:sync: text-nano

```console
PUT _inference/text_embedding/eis-jina-embeddings-v5-text-nano
{
  "service": "elastic",
  "service_settings": {
    "model_id": "jina-embeddings-v5-text-nano"
  }
}
```

```console
POST _inference/text_embedding/eis-jina-embeddings-v5-text-nano
{
  "input": "The sky above the port was the color of television tuned to a dead channel.",
  "input_type": "ingest"
}
```

:::

::::

#### Multimodal embedding models [jina-omni-getting-started]

{applies_to}`stack: ga 9.3+` {applies_to}`serverless: ga`

The following examples use the `embedding` task type.

Create an {{infer}} endpoint. The URL path uses the `embedding` task type and ends with the `inference_id` you want to use:

::::{tab-set}
:group: jina-omni

:::{tab-item} jina-embeddings-v5-omni-small
:sync: omni-small

```console
PUT _inference/embedding/eis-jina-embeddings-v5-omni-small
{
  "service": "elastic",
  "service_settings": {
    "model_id": "jina-embeddings-v5-omni-small"
  }
}
```

:::

:::{tab-item} jina-embeddings-v5-omni-nano
:sync: omni-nano

```console
PUT _inference/embedding/eis-jina-embeddings-v5-omni-nano
{
  "service": "elastic",
  "service_settings": {
    "model_id": "jina-embeddings-v5-omni-nano"
  }
}
```

:::

:::{tab-item} jina-clip-v2
:sync: clip-v2

```console
PUT _inference/embedding/eis-jina-clip-v2
{
  "service": "elastic",
  "service_settings": {
    "model_id": "jina-clip-v2"
  }
}
```

:::

::::

Reference the `inference_id` in `embedding` {{infer}} requests or search queries.

Below are examples of ingesting different types of content and generating vector embeddings using the `inference_id` created in the earlier request. The omni models support text, images, audio, video, and PDF documents. `jina-clip-v2` supports text and image input only.

##### Text as a JSON array

Pass one or more plain text strings in the `input` array.

::::{tab-set}
:group: jina-omni

:::{tab-item} jina-embeddings-v5-omni-small
:sync: omni-small

```console
POST _inference/embedding/eis-jina-embeddings-v5-omni-small
{
  "input": [
    "A small blue square"
  ]
}
```

:::

:::{tab-item} jina-embeddings-v5-omni-nano
:sync: omni-nano

```console
POST _inference/embedding/eis-jina-embeddings-v5-omni-nano
{
  "input": [
    "A small blue square"
  ]
}
```

:::

:::{tab-item} jina-clip-v2
:sync: clip-v2

```console
POST _inference/embedding/eis-jina-clip-v2
{
  "input": [
    "A small blue square"
  ]
}
```

:::

::::

##### Text and image fused into one embedding

List both a `text` entry and a base64 `image` entry inside `content` so the model produces one embedding that represents the combined multimodal input.

::::{tab-set}
:group: jina-omni

:::{tab-item} jina-embeddings-v5-omni-small
:sync: omni-small

```console
POST _inference/embedding/eis-jina-embeddings-v5-omni-small
{
  "input": [
    {
      "content": [
        {
          "type": "text",
          "value": "A small blue square"
        },
        {
          "type": "image",
          "format": "base64",
          "value": "data:image/png;base64,<BASE64_IMAGE_DATA>"
        }
      ]
    }
  ]
}
```

:::

:::{tab-item} jina-embeddings-v5-omni-nano
:sync: omni-nano

```console
POST _inference/embedding/eis-jina-embeddings-v5-omni-nano
{
  "input": [
    {
      "content": [
        {
          "type": "text",
          "value": "A small blue square"
        },
        {
          "type": "image",
          "format": "base64",
          "value": "data:image/png;base64,<BASE64_IMAGE_DATA>"
        }
      ]
    }
  ]
}
```

:::

::::

##### Image only (base64-encoded image bytes)

Use a single `image` block when the input contains only image data.

::::{tab-set}
:group: jina-omni

:::{tab-item} jina-embeddings-v5-omni-small
:sync: omni-small

```console
POST _inference/embedding/eis-jina-embeddings-v5-omni-small
{
  "input": [
    {
      "content": [
        {
          "type": "image",
          "format": "base64",
          "value": "data:image/png;base64,<BASE64_IMAGE_DATA>"
        }
      ]
    }
  ]
}
```

:::

:::{tab-item} jina-embeddings-v5-omni-nano
:sync: omni-nano

```console
POST _inference/embedding/eis-jina-embeddings-v5-omni-nano
{
  "input": [
    {
      "content": [
        {
          "type": "image",
          "format": "base64",
          "value": "data:image/png;base64,<BASE64_IMAGE_DATA>"
        }
      ]
    }
  ]
}
```

:::

:::{tab-item} jina-clip-v2
:sync: clip-v2

```console
POST _inference/embedding/eis-jina-clip-v2
{
  "input": [
    {
      "content": [
        {
          "type": "image",
          "format": "base64",
          "value": "data:image/png;base64,<BASE64_IMAGE_DATA>"
        }
      ]
    }
  ]
}
```

:::

::::

##### Video only (base64-encoded video bytes)

Encode a short video clip as base64. Short video clips usually produce more accurate embeddings for search than creating a single embedding from a longer video.

::::{tab-set}
:group: jina-omni

:::{tab-item} jina-embeddings-v5-omni-small
:sync: omni-small

```console
POST _inference/embedding/eis-jina-embeddings-v5-omni-small
{
  "input": [
    {
      "content": [
        {
          "type": "video",
          "format": "base64",
          "value": "data:video/mp4;base64,<BASE64_VIDEO_DATA>"
        }
      ]
    }
  ]
}
```

:::

:::{tab-item} jina-embeddings-v5-omni-nano
:sync: omni-nano

```console
POST _inference/embedding/eis-jina-embeddings-v5-omni-nano
{
  "input": [
    {
      "content": [
        {
          "type": "video",
          "format": "base64",
          "value": "data:video/mp4;base64,<BASE64_VIDEO_DATA>"
        }
      ]
    }
  ]
}
```

:::

::::

##### Audio only (base64-encoded audio bytes)

Use this pattern for speech, music, or other audio you have already read and base64-encoded.

::::{tab-set}
:group: jina-omni

:::{tab-item} jina-embeddings-v5-omni-small
:sync: omni-small

```console
POST _inference/embedding/eis-jina-embeddings-v5-omni-small
{
  "input": [
    {
      "content": [
        {
          "type": "audio",
          "format": "base64",
          "value": "data:audio/wav;base64,<BASE64_AUDIO_DATA>"
        }
      ]
    }
  ]
}
```

:::

:::{tab-item} jina-embeddings-v5-omni-nano
:sync: omni-nano

```console
POST _inference/embedding/eis-jina-embeddings-v5-omni-nano
{
  "input": [
    {
      "content": [
        {
          "type": "audio",
          "format": "base64",
          "value": "data:audio/wav;base64,<BASE64_AUDIO_DATA>"
        }
      ]
    }
  ]
}
```

:::

::::

##### PDF or other supported documents (base64-encoded file bytes)

Use the document block with base64-encoded files, such as PDFs, to create document embeddings.

::::{tab-set}
:group: jina-omni

:::{tab-item} jina-embeddings-v5-omni-small
:sync: omni-small

```console
POST _inference/embedding/eis-jina-embeddings-v5-omni-small
{
  "input": [
    {
      "content": [
        {
          "type": "pdf",
          "format": "base64",
          "value": "data:application/pdf;base64,<BASE64_PDF_DATA>"
        }
      ]
    }
  ]
}
```

:::

:::{tab-item} jina-embeddings-v5-omni-nano
:sync: omni-nano

```console
POST _inference/embedding/eis-jina-embeddings-v5-omni-nano
{
  "input": [
    {
      "content": [
        {
          "type": "pdf",
          "format": "base64",
          "value": "data:application/pdf;base64,<BASE64_PDF_DATA>"
        }
      ]
    }
  ]
}
```

:::

::::

##### Custom endpoint with truncated embedding dimensions (Matryoshka-style output size)

You can create another endpoint with a smaller `dimensions` value if you want shorter vectors from the same model. Smaller vectors, such as 32 dimensions, can reduce storage usage and improve search speed.

::::{tab-set}
:group: jina-omni

:::{tab-item} jina-embeddings-v5-omni-small
:sync: omni-small

```console
PUT _inference/embedding/jina-omni-small-32d
{
  "service": "elastic",
  "service_settings": {
    "model_id": "jina-embeddings-v5-omni-small",
    "dimensions": 32
  }
}
```

:::

:::{tab-item} jina-embeddings-v5-omni-nano
:sync: omni-nano

```console
PUT _inference/embedding/jina-omni-nano-32d
{
  "service": "elastic",
  "service_settings": {
    "model_id": "jina-embeddings-v5-omni-nano",
    "dimensions": 32
  }
}
```

:::

::::

::::{note}
The Jina v5 omni models availability and the support for the [`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md) field type depend on your {{stack}} version:

- {applies_to}`stack: ga 9.3+` In {{stack}} 9.3 and later, you can create endpoints and run multimodal `embedding` {{infer}} requests. You cannot use these models with the [`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md) field type.
- {applies_to}`stack: ga 9.4+` In {{stack}} 9.4 and later, you can use [`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md) mappings for text-only embeddings at ingest and search time.
- {applies_to}`stack: ga 9.5+` In {{stack}} 9.5 and later, the `semantic` field type supports all modalities, such as text, images, video, audio, and documents.
::::

#### OCR models [jina-eis-ocr]
```{applies_to}
stack: ga 9.5+
serverless: ga
```

You can extract text from documents on EIS in two ways. Use `document_extraction` for whole PDFs, images, or web pages, or call `jina-ocr-v1` directly for single page images.

##### Extract whole documents [jina-eis-document-extraction]

```{applies_to}
stack: preview 9.6
serverless: preview
```

The `document_extraction` task type converts whole PDFs, images, or web pages into Markdown in one request. Refer to [](/explore-analyze/elastic-inference/eis.md#document-extraction-on-eis).

##### OCR single page images with `jina-ocr-v1` [jina-eis-ocr-chat-completion]

The following examples use the `chat_completion` task type. Create an {{infer}} endpoint and reference the `inference_id` in `chat_completion` {{infer}} requests:

```console
PUT _inference/chat_completion/eis-jina-ocr-v1
{
  "service": "elastic",
  "service_settings": {
    "model_id": "jina-ocr-v1"
  }
}
```

Send exactly one page image in each request. You can provide an image URL or a base64-encoded data URL. The model returns Markdown that preserves the extracted text, formulas, tables, and reading order.

```console
POST _inference/chat_completion/eis-jina-ocr-v1/_stream
{
  "model": "jina-ocr-v1",
  "messages": [
    {
      "role": "user",
      "content": [
        {
          "type": "image_url",
          "image_url": {
            "url": "https://example.com/page.png"
          }
        },
        {
          "type": "text",
          "text": "Transcribe the provided document image into clean Markdown, preserving the natural reading order."
        }
      ]
    }
  ]
}
```

{applies_to}`stack: ga 9.6+` {applies_to}`serverless: ga` You can also send a non-streaming chat completion request by omitting the `/_stream` suffix. For details, refer to [Non-streaming](/explore-analyze/elastic-inference/inference-api.md#chat-completion-non-streaming).

#### Reranker models [jina-eis-rerank]

The following examples use the `rerank` task type. Create an {{infer}} endpoint and reference the `inference_id` in `rerank` {{infer}} tasks:

::::{tab-set}
:group: jina-rerankers

:::{tab-item} jina-reranker-v3.5
:sync: reranker-v35

```console
PUT _inference/rerank/eis-jina-reranker-v3.5
{
  "service": "elastic",
  "service_settings": {
    "model_id": "jina-reranker-v3.5"
  }
}
```

```console
POST _inference/rerank/eis-jina-reranker-v3.5
{
  "input": ["The Swiss Alps", "a steep hill", "a pebble", "a glacier"],
  "query": "mountain range"
}
```

:::

:::{tab-item} jina-reranker-v2-base-multilingual
:sync: reranker-v2

```console
PUT _inference/rerank/jina-reranker-v2-base-multilingual
{
  "service": "elastic",
  "service_settings": {
    "model_id": "jina-reranker-v2-base-multilingual"
  }
}
```

```console
POST _inference/rerank/jina-reranker-v2-base-multilingual
{
  "input": ["luke", "like", "leia", "chewy", "r2d2", "star", "wars"],
  "query": "star wars main character"
}
```

:::

::::

#### Decision models [jina-eis-decision]
```{applies_to}
serverless: preview
stack: preview 9.6+
```

The `decision` task type answers structured yes/no (`predicate`), multiple-choice (`choice`), and ordered-scale (`score`) questions about text with probabilities. Refer to [](/explore-analyze/elastic-inference/eis.md#decision-on-eis).

### Jina API [jina-external]

You can use the Jina API in the following ways:

* [Jina API (hosted)](#jina-api-hosted): Call models hosted on the Jina AI platform
    * [Direct API call](#jina-direct-api): Send HTTP requests to the hosted Jina API
    * [External {{infer}}](#jina-external-infer): Call the hosted Jina API through {{es}} {{infer}} endpoints
* [On-prem](#jina-on-prem): Run models on your own infrastructure, then call the Jina API schemas exposed locally.

#### Jina API (hosted) [jina-api-hosted]

When models run on the [Jina AI](https://jina.ai/) platform, you call them through the hosted Jina API. To create a Jina AI API key, refer to [Get your Jina API key](https://jina.ai/api-dashboard/key-manager).

##### Direct API call [jina-direct-api]

Call the hosted Jina API with an HTTP request. The following example uses `curl` to send a `rerank` request for `jina-colbert-v2`:

```bash
curl https://api.jina.ai/v1/rerank \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <api_key>" \
  -d '{
    "model": "jina-colbert-v2",
    "query": "star wars main character",
    "documents": ["luke", "like", "leia", "chewy", "r2d2", "star", "wars"]
  }'
```

##### External {{infer}} [jina-external-infer]

Connect {{es}} to the hosted Jina API through {{infer}} endpoints. Refer to [External {{infer}}](docs-content://explore-analyze/elastic-inference/external.md).

To use a hosted model from {{es}}, create an {{infer}} endpoint with `"service": "jinaai"` and set `model_id` to the name of the model you want to use.

The following example creates a `rerank` endpoint for `jina-colbert-v2`:

```console
PUT _inference/rerank/jina-colbert-v2-external
{
  "service": "jinaai",
  "service_settings": {
    "api_key": "<api_key>", <1>
    "model_id": "jina-colbert-v2" <2>
  }
}
```

1. Your Jina AI API key.
2. The model to use for the {{infer}} task.

You can reference the `inference_id` of this endpoint in search queries.

For more information about creating Jina AI {{infer}} endpoints, including `text_embedding`, `embedding` and `rerank` task types, refer to the [create a JinaAI {{infer}} endpoint]({{es-apis}}operation/operation-inference-put-jinaai) API documentation.

##### Late chunking [jina-late-chunking]

```{applies_to}
stack: ga 9.3+
serverless: ga
```

External Jina AI `text_embedding` endpoints (and `embedding` endpoints in {{stack}} 9.4 and later) support [late chunking](https://jina.ai/news/late-chunking-in-long-context-embedding-models/) through the `task_settings.late_chunking` parameter (defaults to `false`).

During automatic chunking (such as ingesting into `semantic_text` or `semantic` fields), standard chunking batches chunks across multiple documents and embeds each chunk independently. When `late_chunking` is set to `true` on the endpoint, {{es}} stops batching chunks across documents and sends all chunks of a single document together in one request to the Jina API. The model processes the full document context before pooling individual chunk embeddings, which helps preserve cross-chunk references such as pronouns or concepts introduced earlier in the document. On direct `POST _inference` requests, {{es}} forwards the request's inputs together rather than isolating per document, and you can override `task_settings.late_chunking` per request.

The following example creates a `text_embedding` endpoint with `late_chunking` enabled:

```console
PUT _inference/text_embedding/jina-embeddings-v3-late-chunking
{
  "service": "jinaai",
  "service_settings": {
    "api_key": "<api_key>", <1>
    "model_id": "jina-embeddings-v3" <2>
  },
  "task_settings": {
    "late_chunking": true <3>
  },
  "chunking_settings": {
    "strategy": "sentence",
    "max_chunk_size": 250,
    "sentence_overlap": 0 <4>
  }
}
```

1. Your Jina AI API key.
2. A Jina embedding model that supports late chunking on the Jina API, such as `jina-embeddings-v3`.
3. Enables late chunking for this endpoint. You can also override `task_settings.late_chunking` on direct `POST _inference` requests.
4. Sets `sentence_overlap` to `0` so sentences are not duplicated when the Jina API concatenates a document's chunks.

Keep the following behavior and limitations in mind when using `late_chunking`:

* **When to use it**: Consider `late_chunking` when chunks within a document depend on surrounding context and lose meaning on their own, such as in technical manuals, legal contracts, research papers, or narratives. For self-contained content where chunks already make sense in isolation, standard chunking is usually a better fit.
* **Indexing trade-offs**: Because {{es}} stops batching chunks across documents and the model processes longer spans of text per request, `late_chunking` can reduce indexing throughput and increase indexing latency. Query-time search behavior does not change because queries still match against standard chunk embeddings.
* **Automatic fallback**: {{es}} automatically sends `late_chunking: false` for an outgoing request if the combined text in that request exceeds 5,500 words (including any overlapping text between chunks) or if the request includes non-text entries (such as images, audio, video, or PDFs in multimodal `embedding` tasks).
* **Service and model support**: `task_settings.late_chunking` is only supported for external Jina AI {{infer}} endpoints (`"service": "jinaai"`) with models whose Jina API schema supports it. It is not available on [Elastic {{infer-cap}} Service (EIS)](#jina-eis-getting-started), where `text_embedding` and `embedding` endpoints do not accept `task_settings`.

For more information about chunking options in {{es}}, refer to [Configuring chunking](/explore-analyze/elastic-inference/inference-api.md#infer-chunking-config) and the [create a JinaAI {{infer}} endpoint]({{es-apis}}operation/operation-inference-put-jinaai) API documentation.

#### On-prem [jina-on-prem]

With [Jina on-prem](https://github.com/jina-ai/jina-on-prem), you run Jina models in Docker containers on your own infrastructure and access them through the Jina API schemas exposed by the container. Use this option for air-gapped or network-restricted environments, offline inference, or compliance and data residency scenarios that require self-hosted model deployment.

To pull, transfer, and run a prebuilt Docker image, refer to the [Jina on-prem Quick Start](https://github.com/jina-ai/jina-on-prem/wiki/Quick-Start).

For supported text embedding and reranking models, you can connect {{es}} to the local server through {{infer}} endpoints that call the APIs exposed by the container. For the models that support this {{es}} integration, refer to the [model overview](#jina-model-overview) tables.

##### Text embedding [jina-on-prem-text-embedding]

Create a `text_embedding` endpoint with the `openai` service type so {{es}} sends OpenAI-compatible embedding requests to the Jina on-prem `/v1/embeddings` API:

```console
PUT _inference/text_embedding/jina-embed
{
  "service": "openai", <1>
  "service_settings": {
    "url": "http://embed-host:8080/v1/embeddings", <2>
    "model_id": "jina-embeddings-v5-text-small", <3>
    "api_key": "not-needed" <4>
  }
}
```

1. Use the `openai` service type so {{es}} sends OpenAI-compatible `text_embedding` requests.
2. Point `url` to the `/v1/embeddings` endpoint on your Jina on-prem host.
3. Set `model_id` to the embedding model running in the container.
4. This field is required by the {{es}} {{infer}} API but is not used by Jina on-prem. Specify any placeholder string, such as `not-needed`.

You can reference the `inference_id` of this endpoint in index mappings for the [`semantic_text`](elasticsearch://reference/elasticsearch/mapping-reference/semantic-text.md) field type, {{infer}} processors, or search queries.

##### Rerank [jina-on-prem-rerank]

Create a `rerank` endpoint with the [`custom`]({{es-apis}}operation/operation-inference-put-custom) service so {{es}} can call the Jina on-prem `/v1/rerank` API:

```console
PUT _inference/rerank/jina-on-prem-reranker-v2-custom
{
  "service": "custom", 
  "service_settings": {
    "url": "http://rerank-host:8084/v1/rerank", <1>
    "headers": {
      "Content-Type": "application/json"
    },
    "request": """
    {
      "model": "jina-reranker-v2-base-multilingual",
      "query": ${query},
      "documents": ${input}
    }
    """, <2>
    "response": { <3>
      "json_parser": {
        "relevance_score": "$.results[*].relevance_score",
        "reranked_index": "$.results[*].index"
      }
    }
  }
}
```

1. Set `url` to the `/v1/rerank` endpoint exposed by the Jina on-prem container.
2. Define the JSON body that Elasticsearch sends to Jina for each reranking request. `model` identifies the model running in the container. At inference time, Elasticsearch replaces `${query}` with the search query and `${input}` with the documents to rerank.
3. Define how Elasticsearch extracts the reranking results from the Jina response. `relevance_score` reads the score assigned to each document, and `reranked_index` reads the document's original position in the input list.

You can reference the `inference_id` of this endpoint in `rerank` {{infer}} tasks or in a [`text_similarity_reranker`](/solutions/search/ranking/semantic-reranking.md) retriever.

You can also call any model running in a Jina on-prem container directly from your application or preprocessing pipeline through the Jina API, without creating an {{es}} {{infer}} endpoint. For request formats and supported API schemas, refer to the [Jina on-prem API reference](https://github.com/jina-ai/jina-on-prem/wiki/API-Reference).

::::{note}
For models other than text embedding and reranking, call the Jina API exposed by the on-prem container, then send the results to {{es}} for indexing or search.
::::

### Cloud marketplace endpoints [jina-cloud-marketplaces-access]

When you deploy a model from a cloud marketplace, the model runs in your cloud provider account. You access it by sending HTTP requests to the endpoint created in that environment, for example an Amazon SageMaker, Azure, or Google Cloud endpoint.

The request URL and payload format depend on the provider and listing. For current marketplace listings and provider-specific setup guidance, refer to the [Jina model catalog](https://jina.ai/models#catalog).

## Pricing and licensing [jina-pricing-licensing]

Jina models are Elastic models available under a commercial license. How you are charged depends on where you deploy models and how you access them.

- Models accessed through EIS on Elastic Hosted or Elastic Serverless are billed per million tokens, or as otherwise included in EIS. For details, refer to [Pricing](/explore-analyze/elastic-inference/eis.md#pricing) and the [Elasticsearch Serverless pricing page](https://www.elastic.co/pricing/serverless-search). To use Jina models on EIS, you must have the [appropriate subscription]({{subscriptions}}) level or the trial period activated.
- Models accessed through the hosted Jina API are billed according to your Jina AI account and API usage. Refer to [Get your Jina API key](https://jina.ai/api-dashboard/key-manager).
- For Jina on-prem and other commercial licensing, contact [Elastic sales](https://www.elastic.co/contact) for pricing and licensing.


## Further reading

For more background and related resources:

* [jina-embeddings-v5-text](https://www.elastic.co/search-labs/blog/jina-embeddings-v5-text): Introduces the compact multilingual text embedding models (`small` and `nano`) and how to use them on EIS.
* [jina-embeddings-v5-omni](https://www.elastic.co/search-labs/blog/jina-embeddings-v5-omni-all-media-one-index): Explains how to embed text, images, video, and audio into a single Elasticsearch index.
* [Jina rerankers on EIS](https://www.elastic.co/search-labs/blog/jina-rerankers-elastic-inference-service): Covers `jina-reranker-v2-base-multilingual` and `jina-reranker-v3` for multilingual reranking in retrieval and RAG workflows.
* [Late chunking in long-context embedding models](https://jina.ai/news/late-chunking-in-long-context-embedding-models/): Explains how late chunking preserves document-level context across chunk embeddings.
* [Jina model catalog](https://jina.ai/models#catalog): Browse the full set of Jina Search Foundation models and their capabilities.