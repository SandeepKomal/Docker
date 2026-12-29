# 09 · Docker Compose

> By the end of this chapter you describe an app of several containers in one file and start it with one command.

## Why Compose

Chapters 2 to 8 used long `docker run` lines with ports, networks, volumes and variables. With two or more containers that gets error-prone. Compose writes the same thing down once, in `compose.yaml`, so it can be reviewed, versioned and run by anyone.

## The files in this folder

| File | What it is |
| --- | --- |
| [`compose.yaml`](compose.yaml) | Two services: the app from chapter 4, and nginx in front of it. |
| [`nginx.conf`](nginx.conf) | Sends every request on to the app service. |

```bash
cd book/09-docker-compose
docker compose up -d --build      # build the app image, create a network, start both
curl http://localhost:8080        # Hello from compose!
docker compose ps
docker compose logs -f app        # follow one service's logs (Ctrl+C to stop following)
docker compose down               # stop and remove the containers and the network
```

## What Compose does for you

- **A network per project.** Every service joins it, and every service is reachable **by its name**: nginx reaches the app at `http://app:8000`.
- **Names.** Containers are named `<project>-<service>-1`; the project name defaults to the folder name.
- **Builds.** `build:` points at a folder with a Dockerfile; `image:` uses a ready-made image.
- **Order.** `depends_on` starts `app` before `proxy`. It does **not** wait until the app is *ready*; chapter 10 adds health checks for that.

## The parts of a service

```yaml
services:
  api:
    build: ./api                  # or: image: ghcr.io/me/api:1.2
    ports: ["8000:8000"]          # host:container
    environment:
      LOG_LEVEL: info
    env_file: [.env]              # many variables from a file
    volumes:
      - data:/var/lib/data        # named volume
      - ./config:/config:ro       # bind mount, read-only
    depends_on: [db]
    restart: unless-stopped
volumes:
  data:
```

## Everyday commands

| Command | What it does |
| --- | --- |
| `docker compose up -d` | Create and start everything, in the background. |
| `docker compose up -d --build` | Rebuild images first. |
| `docker compose ps` / `logs -f <service>` | Status, and logs. |
| `docker compose exec <service> sh` | A shell in a running service. |
| `docker compose run --rm <service> <cmd>` | A one-off container, such as a migration. |
| `docker compose config` | The final file after variables and overrides are applied. Great for debugging. |
| `docker compose down` | Stop and remove containers and the network. `-v` also removes volumes. |

**Next:** [10 · A full app with Compose](../10-a-full-app/README.md)
