---
navigation_title: Text classification at ingest time
description: Load a Hugging Face text classification model into Elasticsearch with Eland and use it in an ingest pipeline to classify text at ingest time.
mapped_pages:
  - https://www.elastic.co/guide/en/elasticsearch/reference/current/nlp-example.html
applies_to:
  stack: ga
  serverless:
    elasticsearch: ga
    observability: ga
    security: ga
products:
  - id: elasticsearch
---

# Classify text at ingest time with a trained NLP model [nlp-example]

Learn how to load a machine learning trained model into {{es}} and use it to enrich your documents at ingest time. Because the model runs as each document is indexed, every new document is classified automatically, with no extra processing step afterwards. 

In this tutorial, you classify photo comments as positive or negative and store the result alongside each comment.

**By the end of this tutorial, you can:**

* Set up {{es}} to run trained models.
* Load a text classification model into {{es}} with the Eland {{es}} client, and verify that it's ready to use in an ingest pipeline.
* Create an {{es}} index with a predefined mapping and add an inference pipeline.
* Ingest photo comment data into the index and observe that the pipeline enriches your documents.

{{es}} supports many different ways to use machine learning models. Once you're comfortable with the steps involved, use this tutorial as a blueprint for working with other machine learning trained models.

## Before you begin [nlp-example-before-you-begin]

To complete this tutorial, you need:

* Basic knowledge of running commands with Git and Docker
* Basic knowledge of sending requests to {{es}} from the {{kib}} Dev Tools or with cURL
* Git and Docker installed, to clone and build Eland

## Set up {{es}} [nlp-example-cloud-deployment]

Set up {{es}} before you load the model.

::::{applies-switch}

:::{applies-item} ess: ga

If you want to use an {{ech}} deployment:

1. If you don't have an Elastic Cloud deployment yet, [create one](../../../deploy-manage/deploy/elastic-cloud/create-an-elastic-cloud-hosted-deployment.md).

    :::{important}
    When you create the deployment, save the username and password of the `elastic` user. They're displayed only once, and you need them to upload the model later in this tutorial.
    :::
