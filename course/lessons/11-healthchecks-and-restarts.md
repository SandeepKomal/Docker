# Lesson 11 · Healthchecks and restarts

**Stage:** Running in production · **Topic:** Staying up, and starting in order

## What you will learn

- HEALTHCHECK and what (healthy) means
- Restart policies, and what they cannot fix
- depends_on with condition: service_healthy

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
docker run -d --name hc --health-cmd 'wget -qO- localhost || exit 1' --health-interval 5s nginx:1.27-alpine
docker ps   # watch (health: starting) become (healthy)
docker inspect hc --format '{{json .State.Health}}'
docker rm -f hc
```

## Reference in this repository

- [`docker-compose`](../../docker-compose)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [healthcheck](https://sandeepkomal.github.io/Docker/#play/healthcheck), [composeorder](https://sandeepkomal.github.io/Docker/#play/composeorder), [restartloop](https://sandeepkomal.github.io/Docker/#play/restartloop).

## Errors you may meet

- [docker stop takes 10 seconds, then Exited (137)](../errors.md#stop-slow)
- [Restarting (1) over and over](../errors.md#restarting)
- [dependency failed to start](../errors.md#dependency-failed)
- [(unhealthy) in docker ps](../errors.md#unhealthy)

---

← [Lesson 10](10-compose.md) · [Course home](../README.md) · [Lesson 12](12-limits-and-oom.md) →
