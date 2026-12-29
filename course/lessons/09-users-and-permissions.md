# Lesson 09 · Users and permissions

**Stage:** Networking and data · **Topic:** UIDs across the container boundary

## What you will learn

- Running as a non-root user
- Why files are owned by numbers, not names
- Fixing a bind mount's owner without chmod 777

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
docker build -f Dockerfile.nonroot -t lab:nonroot .
docker run --rm lab:nonroot id
mkdir data && docker run --rm -v "$PWD/data:/data" lab:nonroot touch /data/x   # EACCES
sudo chown "$(docker run --rm lab:nonroot id -u)" data
```

## Reference in this repository

- [`docs/container-security-lab`](../../docs/container-security-lab)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [perms](https://sandeepkomal.github.io/Docker/#play/perms).

## Errors you may meet

- [unable to find user](../errors.md#no-user)
- [EACCES: permission denied on a mount](../errors.md#eacces-mount)

---

← [Lesson 08](08-volumes-and-bind-mounts.md) · [Course home](../README.md) · [Lesson 10](10-compose.md) →
