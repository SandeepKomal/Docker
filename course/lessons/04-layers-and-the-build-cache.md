# Lesson 04 · Layers and the build cache

**Stage:** Building images · **Topic:** Instruction order

## What you will learn

- Each instruction makes a layer, reused until something it depends on changes
- Why dependency files go before the source
- Reading CACHED in the build output

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
docker build -t lab:cache .
echo '// change' >> app.js
docker build -t lab:cache .   # which steps say CACHED?
docker history lab:cache
```

## Reference in this repository

- [`docs/image-optimization.md`](../../docs/image-optimization.md)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [cache](https://sandeepkomal.github.io/Docker/#play/cache), [cicache](https://sandeepkomal.github.io/Docker/#play/cicache).

## Errors you may meet

- [Every build reinstalls dependencies](../errors.md#cache-miss)
- [Cache export is not supported for the docker driver](../errors.md#ci-cache)

---

← [Lesson 03](03-your-first-dockerfile.md) · [Course home](../README.md) · [Lesson 05](05-small-images.md) →
