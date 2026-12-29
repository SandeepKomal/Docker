# Lesson 15 · Container security

**Stage:** Securing · **Topic:** Least privilege at build and run time

## What you will learn

- Non-root users, read-only root file systems and dropped capabilities
- Keeping secrets out of layers with BuildKit secret mounts
- Scanning images in CI

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
cd docs/container-security-lab
docker build -f Dockerfile.multistage -t lab:hardened .
docker run --rm --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges:true -p 3000:3000 lab:hardened
```

## Reference in this repository

- [`docs/security.md`](../../docs/security.md)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [readonly](https://sandeepkomal.github.io/Docker/#play/readonly), [capdrop](https://sandeepkomal.github.io/Docker/#play/capdrop), [secretlayer](https://sandeepkomal.github.io/Docker/#play/secretlayer), [cves](https://sandeepkomal.github.io/Docker/#play/cves), [dockersock](https://sandeepkomal.github.io/Docker/#play/dockersock).

## Errors you may meet

- [A published port is open despite ufw](../errors.md#exposed-port)
- [Read-only file system](../errors.md#read-only)
- [Operation not permitted (capabilities)](../errors.md#not-permitted)
- [A secret found in an image](../errors.md#secret-in-image)
- [Image scan finds critical or high vulnerabilities](../errors.md#scan-gate)
- [docker.sock mounted into a container](../errors.md#docker-sock-mounted)

---

← [Lesson 14](14-registries-and-platforms.md) · [Course home](../README.md) · [Lesson 16](16-troubleshooting-and-cleanup.md) →
