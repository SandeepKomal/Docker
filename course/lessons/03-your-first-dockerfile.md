# Lesson 03 · Your first Dockerfile

**Stage:** Building images · **Topic:** FROM, WORKDIR, COPY, RUN, CMD

## What you will learn

- The instructions every Dockerfile uses
- The build context and .dockerignore
- Exec form versus shell form for CMD and ENTRYPOINT

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
cd docs/container-security-lab
docker build -f Dockerfile.baseline -t lab:baseline .
docker run --rm -p 3000:3000 lab:baseline
curl localhost:3000
```

## Reference in this repository

- [`Dockerfile's`](../../Dockerfile's)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [exit127](https://sandeepkomal.github.io/Docker/#play/exit127), [copymissing](https://sandeepkomal.github.io/Docker/#play/copymissing).

## Errors you may meet

- [exec: permission denied (entrypoint script)](../errors.md#permission-126)
- [COPY failed: not found](../errors.md#copy-not-found)
- [dockerfile parse error: unknown instruction](../errors.md#unknown-instruction)
- [did not complete successfully: exit code](../errors.md#run-failed)
- [exec ...: no such file or directory (entrypoint)](../errors.md#exec-no-such-file)
- [failed to read dockerfile: no such file](../errors.md#no-dockerfile)

---

← [Lesson 02](02-why-did-it-exit.md) · [Course home](../README.md) · [Lesson 04](04-layers-and-the-build-cache.md) →
