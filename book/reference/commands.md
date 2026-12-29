# Reference · Docker commands

The commands you will use most, grouped by task. Every one is explained in the chapter shown.

## Containers

| Command | What it does | Chapter |
| --- | --- | --- |
| `docker run -d --name web -p 8080:80 nginx:1.27-alpine` | Start a container in the background with a name and a published port | [02](../02-first-container/README.md) |
| `docker run --rm -it alpine:3.20 sh` | A throwaway interactive shell | [02](../02-first-container/README.md) |
| `docker ps` / `docker ps -a` | Running containers / all containers | [02](../02-first-container/README.md) |
| `docker logs -f --tail 50 web` | Follow the last 50 lines of output | [02](../02-first-container/README.md) |
| `docker exec -it web sh` | A shell in a running container | [02](../02-first-container/README.md) |
| `docker stop web` / `docker start web` / `docker restart web` | Stop, start, restart | [02](../02-first-container/README.md) |
| `docker rm -f web` | Remove, stopping it first if needed | [02](../02-first-container/README.md) |
| `docker inspect web` | Every setting, in JSON | [15](../15-troubleshooting/README.md) |
| `docker stats` | Live CPU and memory per container | [11](../11-production/README.md) |
| `docker cp web:/etc/nginx/nginx.conf .` | Copy a file out of (or into) a container | |

## Images

| Command | What it does | Chapter |
| --- | --- | --- |
| `docker build -t myapp:1.0 .` | Build from the Dockerfile in this folder | [04](../04-your-first-dockerfile/README.md) |
| `docker build --target build -t myapp:build .` | Build only up to one stage | [05](../05-build-cache-and-small-images/README.md) |
| `docker build --no-cache .` | Ignore the cache | [15](../15-troubleshooting/README.md) |
| `docker images` / `docker image history myapp:1.0` | List images / show an image's layers | [03](../03-images/README.md) |
| `docker pull nginx:1.27-alpine` / `docker push ghcr.io/me/myapp:1.0` | Download / upload | [13](../13-publishing/README.md) |
| `docker tag myapp:1.0 ghcr.io/me/myapp:1.0` | Give an image another name | [13](../13-publishing/README.md) |
| `docker buildx build --platform linux/amd64,linux/arm64 -t … --push .` | One image for Intel and ARM | [13](../13-publishing/README.md) |
| `docker scout cves myapp:1.0` | Known vulnerabilities in an image | [12](../12-security/README.md) |

## Volumes and networks

| Command | What it does | Chapter |
| --- | --- | --- |
| `docker volume create data` / `ls` / `inspect` / `rm` | Manage named volumes | [06](../06-data/README.md) |
| `docker run -v data:/var/lib/data …` | Mount a named volume | [06](../06-data/README.md) |
| `docker run -v "$PWD":/app:ro …` | Bind-mount a host folder, read-only | [06](../06-data/README.md) |
| `docker network create shop` / `ls` / `inspect` | Manage networks | [07](../07-networking/README.md) |
| `docker run --network shop …` | Join a network: reachable by name | [07](../07-networking/README.md) |

## Compose

| Command | What it does | Chapter |
| --- | --- | --- |
| `docker compose up -d --build` | Build and start everything | [09](../09-docker-compose/README.md) |
| `docker compose ps` / `logs -f api` | Status / follow one service | [09](../09-docker-compose/README.md) |
| `docker compose exec api sh` | A shell in a service | [09](../09-docker-compose/README.md) |
| `docker compose -f compose.yaml -f compose.prod.yaml up -d` | Layer an override file | [11](../11-production/README.md) |
| `docker compose config` | Show the final merged file | [09](../09-docker-compose/README.md) |
| `docker compose down` / `down -v` | Remove containers and network / and volumes | [09](../09-docker-compose/README.md) |

## Housekeeping

| Command | What it does |
| --- | --- |
| `docker system df` | Space used by images, containers, volumes and cache |
| `docker container prune` | Remove stopped containers |
| `docker image prune` / `prune -a` | Remove dangling images / all unused images |
| `docker builder prune` | Remove build cache |
| `docker system prune` | All of the above except volumes and in-use images |
