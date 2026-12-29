# Lesson 00 · Your first container

**Stage:** Foundations · **Topic:** run, ps, logs, stop, rm

## What you will learn

- What an image and a container are, and how they differ
- Running a container in the background and reading its logs
- Stopping and removing what you started, and why names must be free

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
docker run -d --name hello -p 8080:80 nginx:1.27
docker ps
curl localhost:8080
docker logs hello
docker stop hello && docker rm hello
```

## Reference in this repository

- [`docker-commands.md`](../../docker-commands.md)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [exits](https://sandeepkomal.github.io/Docker/#play/exits), [conflict](https://sandeepkomal.github.io/Docker/#play/conflict).

## Errors you may meet

- [permission denied on /var/run/docker.sock](../errors.md#socket-denied)
- [Conflict. The container name is already in use](../errors.md#name-conflict)
- [No such container](../errors.md#no-such-container)

---

[Course home](../README.md) · [Lesson 01](01-images-and-tags.md) →
