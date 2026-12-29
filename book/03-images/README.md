# 03 · Images, tags and layers

> By the end of this chapter you can name an image precisely, see what it is made of, and keep your disk tidy.

## The full name of an image

```text
 ghcr.io/sandeepkomal/visits-api:1.4.2
 └──┬──┘ └─────┬─────┘ └───┬────┘ └─┬─┘
 registry   namespace     name      tag
```

- With no registry, Docker means Docker Hub (`docker.io`). With no namespace on Docker Hub, it means `library/`, the official images: `nginx` is `docker.io/library/nginx`.
- With no tag, Docker means `latest`. That is only a name, not "the newest".
- A **tag can move**: whoever owns it can point `1.4` at a new build tomorrow. A **digest** cannot:

```bash
docker pull nginx:1.27-alpine
docker images --digests nginx            # shows sha256:... for the image you have
docker pull nginx@sha256:<digest>        # exactly that build, forever
```

Use tags while you learn and in development. Use digests, or tags you control, when you need a build to be reproducible.

## Layers

An image is a stack of read-only **layers**, one for each instruction in its Dockerfile that changes files. When a container runs, Docker adds one thin **writable layer** on top.

```text
  ┌──────────────────────────┐  writable layer: the container's changes (lost when it is removed)
  ├──────────────────────────┤
  │ COPY app.py .            │  read-only
  │ RUN pip install ...      │  read-only
  │ FROM python:3.13-slim    │  read-only, shared with every image built on it
  └──────────────────────────┘
```

Layers are shared: ten images built on `python:3.13-slim` store its layers once, and pulling only downloads the layers you do not have yet.

```bash
docker image history nginx:1.27-alpine   # the layers, newest first, with their sizes
docker image inspect nginx:1.27-alpine   # everything: command, ports, environment, layers
```

## Keep the disk tidy

```bash
docker images                 # what you have
docker image rm nginx:1.27-alpine
docker image prune            # remove dangling images (untagged leftovers of rebuilds)
docker system prune           # stopped containers, unused networks, dangling images
docker system prune -a        # also every image no container uses (you will pull again)
```

## Check yourself

<details><summary>1. What does <code>docker pull redis</code> pull, exactly?</summary>

`docker.io/library/redis:latest`: the official Redis image on Docker Hub, with whatever the `latest` tag points to today.
</details>

<details><summary>2. Why does pulling a second Python-based image take seconds?</summary>

It shares the base layers already on your machine; only the layers you do not have are downloaded.
</details>

**Next:** [04 · Your first Dockerfile](../04-your-first-dockerfile/README.md)
