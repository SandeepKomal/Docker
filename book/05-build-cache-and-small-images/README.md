# 05 · Build cache and small images

> By the end of this chapter your builds take seconds instead of minutes, and your images are megabytes instead of hundreds of megabytes.

## The files in this folder

| File | What it is |
| --- | --- |
| [`main.go`](main.go), [`go.mod`](go.mod) | A web server in Go. |
| [`Dockerfile`](Dockerfile) | A **multi-stage** build: compile in a big image, ship in a tiny one. |
| [`.dockerignore`](.dockerignore) | Files that never go into the build context. |

```bash
cd book/05-build-cache-and-small-images
docker build -t small .
docker images small                      # about 13 MB
docker run --rm -p 8080:8080 small
```

The Go toolchain image is about 300 MB. The image you ship is about **13 MB**, because the second stage contains nothing but the compiled binary.

## How the build cache works

Docker caches each layer. When it rebuilds, it reuses a layer as long as the instruction and its inputs are unchanged, and **rebuilds every layer after the first change**. So order matters:

```dockerfile
# Slow: any change to the code reinstalls every dependency
COPY . .
RUN pip install -r requirements.txt

# Fast: dependencies are reinstalled only when requirements.txt changes
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
```

Rule of thumb: **what changes least goes first.** Base image, system packages, dependencies, then your code.

## `.dockerignore`

`docker build .` sends the whole directory to the builder as the build context. A `.dockerignore` keeps out what the image does not need: `.git`, local virtual environments, `node_modules`, test data, and above all **`.env` files and keys**, which would otherwise end up in an image layer for anyone who pulls it.

## Multi-stage builds

```dockerfile
FROM golang:1.23-alpine AS build     # stage 1: has compilers, thrown away
...
RUN go build -o /server .

FROM gcr.io/distroless/static-debian12:nonroot   # stage 2: what ships
COPY --from=build /server /server
```

Only the last stage becomes the image. `COPY --from=build` takes just the files you choose from an earlier stage. The same pattern works for every language: build a Java JAR with Maven and ship it on a JRE image; build a React app with Node and ship the static files on nginx.

## Choosing a base image

| Base | Size | Use it when |
| --- | --- | --- |
| `debian`, `ubuntu`, `python:3.13` | 100 MB+ | You need many system tools while learning. |
| `python:3.13-slim`, `node:22-slim` | 50–150 MB | A good default for interpreted languages. |
| `alpine` variants | 5–50 MB | Small, but uses musl instead of glibc: some compiled packages behave differently. |
| `distroless` | 2–20 MB | Only your app and its runtime: no shell, no package manager, less to attack. |
| `scratch` | 0 MB | A fully static binary and nothing else. |

## Try this

1. Change the message in `main.go` and rebuild. Watch `go mod download` stay `CACHED`.
2. Build only the first stage: `docker build --target build -t small-build .`, then compare `docker images`.
3. Try `docker run --rm -it small sh`. It fails: distroless has no shell. That is the point.

**Next:** [06 · Data: volumes and bind mounts](../06-data/README.md)
