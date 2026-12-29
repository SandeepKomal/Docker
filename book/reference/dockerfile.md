# Reference · Dockerfile instructions

| Instruction | Example | What it does |
| --- | --- | --- |
| `FROM` | `FROM python:3.13-slim AS build` | The base image; `AS` names a stage for multi-stage builds. |
| `WORKDIR` | `WORKDIR /app` | Sets (and creates) the working directory. Prefer it to `RUN cd`. |
| `COPY` | `COPY --chown=10001:10001 src/ ./src/` | Copies files from the build context, or with `--from=<stage>` from another stage. |
| `ADD` | `ADD https://… /tmp/file` | Like `COPY`, but also fetches URLs and unpacks local archives. Use `COPY` unless you need that. |
| `RUN` | `RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*` | Runs a command at build time; the result is a layer. Combine related steps and clean up in the same `RUN`. |
| `RUN --mount` | `RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.txt` | A cache or secret available to one step only, never stored in a layer. |
| `ENV` | `ENV PYTHONUNBUFFERED=1` | An environment variable for the build and the container. Not for secrets. |
| `ARG` | `ARG VERSION=dev` | A build-time variable (`--build-arg VERSION=1.2`). Not for secrets either. |
| `EXPOSE` | `EXPOSE 8000` | Documents the port. Publishing is `-p`. |
| `USER` | `USER 10001:10001` | The user for later instructions and for the container. |
| `CMD` | `CMD ["python", "app.py"]` | The default command at start, replaced by arguments to `docker run`. |
| `ENTRYPOINT` | `ENTRYPOINT ["/server"]` | The fixed executable; `CMD` becomes its default arguments. |
| `HEALTHCHECK` | `HEALTHCHECK --interval=10s CMD ["curl", "-f", "http://localhost/health"]` | How Docker tests that the container works. |
| `LABEL` | `LABEL org.opencontainers.image.source="https://github.com/me/app"` | Metadata; the OCI labels are understood by registries. |
| `STOPSIGNAL` | `STOPSIGNAL SIGQUIT` | The signal `docker stop` sends, if your app expects another. |
| `SHELL` | `SHELL ["/bin/bash", "-o", "pipefail", "-c"]` | The shell used by shell-form `RUN`. |

## Habits of a good Dockerfile

- Pin the base image tag, and rebuild often to pick up security fixes.
- Order instructions from least to most frequently changed (chapter [05](../05-build-cache-and-small-images/README.md)).
- Use a `.dockerignore`.
- Use multi-stage builds to keep compilers out of the final image.
- Run as a non-root `USER` (chapter [12](../12-security/README.md)).
- Use exec form (`["…"]`) for `CMD` and `ENTRYPOINT`.
- One process per container; let Compose or an orchestrator run the others.
