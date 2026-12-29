# Lesson 13 · Logs and disk space

**Stage:** Running in production · **Topic:** Logging drivers, rotation, pruning

## What you will learn

- Logging drivers: json-file, local, none and the rest
- Rotating logs with max-size and max-file
- Where disk space goes, and what is safe to prune

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
docker run -d --name chatty --log-opt max-size=1m --log-opt max-file=2 alpine:3.20 sh -c 'while true; do date; done'
docker inspect chatty --format '{{json .HostConfig.LogConfig}}'
docker system df
docker rm -f chatty
```

## Reference in this repository

- [`docker cleanup commands`](../../docker%20cleanup%20commands)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [logs](https://sandeepkomal.github.io/Docker/#play/logs), [nologs](https://sandeepkomal.github.io/Docker/#play/nologs), [diskfull](https://sandeepkomal.github.io/Docker/#play/diskfull).

## Errors you may meet

- [configured logging driver does not support reading](../errors.md#logs-unreadable)
- [no space left on device](../errors.md#no-space)
- [Container logs filling the disk](../errors.md#logs-disk)

---

← [Lesson 12](12-limits-and-oom.md) · [Course home](../README.md) · [Lesson 14](14-registries-and-platforms.md) →
