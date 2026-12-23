---
applies_to:
  deployment:
    self:
    ece:
    eck:
navigation_title: Upgrade the agent
description: Upgrade the Elastic Agent that ships metrics from your ECE, ECK, or self-managed cluster to AutoOps, and roll back if needed.
products:
  - id: cloud-kubernetes
  - id: cloud-enterprise
---

# Upgrade {{agent}} for AutoOps

When you [connect your ECE, ECK, or self-managed cluster to AutoOps](/deploy-manage/monitor/autoops/cc-connect-self-managed-to-autoops.md), you install an {{agent}} that ships metrics from your cluster to {{ecloud}}. This page explains how to upgrade that agent to a newer version to get fixes and improvements.

The agent version doesn't need to match the version of your {{es}} cluster. Upgrading the agent doesn't change your cluster, and your cluster stays connected to AutoOps.

## Before you begin [upgrade-prerequisites]
Consider the following before proceeding:

* You know which [installation method](/deploy-manage/monitor/autoops/cc-connect-self-managed-to-autoops.md#select-installation-method) was used to install the agent.
* You have access to the machine or {{k8s}} cluster where the agent runs.
* For the {{k8s}} manifest, Docker, and Linux methods, you have a copy of the [`autoops-install`](https://github.com/elastic/autoops-install) repository on a machine that can reach the agent:

    ```sh
    git clone https://github.com/elastic/autoops-install.git
    cd autoops-install
    ```

* {{agent}} versions 9.4.9+ (in the 9.4 series) and 9.5.6+ authenticate with the Cloud Connect API key in `ELASTIC_CLOUD_CONNECTED_MODE_API_KEY` instead of the AutoOps token. Agents installed through the installation wizard already have this variable. If your agent doesn't have it, [connect to AutoOps](/deploy-manage/monitor/autoops/cc-connect-self-managed-to-autoops.md#connect-to-autoops) again to get a key before you upgrade. 

  If the new version needs the key and the agent doesn't have it, the upgrade script stops and doesn't change anything.

## Upgrade the agent [upgrade-agent]

Follow the steps for the installation method that was used to install the agent.

::::::{tab-set}
:group: autoops-upgrade-method

:::::{tab-item} {{k8s}} or Docker
:sync: upgrade-script

Use the `upgrade/upgrade_autoops.sh` script to upgrade agents installed with the {{k8s}} YAML manifest or with the Docker command. It also works with Podman. 

The script changes the agent's version. It keeps your settings and the credentials that the new version uses, and removes the AutoOps token variables that the new version no longer reads. It never prints the values of your environment variables.

$$$upgrade-default-changes$$$
By default, the script also makes the following changes. Add the given options to both commands in the script to change the default behavior:

* If the agent has a memory limit and no `GOMEMLIMIT`, the script adds a `GOMEMLIMIT` at 80% of that limit so the agent frees memory before it reaches the limit. Add `--memory-limit <size>` to set a memory limit during the upgrade, for example `--memory-limit 512Mi`. Add `--no-defaults` to change the version and nothing else.
* When the new version authenticates with the Cloud Connect API key, the script removes `AUTOOPS_TOKEN` and `AUTOOPS_TEMP_RESOURCE_ID`, because that version no longer reads them. On {{k8s}}, the values stay in your secret. A [rollback](#roll-back-upgrade) brings the variables back. To keep them, add `--keep-unused-env`.
* An agent that runs the configuration file inside the image gets the configuration of the new version. If you mounted your own configuration file, the script keeps it and doesn't update it, so check that it works with the new version. To use the file inside the new image instead, add `--reset-config`. Changes in your own file are not carried over.

For all options and exit codes, refer to the [`autoops-install` README](https://github.com/elastic/autoops-install#upgrading-an-installed-agent).

Run the script as follows:

1. Complete a dry run. This command shows finds the agent and presents a plan of what will change, without actually changing anything:

    ```sh
    ./upgrade/upgrade_autoops.sh --version <version> --dry-run
    ```

    If the agent runs in a {{k8s}} namespace other than the current one, add `--namespace <namespace>`. If more than one agent is found, the script lists them and tells you how to pick one.

2. Review the plan, including the current and new image, the settings that are not changing, the settings that will be added, and the environment variables that will be removed. Variables are listed by name only.
3. Run the upgrade. The script asks you to confirm before it changes anything. To skip the confirmation, for example in automation, add `--yes`.

    ```sh
    ./upgrade/upgrade_autoops.sh --version <version>
    ```

The script then makes these changes:

* **{{k8s}}**
  * The script changes the container image and environment variables, then waits for the rollout to finish.
  * The manifest is not applied again, so your secret, resources, and volumes stay as they are.
  * If the new version isn't ready in time, the previous version is restored.
* **Docker or Podman**
  * The script starts a new container from the new image with the same command, limits, network, volumes, and environment, except for the environment variables that were removed.
  * The old container is kept as `<name>.autoops-backup`.
  * If the new container doesn't stay up, the old one is started again.

If you didn't add options, the script also applies the [default changes](#upgrade-default-changes): it adds a `GOMEMLIMIT`, removes `AUTOOPS_TOKEN` and `AUTOOPS_TEMP_RESOURCE_ID`, and updates the configuration file inside the image.

:::{note}
If you installed the agent with Docker Compose, change the version in the `image` line of your `docker-compose.yml` file instead, and then run `docker compose up -d`. An agent that is upgraded with the script is replaced by the version in the file the next time you run Docker Compose.
:::

:::::

:::::{tab-item} Helm
:sync: upgrade-helm

Upgrade the Helm release to the chart version that matches the agent version you want. Add `--reuse-values` to keep the values you set during the installation.

1. Update the Elastic Helm repository:

    ```sh
    helm repo update elastic
    ```

2. Find the name and namespace of the release:

    ```sh
    helm list --all-namespaces
    ```

3. Upgrade the release:

    ```sh
    helm upgrade <release_name> elastic/elastic-agent \
      --namespace <namespace> \
      --reuse-values \
      --version <version>
    ```

:::::

:::::{tab-item} Linux
:sync: upgrade-linux

On Linux, upgrade the agent by running the installation command again with the new version and the `--reinstall` option. This removes the installed agent and installs the new version with its own configuration file.

:::{warning}
`--reinstall` removes any {{agent}} that is installed on the machine, including an agent that is managed by {{fleet}} or used for something other than AutoOps. The previous version is not restored automatically. To go back, install the earlier version again with `--reinstall`. Refer to [Roll back the upgrade](#roll-back-upgrade).
:::

1. Collect the parameters you used for the installation. Nothing is carried over from the old installation, so you have to pass them all again. If you no longer have them, repeat the steps to [connect to AutoOps](/deploy-manage/monitor/autoops/cc-connect-self-managed-to-autoops.md#connect-to-autoops) to generate the command again.
2. Run the script with `--version` and `--reinstall`:

    ```sh
    ./linux/install_autoops.sh \
      --version <version> \
      --reinstall \
      --otel-endpoint "<AUTOOPS_OTEL_URL>" \
      --ccm-api-key "<ELASTIC_CLOUD_CONNECTED_MODE_API_KEY>" \
      --es-endpoint "<AUTOOPS_ES_URL>" \
      --es-api-key "<AUTOOPS_ES_API_KEY>"
    ```

    If you use basic authentication, replace `--es-api-key` with `--es-username` and `--es-password`.

Without `--reinstall`, the script stops when an {{agent}} is already installed and doesn't change anything.

:::::

:::::{tab-item} ECK
:sync: upgrade-eck
```{applies_to}
eck: ga 3.3
```
The agent version you want must meet the [version requirements](/deploy-manage/monitor/autoops/cc-connect-self-managed-to-autoops.md#prerequisites) for your license type.

With ECK, the operator manages the agent. To upgrade it, change `spec.version` in your `AutoOpsAgentPolicy` resource. The operator then rolls out the new version.

```sh
kubectl patch autoopsagentpolicy <policy_name> --namespace <namespace> \
  --type merge -p '{"spec":{"version":"<version>"}}'
```

Alternatively, change `spec.version` in your manifest and apply it again.

:::::

::::::

## Check the upgrade [check-upgrade]

After the upgrade, check that the agent runs the new version and ships metrics:

1. Check that the agent is running. Use the command for your installation method:

    * **{{k8s}} or Helm**

        ```sh
        kubectl get pods --namespace <namespace>
        ```

    * **Docker**

        ```sh
        docker ps
        ```

    * **Linux**

        ```sh
        sudo systemctl status elastic-agent
        ```

    * **ECK**

        ```sh
        kubectl describe autoopsagentpolicy <policy_name>
        ```

2. Log in to [{{ecloud}}](https://cloud.elastic.co/home). Open AutoOps for your cluster and check if new data arrives. This can take a few minutes.

If the agent runs but no data arrives, refer to [](/deploy-manage/monitor/autoops/cc-cloud-connect-autoops-troubleshooting.md).

## Roll back the upgrade [roll-back-upgrade]

To go back to the previous version of the agent:

* **{{k8s}} or Docker**: Run the script with `--rollback`. On {{k8s}}, the Deployment goes back to its previous revision. On Docker, the backup container is started again under the original name. Environment variables that the upgrade removed are restored.

    ```sh
    ./upgrade/upgrade_autoops.sh --rollback
    ```

* **Helm**: Run `helm rollback <release_name> --namespace <namespace>`.
* **Linux**: Run the installation command again with the earlier version and `--reinstall`. This works for {{agent}} versions that authenticate with the Cloud Connect API key (9.4.9+ in the 9.4 series and 9.5.6+).
* **ECK**: Set `spec.version` back to the previous version.
