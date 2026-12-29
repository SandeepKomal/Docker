# Lesson 01 · Images and tags

**Stage:** Foundations · **Topic:** pull, tag, digest, rmi

## What you will learn

- Where images come from: registries, repositories and tags
- Why :latest is a moving target and a digest is not
- Listing, tagging, pulling and removing images

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
docker pull alpine:3.20
docker images
docker image inspect alpine:3.20 --format '{{.RepoDigests}}'
docker tag alpine:3.20 my-alpine:test
docker rmi my-alpine:test
```

## Reference in this repository

- [`docker-commands.md`](../../docker-commands.md)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [typo](https://sandeepkomal.github.io/Docker/#play/typo), [stale](https://sandeepkomal.github.io/Docker/#play/stale).

## Errors you may meet

- [pull access denied, repository does not exist](../errors.md#pull-denied)
- [manifest unknown](../errors.md#manifest-unknown)
- [Running an old version of :latest](../errors.md#stale-tag)
- [invalid reference format](../errors.md#invalid-reference)

---

← [Lesson 00](00-your-first-container.md) · [Course home](../README.md) · [Lesson 02](02-why-did-it-exit.md) →
