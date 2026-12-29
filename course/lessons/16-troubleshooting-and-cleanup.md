# Lesson 16 · Troubleshooting and cleanup

**Stage:** Securing · **Topic:** A routine for any incident

## What you will learn

- ps -a, logs, inspect: in that order
- Exit codes, OOMKilled and health in one view
- Pruning what can be rebuilt, never what cannot

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
docker ps -a --format 'table {{.Names}}\t{{.Status}}'
docker inspect <name> --format '{{.State.ExitCode}} {{.State.OOMKilled}}'
docker system df
docker builder prune
```

## Reference in this repository

- [`docs/troubleshooting.md`](../../docs/troubleshooting.md)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [diskfull](https://sandeepkomal.github.io/Docker/#play/diskfull), [conflict](https://sandeepkomal.github.io/Docker/#play/conflict), [exits](https://sandeepkomal.github.io/Docker/#play/exits).

## Errors you may meet

- [Cannot connect to the Docker daemon](../errors.md#daemon-down)
- [unable to delete image (must be forced)](../errors.md#image-in-use)

---

← [Lesson 15](15-container-security.md) · [Course home](../README.md)