2. In the [{{ecloud}} Console](https://cloud.elastic.co?page=docs&placement=docs-body), find your deployment on the home page or the **Hosted deployments** page, and select **Manage**.
3. Go to **Actions** → **Edit deployment**.
4. Set the machine learning capacity, which you need to upload and deploy trained models:
    * If autoscaling is turned on (default): In the **Machine Learning instances** section, set **Minimum size per zone** to at least 2GB of RAM.
    * If autoscaling is turned off: In the **Machine Learning instances** section, select **+ Add capacity**, then set **Size per zone** to at least 2GB of RAM.
5. Select **Save**.

:::

:::{applies-item} serverless: ga

If you want to use {{serverless-full}}:

[Create a Serverless project](../../../deploy-manage/deploy/elastic-cloud/create-serverless-project.md) and select the **Elasticsearch**, **Observability**, or **Security** project type, or open an existing one. To learn more about the differences between project types, refer to [{{serverless-full}}](../../../deploy-manage/deploy/elastic-cloud/serverless.md#get-started).

You don't need to add machine learning capacity. The project provides it automatically when you deploy the model.

You also need an API key to upload the model. Create one from the **API key** tab of the **Connection details** panel, or from the **API keys** page, which you can open with the [global search field](../../find-and-organize/find-apps-and-objects.md).

:::

:::{applies-item} self: ga

If you want to use a self-managed cluster, choose one of the following options.

**If you don't have a cluster yet:** Set up {{es}} and {{kib}} locally with the [local development quickstart](../../../deploy-manage/deploy/self-managed/local-development-installation-quickstart.md). This setup comes with a one-month trial license and a node that can run machine learning, so you don't need to configure anything else.

**If you already have a cluster:**

1. Make sure you have the [appropriate subscription](https://www.elastic.co/subscriptions) level or an active trial. Deploying trained models isn't available with a Basic license.
2. Make sure at least one node in your cluster has the `ml` role, which you need to upload and deploy trained models. Nodes have this role by default, unless you set `node.roles` explicitly. For details, refer to [Machine learning node](../../../deploy-manage/distributed-architecture/clusters-nodes-shards/node-roles.md#ml-node-role).

:::

::::

## Clone Eland [nlp-example-clone-eland]

Elastic's [Eland](https://github.com/elastic/eland) tool makes it easy to upload trained models to your deployment through Docker. Eland is a specialized {{es}} client for exploring and manipulating data, which you can use to upload trained models into {{es}}.

To clone and build Eland using Docker, run the following commands:

```sh
git clone https://github.com/elastic/eland.git
cd eland
docker build -t elastic/eland . <1>
```

1. Builds the Docker image and tags it `elastic/eland`. The next step runs this image.

## Deploy the trained model [nlp-example-deploy-model]

Now that {{es}} is set up and you have a way to upload models, choose a trained model that fits your data. [Hugging Face](https://huggingface.co/) has a large repository of publicly available trained models. The model you choose depends on your data and what you want to do with it.

In this tutorial, you have a data set of photo comments. To promote a positive atmosphere on your platform, you want the first few comments on each photo to be positive comments. For this task, the [`distilbert-base-uncased-finetuned-sst-2-english`](https://huggingface.co/distilbert-base-uncased-finetuned-sst-2-english?text=I+like+you.+I+love+you) model is a good fit.

To deploy the model, upload it to {{es}} with Eland, then check that it's ready to use. The connection details you pass to Eland depend on your deployment:

::::{applies-switch}

:::{applies-item} ess: ga

1. Upload the model to {{es}} by providing these options to Eland:

    ```sh
    docker run -it --rm --network host \
        elastic/eland \
        eland_import_hub_model \
          --url https://ml-test.es.us-west1.gcp.cloud.es.io \ <1>
          -u elastic -p <PASSWORD> \ <2>
          --hub-model-id distilbert-base-uncased-finetuned-sst-2-english \ <3>
          --task-type text_classification \ <4>
          --start
    ```

    1. The {{es}} endpoint. To find it, refer to [Find your {{es}} endpoint](../../../solutions/search/set-up/api-key-and-endpoints.md#find-your-elasticsearch-endpoint).
    2. The deployment username and password that you saved when you [set up your deployment](#nlp-example-cloud-deployment). The username is `elastic`. If you didn't save the password, [reset it](../../../deploy-manage/users-roles/cluster-or-deployment-auth/manage-elastic-user-cloud.md).
    3. The trained model ID. This comes from Hugging Face. This example uses the [`distilbert-base-uncased-finetuned-sst-2-english`](https://huggingface.co/distilbert-base-uncased-finetuned-sst-2-english) model.
    4. The trained model task type. This is the kind of machine learning task the model is designed to achieve. It's one of: `fill_mask`, `ner`, `text_classification`, `text_embedding`, and `zero_shot_classification`. For this use case, use `text_classification`.

    This script is faster on a local cluster. On {{serverless-full}} and {{ech}}, it can take a few minutes.

2. Go to the **Trained Models** page using the [global search field](../../find-and-organize/find-apps-and-objects.md) and wait until the model is fully deployed before you continue.

:::

:::{applies-item} serverless: ga

1. Upload the model with Eland:

    ```sh
    docker run -it --rm --network host \
        elastic/eland \
        eland_import_hub_model \
          --url <ELASTICSEARCH_URL> \ <1>
          --es-api-key <API_KEY> \ <2>
          --hub-model-id distilbert-base-uncased-finetuned-sst-2-english \ <3>
          --task-type text_classification \ <4>
          --start <5>
    ```

    1. The {{es}} endpoint. To find it, refer to [Find your {{es}} endpoint](../../../solutions/search/set-up/api-key-and-endpoints.md#find-your-elasticsearch-endpoint).
    2. An API key, used in place of a username and password. Create one from the **API key** tab of the **Connection details** panel, or from the **API keys** page, which you can open with the [global search field](../../find-and-organize/find-apps-and-objects.md).
    3. The trained model ID. This comes from Hugging Face. This example uses the [`distilbert-base-uncased-finetuned-sst-2-english`](https://huggingface.co/distilbert-base-uncased-finetuned-sst-2-english) model.
    4. The trained model task type. For this example, use `text_classification`.
    5. Deploys the model after the upload.

    This script is faster on a local cluster. On {{serverless-full}} and {{ech}}, it can take a few minutes.

2. When the script finishes, go to the **Trained Models** page using the [global search field](../../find-and-organize/find-apps-and-objects.md) to verify that the model is ready.

:::

:::{applies-item} self: ga

1. Upload the model to {{es}} by providing these options to Eland:

    ```sh
    docker run -it --rm --network host \
        elastic/eland \
        eland_import_hub_model \
          --url http://localhost:9200 \ <1>
          -u elastic -p <PASSWORD> \ <2>
          --hub-model-id distilbert-base-uncased-finetuned-sst-2-english \ <3>
          --task-type text_classification \ <4>
          --start
    ```

    1. The {{es}} endpoint.
    2. The password of the `elastic` user. You can find it in the `.env` file of the `elastic-start-local` folder.
    3. The trained model ID. This comes from Hugging Face. This example uses the [`distilbert-base-uncased-finetuned-sst-2-english`](https://huggingface.co/distilbert-base-uncased-finetuned-sst-2-english) model.
    4. The trained model task type. This is the kind of machine learning task the model is designed to achieve. It's one of: `fill_mask`, `ner`, `text_classification`, `text_embedding`, and `zero_shot_classification`. For this use case, use `text_classification`.

    This script is faster on a local cluster. On {{serverless-full}} and {{ech}}, it can take a few minutes.

2. Once your model is deployed, go to the **Trained Models** page using the [global search field](../../find-and-organize/find-apps-and-objects.md) to verify that it's ready.

:::

::::

## Create an index and define an ML inference pipeline [nlp-example-create-index-and-define-ml-inference-pipeline]

Before you ingest photo comments into {{es}}, create an index and an ML inference pipeline. The pipeline runs the uploaded model on the `body` field of each incoming photo comment and writes the classification to `ml.inference.positivity_result`.

Photo comments look like this when they're uploaded as a document:

```js
{
  "photo_id": "78sdv71-8vdkjaj-knew629-vc8459p",
  "body": "your dog is so cute!"
}
```

1. Create the index and its mapping. In [Console](../../query-filter/tools/console.md), or with a cURL command, run:

    ```js
    PUT photo-comments
    {
      "mappings": {
        "properties": {
          "photo_id": { "type": "keyword" },
          "body": { "type": "text" }
        }
      }
    }
    ```

2. Create the ingest pipeline:

    ```js
    PUT _ingest/pipeline/photo-comments
    {
      "processors": [
        {
          "inference": {
            "model_id": "distilbert-base-uncased-finetuned-sst-2-english",
            "target_field": "ml.inference.positivity_result", <1>
            "field_map": {
              "body": "text_field" <2>
            }
          }
        }
      ]
    }
    ```

    1. The field {{es}} writes the result to.
    2. Maps `body` to `text_field`, the field the model reads.

## Index documents and view the results [nlp-example-index-documents]

At this point, everything is ready to enrich documents at index time.

1. Index two photo comments with the pipeline you created, one positive and one negative:

    ```js
    POST photo-comments/_bulk?pipeline=photo-comments <1>
    { "index": { "_id": "comment-1" } }
    { "photo_id": "78sdv71-8vdkjaj-knew629-vc8459p", "body": "your dog is so cute!" }
    { "index": { "_id": "comment-2" } }
    { "photo_id": "78sdv71-8vdkjaj-knew629-vc8459p", "body": "this photo is blurry and boring" }
    ```

    1. Sends every document in the request through the `photo-comments` pipeline.

2. Retrieve both documents and view the enriched data:

    ```js
    GET photo-comments/_mget
    {
      "ids": [ "comment-1", "comment-2" ]
    }
    ```

    ```js
    {
      "docs": [
        {
          "_index": "photo-comments",
          "_id": "comment-1",
          ...
          "_source": {
            "photo_id": "78sdv71-8vdkjaj-knew629-vc8459p",
            "body": "your dog is so cute!",
            "ml": {
              "inference": {
                "positivity_result": { <1>
                  "predicted_value": "POSITIVE", <2>
                  "prediction_probability": 0.999802292357666, <3>
                  "model_id": "distilbert-base-uncased-finetuned-sst-2-english"
                }
              }
            }
          }
        },
        {
          "_index": "photo-comments",
          "_id": "comment-2",
          ...
          "_source": {
            "photo_id": "78sdv71-8vdkjaj-knew629-vc8459p",
            "body": "this photo is blurry and boring",
            "ml": {
              "inference": {
                "positivity_result": {
                  "predicted_value": "NEGATIVE", <4>
                  "prediction_probability": 0.9998151567568214, <5>
                  "model_id": "distilbert-base-uncased-finetuned-sst-2-english"
                }
              }
            }
          }
        }
      ]
    }
    ```

    1. The classification result.
    2. The label. For the first comment, `predicted_value` is `POSITIVE`.
    3. The confidence of the label. The model predicted with 99.98% confidence that the first comment is positive.
    4. For the second comment, the model predicts `NEGATIVE`.
    5. The model predicted with 99.98% confidence that the second comment is negative.

## Next steps [nlp-example-next-steps]

* Write search queries that boost on `ml.inference.positivity_result.predicted_value`. To get started, refer to [Query DSL](../../query-filter/languages/querydsl.md) and the `should` clause of the [Boolean query](elasticsearch://reference/query-languages/query-dsl/query-dsl-bool-query.md).
* Use this tutorial as a blueprint for working with other trained models. Find a model that fits your data in [Compatible third party models](ml-nlp-model-ref.md).

## Related pages [nlp-example-learn-more]

* [NLP Overview](ml-nlp-overview.md)
* [Deploying a model ML guide](ml-nlp-deploy-models.md)
* [Eland Authentication methods](ml-nlp-import-model.md#ml-nlp-authentication)
* [Docker section of Eland readme](https://github.com/elastic/eland#docker)