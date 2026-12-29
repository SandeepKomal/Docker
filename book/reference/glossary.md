# Reference · Glossary

| Term | Meaning |
| --- | --- |
| **Build context** | The files sent to the builder by `docker build <path>`; `COPY` can only reach these. |
| **BuildKit / Buildx** | Docker's modern build engine, and the CLI for its extra features (multi-platform, build secrets, caches). |
| **cgroups** | The Linux kernel feature that limits how much CPU, memory and processes a container may use. |
| **Container** | A running, isolated process started from an image, with its own writable layer. |
| **containerd / runc** | The runtime below the Docker daemon that manages containers / the low-level tool that creates them. |
| **Daemon (`dockerd`)** | The background service that builds images and runs containers; the `docker` command talks to it. |
| **Digest** | `sha256:…`, the content hash of an image. Unlike a tag, it never changes. |
| **Distroless** | Base images with only an app's runtime: no shell or package manager. |
| **Docker Compose** | The tool that runs an app of several containers from a `compose.yaml`. |
| **Dockerfile** | The text recipe an image is built from. |
| **Image** | A read-only stack of layers plus settings, from which containers start. |
| **Layer** | One read-only file-system change in an image, shared between images that contain it. |
| **Multi-stage build** | A Dockerfile with several `FROM`s, where only the last stage becomes the image. |
| **Namespace** | The Linux kernel feature that limits what a process can see: processes, network, mounts, host name. |
| **OCI** | The Open Container Initiative, whose standards make images portable between Docker, Podman, Kubernetes and others. |
| **Orchestrator** | A system that runs containers across many machines: Kubernetes, Docker Swarm. |
| **Registry** | A server that stores and serves images: Docker Hub, ghcr.io, ECR. |
| **Tag** | A movable name for an image version, such as `1.27-alpine`. |
| **Volume** | Storage managed by Docker that outlives containers. |
