# Lesson 14 · Registries and platforms

**Stage:** Running in production · **Topic:** Logins, rate limits, multi-arch

## What you will learn

- Logging in per registry with --password-stdin
- Docker Hub's pull rate limits
- CPU architectures and docker buildx --platform

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
echo "$TOKEN" | docker login ghcr.io -u <user> --password-stdin
docker buildx build --platform linux/amd64,linux/arm64 -t ghcr.io/<user>/demo:1.0 --push .
docker buildx imagetools inspect ghcr.io/<user>/demo:1.0
```

## Reference in this repository

- [`docker-commands.md`](../../docker-commands.md)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [auth](https://sandeepkomal.github.io/Docker/#play/auth), [x509](https://sandeepkomal.github.io/Docker/#play/x509), [ratelimit](https://sandeepkomal.github.io/Docker/#play/ratelimit), [platform](https://sandeepkomal.github.io/Docker/#play/platform).

## Errors you may meet

- [exec format error](../errors.md#exec-format)
- [x509: certificate signed by unknown authority](../errors.md#x509-unknown-ca)
- [unauthorized (private registry)](../errors.md#unauthorized)
- [toomanyrequests: pull rate limit](../errors.md#rate-limit)
- [does not match the detected host platform](../errors.md#platform-mismatch)
- [database files are incompatible with server](../errors.md#pg-incompatible)
- [denied: requested access to the resource is denied (push)](../errors.md#push-denied)
- [Cannot reach the registry (timeout or DNS)](../errors.md#registry-timeout)
- [server gave HTTP response to HTTPS client](../errors.md#insecure-registry)

---

← [Lesson 13](13-logs-and-disk-space.md) · [Course home](../README.md) · [Lesson 15](15-container-security.md) →
