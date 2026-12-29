# Lesson 06 · Ports

**Stage:** Networking and data · **Topic:** EXPOSE versus -p

## What you will learn

- Containers have their own network namespace
- Publishing host:container ports, and what EXPOSE really does
- Why a server must listen on 0.0.0.0 inside the container

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
docker run -d --name web nginx:1.27
docker port web   # nothing published
docker rm -f web
docker run -d --name web -p 127.0.0.1:8080:80 nginx:1.27
curl localhost:8080
```

## Reference in this repository

- [`docker-commands.md`](../../docker-commands.md)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [port](https://sandeepkomal.github.io/Docker/#play/port), [portinuse](https://sandeepkomal.github.io/Docker/#play/portinuse), [loopback](https://sandeepkomal.github.io/Docker/#play/loopback).

## Errors you may meet

- [port is already allocated](../errors.md#port-allocated)
- [curl: (7) Couldn't connect to server](../errors.md#connect-7)
- [curl: (56) Connection reset by peer](../errors.md#reset-56)

---

← [Lesson 05](05-small-images.md) · [Course home](../README.md) · [Lesson 07](07-networks-and-dns.md) →
