---
navigation_title: Ubuntu
mapped_pages:
  - https://www.elastic.co/guide/en/cloud-enterprise/current/ece-configure-hosts-ubuntu-cloud.html
  - https://www.elastic.co/guide/en/cloud-enterprise/current/ece-configure-hosts-ubuntu-onprem.html
applies_to:
  orchestration:
    ece:
products:
  - id: cloud-enterprise
---

# Configure an Ubuntu host [ece-configure-hosts-ubuntu]

Use the steps on this page to prepare an Ubuntu server for {{ece}} (ECE): install and configure Docker, set up an XFS volume for ECE data, tune kernel and systemd parameters for production workloads, and pin the Docker version to prevent unattended upgrades.

* [Install Docker](#ece-install-docker-ubuntu)
* [Set up XFS quotas](#ece-xfs-setup-ubuntu)
* [Update the configurations settings](#ece-update-config-ubuntu)
* [Configure the Docker daemon options](#ece-configure-docker-daemon-ubuntu)
* [Verify the host configuration](#ece-verify-host-config-ubuntu)

{applies_to}`orchestration: { ece: 'ga 4.2' }` If you need IPv6 egress from ECE containers, ensure the host has working dual-stack (IPv4 and IPv6) connectivity, and complete the optional Docker dual-stack steps in [Configure the Docker daemon options](#ece-ubuntu-ipv6-egress).


## Install Docker on Ubuntu [ece-install-docker-ubuntu]

Install a compatible Docker version on Ubuntu using `apt`.

::::{include} /deploy-manage/deploy/_snippets/ece-supported-combinations.md
::::


1. Install the Docker repository dependencies:

    ```sh
    sudo apt-get install ca-certificates curl gnupg lsb-release
    ```

2. Add Docker’s official GPG key:

    ```sh
    sudo mkdir -m 0755 -p /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    ```

3. Add the stable Docker repository:

    ```sh
    echo \
      "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
      $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    ```

4. Install the correct version of the `docker-ce` package. The following command is an example of installing Docker 27.0. To install a different Docker version, replace 27.0 with your preferred version from the [Support matrix](https://www.elastic.co/support/matrix#elastic-cloud-enterprise).

    ```sh
    sudo apt update && sudo apt install -y docker-ce=5:27.0.* docker-ce-cli=5:27.0.* containerd.io
    ```



## Set up XFS quotas [ece-xfs-setup-ubuntu]

XFS is required to support disk space quotas for {{es}} data directories. Some Linux distributions such as RHEL and Rocky Linux already provide XFS as the default file system. On Ubuntu, you need to set up an XFS file system and have quotas enabled.

Disk space quotas set a limit on the amount of disk space an {{es}} cluster node can use. Currently, quotas are calculated by a static ratio of 1:32, which means that for every 1 GB of RAM a cluster is given, a cluster node is allowed to consume 32 GB of disk space.

::::{note}
Using LVM, `mdadm`, or a combination of the two for block device management is possible, but the configuration is not covered here, and it is not supported by {{ece}}.
::::


::::{important}
You must use XFS and have quotas enabled on all allocators, otherwise disk usage won’t display correctly.
::::


**Example:** Set up XFS on a single, pre-partitioned block device named `/dev/xvdg1`.

1. Format the partition:

    ```sh
    sudo mkfs.xfs /dev/xvdg1
    ```

2. Create the `/mnt/data/` directory as a mount point:

    ```sh
    sudo install -o $USER -g $USER -d -m 700 /mnt/data
    ```

3. Add an entry to the `/etc/fstab` file for the new XFS volume. The default filesystem path used by {{ece}} is `/mnt/data`.

    ```sh
    /dev/xvdg1	/mnt/data	xfs	defaults,nofail,x-systemd.automount,prjquota,pquota  0 2
    ```

4. Regenerate the mount files:

    ```sh
    sudo systemctl daemon-reload
    sudo systemctl restart local-fs.target
    ```



## Update the configurations settings [ece-update-config-ubuntu]

1. Stop the Docker service:

    ```sh
    sudo systemctl stop docker
    ```

2. Enable cgroup accounting for memory and swap space.

    1. In the `/etc/default/grub` file, ensure that the `GRUB_CMDLINE_LINUX=` variable includes these values:

        ```sh
        cgroup_enable=memory swapaccount=1 cgroup.memory=nokmem
        ```

    2. Update your Grub configuration:

        ```sh
        sudo update-grub
        ```

3. Configure kernel parameters:

    ```sh
    cat <<EOF | sudo tee -a /etc/sysctl.conf
    vm.max_map_count=1048576 <1>
    net.ipv4.ip_forward=1 <2>
    net.ipv4.tcp_retries2=5 <3>
    net.netfilter.nf_conntrack_tcp_timeout_established=7200
    net.netfilter.nf_conntrack_max=262140
    vm.swappiness=1 <4>
    EOF
    ```
    1. This setting is required by {{es}}.
    2. Enable forwarding so the Docker networking works as expected.
    3. Decrease the maximum number of TCP retransmissions to 5 as recommended for {{es}} TCP retransmission timeout. [Learn more](/deploy-manage/deploy/self-managed/system-config-tcpretries.md).
    4. Set to 1 to prevent the host from swapping too early.

    ::::{note}
    :applies_to: { orchestration: { ece: 'ga 4.2' } }
    If you need IPv6 egress from containers, also add `net.ipv6.conf.all.forwarding=1` to the same `sysctl` configuration.
    ::::

    ::::{important}
    The `net.ipv4.tcp_retries2` setting applies to all TCP connections and affects the reliability of communication with systems other than {{es}} clusters too. If your clusters communicate with external systems over a low quality network then you may need to select a higher value for `net.ipv4.tcp_retries2`.
    ::::

    :::{note}
    According to [{{es}} networking settings](elasticsearch://reference/elasticsearch/configuration-reference/networking-settings.md), {{es}} overrides TCP keepalive settings at the socket level for its own connections:
    * If system-level values exceed 300 seconds, {{es}} automatically lowers them to 300 seconds.
    * Values below 300 seconds are used as-is.
    
    For non-{{es}} connections such as the proxy layer, consider reducing the following TCP keepalive parameters to detect stale network sessions and prevent firewalls from dropping silent connections:
    * `net.ipv4.tcp_keepalive_time`
    * `net.ipv4.tcp_keepalive_intvl`
    * `net.ipv4.tcp_keepalive_probes`
    :::


    1. Apply the settings:

        ```sh
        sudo sysctl -p
        ```

4. Adjust the system limits.

    Add the following configuration values to the `/etc/security/limits.conf` file. These values are derived from our experience with the {{ecloud}} hosted offering and should be used for {{ece}} as well. These settings apply to host-level processes and interactive user sessions (for example, SSH).

    ::::{tip}
    If you are using a user name other than `elastic`, adjust the configuration values accordingly.
    ::::


    ```sh
    *                soft    nofile         1024000
    *                hard    nofile         1024000
    *                soft    memlock        unlimited
    *                hard    memlock        unlimited
    elastic          soft    nofile         1024000
    elastic          hard    nofile         1024000
    elastic          soft    memlock        unlimited
    elastic          hard    memlock        unlimited
    elastic          soft    nproc          unlimited
    elastic          hard    nproc          unlimited
    root             soft    nofile         1024000
    root             hard    nofile         1024000
    root             soft    memlock        unlimited
    ```

    ::::{important}
    The `/etc/security/limits.conf` settings are PAM-based and do not apply to processes running inside Docker containers. To ensure the same limits are enforced inside containers, you must also configure the Docker daemon default ulimits. Refer to [Configure the Docker daemon options](#ece-configure-docker-daemon-ubuntu) for details.
    ::::

5. NOTE: This step is optional if the Docker registry doesn’t require authentication.

    Authenticate the `elastic` user to pull images from the Docker registry you use, by creating the file `/home/elastic/.docker/config.json`. This file needs to be owned by the `elastic` user. If you are using a user name other than `elastic`, adjust the path accordingly.

    **Example**: If you use `docker.elastic.co`, the file content looks like this:

    ```text
    {
     "auths": {
       "docker.elastic.co": {
         "auth": "<auth-token>"
       }
     }
    }
    ```

6. If you did not create the mount point earlier (if you did not set up XFS), create the `/mnt/data/` directory as a mount point:

    ```sh
    sudo install -o $USER -g $USER -d -m 700 /mnt/data
    ```

7. If you [set up a new device with XFS](#ece-xfs-setup-ubuntu) earlier:

    1. Mount the block device (change the device name if you use a different device than `/dev/xvdg1`):

        ```sh
        sudo mount /dev/xvdg1 /mnt/data
        ```

    2. Set the permissions on the newly mounted device:

        ```sh
        sudo chown $USER:$USER /mnt/data
        ```

8. Create the `/mnt/data/docker` directory for the Docker service storage:

    ```sh
    sudo install -o $USER -g $USER -d -m 700 /mnt/data/docker
    ```



## Configure the Docker daemon options [ece-configure-docker-daemon-ubuntu]

Docker daemon configuration can be defined in multiple ways. In this guide, Docker is configured using both the [daemon configuration file (`/etc/docker/daemon.json`)](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file) and a systemd service override. The `daemon.json` file defines runtime settings for the Docker daemon, while the systemd configuration controls how the daemon is started and which command-line flags are applied.

For more information, refer to the [Docker daemon configuration overview](https://docs.docker.com/config/daemon/).

1. Create the `/etc/docker` directory if it does not exist, then create or update the `/etc/docker/daemon.json` file with the following configuration:

    ```json
    {
      "default-ulimits": {
        "nofile": {
          "Name": "nofile",
          "Hard": 1024000,
          "Soft": 1024000
        },
        "memlock": {
          "Name": "memlock",
          "Hard": -1,
          "Soft": -1
        },
        "nproc": {
          "Name": "nproc",
          "Hard": -1,
          "Soft": -1
        }
      }
    }
    ```

    This configuration ensures that all containers created by the Docker daemon inherit the required resource limits, which are not inherited from `/etc/security/limits.conf`.

    ::::{note}
    If you already have a `/etc/docker/daemon.json` file with other settings, merge the `default-ulimits` key into the existing file rather than replacing it.
    ::::

1. Create the `/etc/systemd/system/docker.service.d` directory if it does not exist, then create or update the `/etc/systemd/system/docker.service.d/docker.conf` file with the following configuration:

    ```ini
    [Unit]
    Description=Docker Service
    After=multi-user.target

    [Service]
    Environment="DOCKER_OPTS=-H unix:///run/docker.sock --data-root /mnt/data/docker --storage-driver=overlay2 --bip=172.17.42.1/16 --raw-logs --log-opt max-size=500m --log-opt max-file=10 --icc=false" <1>
    ExecStart=
    ExecStart=/usr/bin/dockerd $DOCKER_OPTS
    ```
    1. You can adjust `--log-opt max-size` and `--log-opt max-file` to configure container log rotation settings for the Docker daemon.

    ::::{tip}
    Alternatively, you can use `sudo systemctl edit docker` to create a systemd override file. This command automatically creates the appropriate directory and opens an editor for you to define the override configuration.
    ::::

    ::::{note}
    Docker creates a default bridge network that can conflict with IP ranges used in your internal network. The `--bip` parameter defines both the bridge IP address and the subnet used by Docker.

    To avoid conflicts, replace the `--bip=172.17.42.1/16` parameter in our examples with a subnet that does not overlap with your existing network ranges. If there is no conflict, you can omit the `--bip` parameter. This setting is local to each host, so the same value can be reused across all hosts in the ECE platform.

    For more information, refer to the [dockerd command line reference](https://docs.docker.com/engine/reference/commandline/dockerd/).
    ::::

1. Apply the updated Docker daemon configuration.

    1. Reload the Docker daemon configuration:

        ```sh
        sudo systemctl daemon-reload
        ```

    1. Restart the Docker service:

        ```sh
        sudo systemctl restart docker
        ```

    1. Enable Docker to start on boot:

        ```sh
        sudo systemctl enable docker
        ```

1. Enable your user to communicate with the Docker subsystem by adding it to the `docker` group:

    ```sh
    sudo usermod -aG docker $USER
    ```

1. Recommended: Tune your network settings.

    Create a `70-cloudenterprise.conf` file in the `/etc/sysctl.d/` file path that includes these network settings:

    ```sh
    cat << SETTINGS | sudo tee /etc/sysctl.d/70-cloudenterprise.conf
    net.ipv4.tcp_max_syn_backlog=65536
    net.core.somaxconn=32768
    net.core.netdev_max_backlog=32768
    SETTINGS
    ```

1. Pin the Docker version to ensure that the package does not get upgraded:

    ```sh
    echo "docker-ce hold" | sudo dpkg --set-selections
    echo "docker-ce-cli hold" | sudo dpkg --set-selections
    echo "containerd.io hold" | sudo dpkg --set-selections
    ```

### Optional: Enable dual-stack networking for IPv6 egress [ece-ubuntu-ipv6-egress]
```{applies_to}
orchestration:
  ece: ga 4.2
```

::::{include} /deploy-manage/deploy/_snippets/ece-docker-ipv6-daemon.md
::::

## Verify the host configuration [ece-verify-host-config-ubuntu]

After you finish the configuration steps, reboot the host and confirm that the Docker settings persist.

1. Reboot your system to ensure that all configuration changes take effect:

    ```sh
    sudo reboot
    ```

1. After rebooting, verify that your Docker settings persist as expected:

    ```sh
    sudo docker info | grep Root
    ```

    If the command returns `Docker Root Dir: /mnt/data/docker`, then your changes were applied successfully and persist as expected.

    If the command returns `Docker Root Dir: /var/lib/docker`, then you need to troubleshoot the previous configuration steps until the Docker settings are applied successfully before continuing with the installation process. For more information, check [Docker daemon configuration](https://docs.docker.com/engine/daemon/) in the Docker documentation.

## Next steps

Repeat these host preparation steps for every Ubuntu host that you want to use with {{ece}}. After preparing and verifying all hosts, continue to [Installation procedures](install-ece-procedures.md) to install {{ece}}.

