# Lesson 12 · Limits and OOM

**Stage:** Running in production · **Topic:** Memory, CPU and PIDs

## What you will learn

- Setting --memory, --cpus and --pids-limit
- Reading exit code 137 and OOMKilled
- Measuring before you size: docker stats

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
docker run -d --name limited --memory 64m --cpus 0.5 nginx:1.27
docker stats --no-stream limited
docker inspect limited --format '{{.HostConfig.Memory}}'
docker rm -f limited
```

## Reference in this repository

- [`docs/container-security-lab`](../../docs/container-security-lab)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [oom](https://sandeepkomal.github.io/Docker/#play/oom), [cpu](https://sandeepkomal.github.io/Docker/#play/cpu), [pids](https://sandeepkomal.github.io/Docker/#play/pids).

## Errors you may meet

- [fork: Resource temporarily unavailable](../errors.md#pids-exhausted)
- [Slow or timing out at a CPU limit](../errors.md#cpu-throttled)
- [Exited (137), OOMKilled true](../errors.md#oom-137)
- [Minimum memory limit allowed is 6MB](../errors.md#min-memory)
- [Memory limit should be smaller than already set memoryswap limit](../errors.md#memoryswap)

---

← [Lesson 11](11-healthchecks-and-restarts.md) · [Course home](../README.md) · [Lesson 13](13-logs-and-disk-space.md) →
