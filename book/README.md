# Docker, from zero to production

A book you read on GitHub, with every example tested. It starts at "what is a container?" and ends with a multi-platform image published from CI, and every chapter has its own working files to build and run.

**How to read it:** in order. Each chapter assumes the ones before it, says at the top what you will be able to do, explains the idea in plain words, gives you commands to type yourself and ends with questions to check you understood. Run everything; reading is not enough.

**What you need:** Docker installed (chapter 2) and a terminal. Nothing else; every example is in this folder.

## Part 1 · Containers

| Chapter | You will be able to |
| --- | --- |
| [01 · What Docker is, and why it exists](01-what-is-docker/README.md) | Explain images, containers, registries and what `docker run` does |
| [02 · Your first container](02-first-container/README.md) | Run, inspect, stop and remove containers; read exit codes |
| [03 · Images, tags and layers](03-images/README.md) | Name images precisely, see their layers, tidy your disk |

## Part 2 · Building images

| Chapter | You will be able to |
| --- | --- |
| [04 · Your first Dockerfile](04-your-first-dockerfile/README.md) | Write a Dockerfile and containerise your own app |
| [05 · Build cache and small images](05-build-cache-and-small-images/README.md) | Build in seconds and ship 13 MB images with multi-stage builds |

## Part 3 · Data, networks and configuration

| Chapter | You will be able to |
| --- | --- |
| [06 · Data: volumes and bind mounts](06-data/README.md) | Keep data safe across container restarts |
| [07 · Networking](07-networking/README.md) | Connect containers by name and publish ports safely |
| [08 · Configuration and secrets](08-configuration-and-secrets/README.md) | Configure one image for every environment, with no secrets inside |

## Part 4 · Compose

| Chapter | You will be able to |
| --- | --- |
| [09 · Docker Compose](09-docker-compose/README.md) | Describe and run several containers with one file |
| [10 · A full app with Compose](10-a-full-app/README.md) | Run a web, API and database app with health checks, a volume and a secret |

## Part 5 · Production

| Chapter | You will be able to |
| --- | --- |
| [11 · Running in production](11-production/README.md) | Set restart policies, resource limits and log rotation |
| [12 · Security](12-security/README.md) | Run without root, scan images and drop privileges |
| [13 · Publishing images](13-publishing/README.md) | Push to a registry with trustworthy tags, for Intel and ARM |
| [14 · Docker in CI](14-ci/README.md) | Build, cache and publish images from GitHub Actions |
| [15 · Troubleshooting](15-troubleshooting/README.md) | Follow a routine that finds the cause of any broken container |
| [16 · The road to Docker Captain](16-docker-captain/README.md) | Turn what you learned into community work Docker recognises |

## Reference

Come back to these while you work: [commands](reference/commands.md) · [Dockerfile instructions](reference/dockerfile.md) · [Compose keys](reference/compose.md) · [glossary](reference/glossary.md) · [every error explained](../course/errors.md)

## Every example is tested

[`tools/test-book-examples.sh`](../tools/test-book-examples.sh) builds and runs the examples of chapters 4, 5, 9, 10 and 12 with real Docker and checks that each one answers, and CI runs it on every change. If an example in this book does not work for you, that is a bug: please [open an issue](https://github.com/SandeepKomal/Docker/issues).
