# 01 · What Docker is, and why it exists

> By the end of this chapter you can explain, in plain words, what an image, a container and a registry are, and what happens when you type `docker run`.

## The problem Docker solves

An application never runs alone. It needs a language runtime of a certain version, system libraries, configuration files and environment variables. On your laptop all of that happens to be in place; on the server, or on a colleague's machine, something is always slightly different. That is the origin of "it works on my machine".

Docker packs the application **together with everything it needs** into one artefact, an **image**, and runs it the same way everywhere.

## Three words to know

| Word | What it is | An everyday comparison |
| --- | --- | --- |
| **Image** | A read-only package: a file system (the app, its runtime, its libraries) plus settings such as the command to start. | A recipe with all the ingredients sealed in the box. |
| **Container** | A running instance of an image: a normal process on the host, fenced off so it sees only its own files, network and processes. | The meal cooked from that box. You can cook many from one box. |
| **Registry** | A server that stores images so they can be shared: Docker Hub, GitHub Container Registry, Amazon ECR. | The shop the boxes are sold from. |

## Containers are not small virtual machines

```text
 Virtual machines                         Containers
 ┌──────┐ ┌──────┐ ┌──────┐               ┌──────┐ ┌──────┐ ┌──────┐
 │ App  │ │ App  │ │ App  │               │ App  │ │ App  │ │ App  │
 │ Libs │ │ Libs │ │ Libs │               │ Libs │ │ Libs │ │ Libs │
 │ OS   │ │ OS   │ │ OS   │               └──────┘ └──────┘ └──────┘
 └──────┘ └──────┘ └──────┘               ┌──────────────────────────┐
 ┌──────────────────────────┐             │  Docker Engine           │
 │  Hypervisor              │             ├──────────────────────────┤
 ├──────────────────────────┤             │  Host OS (one kernel)    │
 │  Host                    │             └──────────────────────────┘
 └──────────────────────────┘
```

A virtual machine boots a whole operating system with its own kernel. A container shares the host's Linux kernel and is just an isolated process, which is why it starts in milliseconds and uses megabytes rather than gigabytes. The fencing comes from two Linux kernel features:

- **Namespaces** decide what a process can *see*: its own process list, network interfaces, mount points and host name.
- **Control groups (cgroups)** decide how much it can *use*: CPU, memory, number of processes.

On macOS and Windows, Docker Desktop runs a small Linux virtual machine for you, because containers need a Linux kernel (Windows containers are a separate case).

## What happens when you type `docker run nginx`

```text
 you ──► docker (CLI) ──► dockerd (the Docker daemon) ──► containerd ──► runc ──► your container
                               │
                               └─► pulls nginx:latest from Docker Hub if it is not already local
```

1. The `docker` command is only a client. It sends your request to the **Docker daemon**, `dockerd`.
2. The daemon looks for the image locally. If it is missing, it **pulls** it from the registry, layer by layer.
3. It hands the container to **containerd**, which manages its life cycle, and **runc**, which asks the kernel to create the namespaces and cgroups and starts the process.
4. The container runs until its main process exits.

These pieces follow open standards from the [Open Container Initiative](https://opencontainers.org/), which is why an image built with Docker also runs on Kubernetes, Podman or a cloud service.

## Check yourself

<details><summary>1. Is a container a virtual machine?</summary>

No. It is a normal process on the host, isolated by namespaces and limited by cgroups. It shares the host's kernel.
</details>

<details><summary>2. What is the difference between an image and a container?</summary>

An image is the read-only package; a container is a running (or stopped) instance of it. One image can run as many containers.
</details>

<details><summary>3. Which program actually talks to the kernel to create the container?</summary>

`runc`, started by containerd on behalf of the Docker daemon. The `docker` command only sends the request.
</details>

**Next:** [02 · Your first container](../02-first-container/README.md)
