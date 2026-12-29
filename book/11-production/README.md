# 11 · Running in production

> By the end of this chapter your containers restart on their own, cannot eat the whole machine, and do not fill the disk with logs.

The settings are in [`../10-a-full-app/compose.prod.yaml`](../10-a-full-app/compose.prod.yaml), an **override file** layered on top of the normal one:

```bash
cd book/10-a-full-app
docker compose -f compose.yaml -f compose.prod.yaml up -d
docker compose -f compose.yaml -f compose.prod.yaml config   # the merged result
```

Keeping production settings in their own file means development stays simple and production differences are explicit and reviewed.

## Restart policies

| Policy | Restarts when |
| --- | --- |
| `no` (default) | Never. |
| `on-failure[:N]` | It exits with a non-zero code, up to N times. |
| `always` | It stops for any reason, including after a reboot, even if you stopped it. |
| `unless-stopped` | Like `always`, except after you stopped it yourself. A good default for servers. |

## Resource limits

```yaml
deploy:
  resources:
    limits: { cpus: "0.50", memory: 256M }
```

Without a memory limit one leaking container can take the whole host down. With one, the kernel kills only that container (exit code 137, `OOMKilled: true` in `docker inspect`). Measure first with `docker stats`, then set the limit with some headroom.

## Logs

Docker keeps what a container prints to stdout and stderr. The default `json-file` driver **never rotates** unless you ask:

```yaml
logging:
  driver: json-file
  options: { max-size: "10m", max-file: "3" }   # at most 30 MB per container
```

Apps in containers should log to stdout, not to files inside the container; ship the logs onwards with a log driver or an agent.

## Health and graceful shutdown

- Give every long-running service a health check, so orchestrators and `depends_on` know when it is ready.
- Handle SIGTERM: finish in-flight requests, then exit. `docker stop` waits 10 seconds (`stop_grace_period` in Compose) before SIGKILL.
- Use exec-form `CMD`/`ENTRYPOINT` so your process is the one that receives the signal.

## When one machine is not enough

Compose runs on one host. To spread containers over many machines, with rolling updates and self-healing, you move to an orchestrator: **Kubernetes** is the industry standard, Docker Swarm is the simpler built-in option. Your images and most of what you learned here carry straight over.

**Next:** [12 · Security](../12-security/README.md)
