# Lesson 08 · Volumes and bind mounts

**Stage:** Networking and data · **Topic:** Data that outlives a container

## What you will learn

- Named volumes, anonymous volumes and bind mounts
- Why a mount hides what the image had at that path
- What VOLUME in an image does to every container

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
docker volume create app-data
docker run --rm -v app-data:/data alpine:3.20 sh -c 'echo hello > /data/message.txt'
docker run --rm -v app-data:/data alpine:3.20 cat /data/message.txt
docker volume rm app-data
```

## Reference in this repository

- [`docker volumes.md`](../../docker%20volumes.md)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [volmask](https://sandeepkomal.github.io/Docker/#play/volmask), [datalost](https://sandeepkomal.github.io/Docker/#play/datalost).

## Errors you may meet

- [Cannot find module after mounting a folder](../errors.md#module-hidden)
- [Data gone after re-creating a container](../errors.md#data-lost)
- [not a directory: mount a directory onto a file](../errors.md#mount-not-directory)
- [volume is in use](../errors.md#volume-in-use)

---

← [Lesson 07](07-networks-and-dns.md) · [Course home](../README.md) · [Lesson 09](09-users-and-permissions.md) →
