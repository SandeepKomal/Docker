# Lesson 07 · Networks and DNS

**Stage:** Networking and data · **Topic:** User-defined bridges

## What you will learn

- The default bridge, user-defined bridges, host and none
- Docker's DNS at 127.0.0.11, and why names only work on your own networks
- What localhost means inside a container

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
docker network create app-net
docker run -d --name cache --network app-net redis:7.4
docker run --rm --network app-net alpine:3.20 ping -c 2 cache
docker run --rm alpine:3.20 ping -c 2 cache   # fails on the default bridge
```

## Reference in this repository

- [`Docker Networks`](../../Docker%20Networks)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [dns](https://sandeepkomal.github.io/Docker/#play/dns), [localhost](https://sandeepkomal.github.io/Docker/#play/localhost), [isolated](https://sandeepkomal.github.io/Docker/#play/isolated).

## Errors you may meet

- [getaddrinfo ENOTFOUND / bad address](../errors.md#enotfound)
- [ECONNREFUSED 127.0.0.1](../errors.md#econnrefused-localhost)
- [host.docker.internal not found on Linux](../errors.md#host-internal)
- [network not found](../errors.md#network-not-found)

---

← [Lesson 06](06-ports.md) · [Course home](../README.md) · [Lesson 08](08-volumes-and-bind-mounts.md) →
