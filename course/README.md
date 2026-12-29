# Docker: the course

Welcome. This folder is the Docker course written out so you can follow it right here on GitHub: 17 lessons from the first step to production, 66 real error messages explained, and a cheat sheet. The same lessons are on [the learning site](https://sandeepkomal.github.io/Docker/), with a playground to practise in.

## How to study

1. **Read the lesson.** Each one says what you will learn and points to the reference files in this repository.
2. **Do the lab** on a practice machine or a throwaway account. Type every command yourself; reading is not enough.
3. **Practise the incidents** in the [Docker playground](https://sandeepkomal.github.io/Docker/): real problems, real error messages, nothing to install.
4. **When something breaks**, find your error in [errors.md](errors.md): what it means, how to confirm it and how to fix it.
5. **Keep [the cheat sheet](cheat-sheet.md) open** while you work, until you no longer need it.

Go in order: each lesson assumes the ones before it.

## Foundations

| Lesson | Topic |
| --- | --- |
| [00 · Your first container](lessons/00-your-first-container.md) | run, ps, logs, stop, rm |
| [01 · Images and tags](lessons/01-images-and-tags.md) | pull, tag, digest, rmi |
| [02 · Why did it exit?](lessons/02-why-did-it-exit.md) | PID 1 and exit codes |

## Building images

| Lesson | Topic |
| --- | --- |
| [03 · Your first Dockerfile](lessons/03-your-first-dockerfile.md) | FROM, WORKDIR, COPY, RUN, CMD |
| [04 · Layers and the build cache](lessons/04-layers-and-the-build-cache.md) | Instruction order |
| [05 · Small images](lessons/05-small-images.md) | .dockerignore and multi-stage builds |

## Networking and data

| Lesson | Topic |
| --- | --- |
| [06 · Ports](lessons/06-ports.md) | EXPOSE versus -p |
| [07 · Networks and DNS](lessons/07-networks-and-dns.md) | User-defined bridges |
| [08 · Volumes and bind mounts](lessons/08-volumes-and-bind-mounts.md) | Data that outlives a container |
| [09 · Users and permissions](lessons/09-users-and-permissions.md) | UIDs across the container boundary |

## Running in production

| Lesson | Topic |
| --- | --- |
| [10 · Compose](lessons/10-compose.md) | Several containers as one app |
| [11 · Healthchecks and restarts](lessons/11-healthchecks-and-restarts.md) | Staying up, and starting in order |
| [12 · Limits and OOM](lessons/12-limits-and-oom.md) | Memory, CPU and PIDs |
| [13 · Logs and disk space](lessons/13-logs-and-disk-space.md) | Logging drivers, rotation, pruning |
| [14 · Registries and platforms](lessons/14-registries-and-platforms.md) | Logins, rate limits, multi-arch |

## Securing

| Lesson | Topic |
| --- | --- |
| [15 · Container security](lessons/15-container-security.md) | Least privilege at build and run time |
| [16 · Troubleshooting and cleanup](lessons/16-troubleshooting-and-cleanup.md) | A routine for any incident |

## Also in this folder

- [library.md](library.md): every file in this repository and what it is (72)
- [errors.md](errors.md): every error explained (66)
- [cheat-sheet.md](cheat-sheet.md): 89 commands

_These pages are generated from the site's data (`site/data.js`) by `tools/build-course.js`, so the course and the site always agree._
