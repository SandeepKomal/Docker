# 12 · Security

> By the end of this chapter your images contain only what they need, run without root, and are scanned before they ship.

## The files in this folder

| File | What it is |
| --- | --- |
| [`Dockerfile`](Dockerfile) | The chapter 4 app, running as an unprivileged user. |
| [`compose.yaml`](compose.yaml) | Runs it with a read-only file system, no Linux capabilities and resource limits. |
| [`app.py`](app.py) | The same app as chapter 4. |

```bash
cd book/12-security
docker compose up -d --build
docker compose exec app id        # uid=10001: not root
curl http://localhost:8000
docker compose down
```

## A checklist, in order of value

1. **Do not run as root.** Add a user and `USER` it. If an attacker breaks out of your app, they are an unprivileged user, not root.
2. **Ship less.** Multi-stage builds and slim or distroless bases (chapter 5): no compilers, shells or package managers for an attacker to use.
3. **Pin and update the base.** `python:3.13-slim`, not `python`, and rebuild regularly to pick up security fixes.
4. **Scan images.** Find known vulnerabilities in the packages inside:
   ```bash
   docker scout cves first-image          # ships with Docker Desktop; a CLI plugin elsewhere
   trivy image first-image                # open-source alternative, also used in CI
   ```
5. **Drop privileges at run time.** As in `compose.yaml`: `read_only: true`, `cap_drop: [ALL]`, `security_opt: ["no-new-privileges:true"]`, resource and process limits.
6. **Keep secrets out of images** (chapter 8).
7. **Publish only what must be public**, and bind the rest to `127.0.0.1` (chapter 7).

## Things never to do

- **`--privileged`.** It gives the container almost every power of the host.
- **Mounting `/var/run/docker.sock` into a container.** Whoever controls that socket controls Docker, and so the host.
- **`curl ... | sh` in a Dockerfile** from a source you have not pinned and checked.

## Further reading

- The [Docker security documentation](https://docs.docker.com/engine/security/).
- The [CIS Docker Benchmark](https://www.cisecurity.org/benchmark/docker), a detailed hardening checklist.
- This repository's own [container security lab](../../docs/container-security-lab/README.md).

**Next:** [13 · Publishing images](../13-publishing/README.md)
