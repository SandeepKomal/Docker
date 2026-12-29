# Lesson 05 · Small images

**Stage:** Building images · **Topic:** .dockerignore and multi-stage builds

## What you will learn

- What the build context is and how .dockerignore trims it
- Picking a base: full, slim, alpine or distroless
- Two-stage builds that ship only what runs

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
docker build -f Dockerfile.baseline -t lab:baseline .
docker build -f Dockerfile.multistage -t lab:small .
docker images lab
docker history lab:small
```

## Reference in this repository

- [`docs/image-optimization.md`](../../docs/image-optimization.md)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [bigimage](https://sandeepkomal.github.io/Docker/#play/bigimage).

## Errors you may meet

- [The image is far bigger than the app](../errors.md#image-size)

---

← [Lesson 04](04-layers-and-the-build-cache.md) · [Course home](../README.md) · [Lesson 06](06-ports.md) →
