# Lesson 10 · Compose

**Stage:** Running in production · **Topic:** Several containers as one app

## What you will learn

- Describing services, networks and volumes in one file
- Service names as hostnames on the project network
- Variables from the shell and .env, never from git

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
cd docker-compose
export MYSQL_ROOT_PASSWORD=$(openssl rand -hex 12) MYSQL_PASSWORD=$(openssl rand -hex 12)
docker compose up -d
docker compose ps
docker compose down
```

## Reference in this repository

- [`docker-compose`](../../docker-compose)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [composedns](https://sandeepkomal.github.io/Docker/#play/composedns), [composeenv](https://sandeepkomal.github.io/Docker/#play/composeenv).

## Errors you may meet

- [docker-compose: command not found](../errors.md#compose-v1)
- [The variable is not set. Defaulting to a blank string](../errors.md#var-not-set)

---

← [Lesson 09](09-users-and-permissions.md) · [Course home](../README.md) · [Lesson 11](11-healthchecks-and-restarts.md) →
