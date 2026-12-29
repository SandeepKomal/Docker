# 08 · Configuration and secrets

> By the end of this chapter one image runs in every environment, configured from outside, and no password is ever baked into it.

## Build once, configure at run time

The same image should go to development, staging and production. What differs between them is configuration, and that comes from outside the image:

```bash
docker run -e LOG_LEVEL=debug -e DB_HOST=db myapp:1.0
docker run --env-file ./staging.env myapp:1.0        # many variables from a file
```

## Where secrets must never go

| Never | Why |
| --- | --- |
| `ENV DB_PASSWORD=...` or `ARG TOKEN=...` in a Dockerfile | It is stored in the image's metadata and history. Anyone who pulls the image can read it with `docker image history` or `docker image inspect`. |
| `COPY .env .` | The file becomes a layer, and deleting it in a later layer does not remove it from the earlier one. |
| A secret committed to Git | It is in the history forever. Rotate it. |

Environment variables are better than baking a secret in, but they are still visible to anyone who can run `docker inspect`, and they leak into crash reports and child processes.

## Secrets as files

Compose (and Swarm and Kubernetes) can mount a secret as a file in memory at `/run/secrets/<name>`. The app reads the file; nothing appears in `docker inspect`:

```yaml
services:
  api:
    environment:
      DB_PASSWORD_FILE: /run/secrets/db_password
    secrets: [db_password]
secrets:
  db_password:
    file: ./db_password.txt      # git-ignored, generated with: openssl rand -hex 16
```

Many official images understand the `_FILE` convention: `POSTGRES_PASSWORD_FILE`, `MYSQL_PASSWORD_FILE`. Chapter 10 uses exactly this.

## Secrets at build time

When the build itself needs a secret, for example a token for a private package registry, pass it as a build secret. It is available to one `RUN` step and never written to a layer:

```dockerfile
RUN --mount=type=secret,id=npm_token \
    NPM_TOKEN="$(cat /run/secrets/npm_token)" npm ci
```

```bash
docker build --secret id=npm_token,src=$HOME/.npm_token .
```

**Next:** [09 · Docker Compose](../09-docker-compose/README.md)
