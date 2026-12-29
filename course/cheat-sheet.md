# Docker cheat sheet

The commands you will use most, grouped by task.

## Containers

| Command | What it does |
| --- | --- |
| `docker run -d --name web2 -p 8081:80 nginx:1.27` | Run in the background, publishing host 8081 to container 80 |
| `docker run --rm alpine:3.20 echo hello` | Run a one-off command and remove the container afterwards |
| `docker run -d --name worker2 --restart unless-stopped -e QUEUE_URL=redis://cache:6379 nimbus/worker:1.0` | Set an environment variable and a restart policy |
| `docker ps -a` | Every container, including the ones that exited |
| `docker ps --filter status=exited` | Only the containers that stopped |
| `docker ps -a --format 'table {{.Names}}\t{{.Status}}'` | Just names and status |
| `docker logs --tail 50 <name>` | The last lines a container printed |
| `docker logs -f <name>` | Follow the logs as they are written |
| `docker inspect <name> --format '{{.State.Status}} {{.State.ExitCode}}'` | State and exit code in one line |
| `docker inspect <name> --format '{{.Config.Cmd}}'` | The command the container ran |
| `docker start <name>` | Start a stopped container with its original settings |
| `docker stop <name>` | Stop gracefully: SIGTERM, then SIGKILL after 10 seconds |
| `docker run -d --init --name shop2 -p 3001:3000 nimbus/shop:1.0` | Run with a tiny init as PID 1, which forwards signals |
| `docker kill -s TERM shop` | Send one signal to the main process |
| `docker rm -f <name>` | Remove a container, stopping it first |
| `docker rename <name> old-<name>` | Rename a container, freeing its name |
| `docker exec cache env` | Run one command inside a running container |
| `docker exec -it <name> sh` | Open a shell inside a running container |
| `docker cp <name>:/app/app.log .` | Copy a file out of a container |
| `docker stats --no-stream` | Memory and CPU of running containers, once |
| `docker update --memory 512m --memory-swap 512m <name>` | Change a container's memory limit |
| `docker update --cpus 1 pricing` | Change a container's CPU limit, live |
| `docker exec pricing cat /sys/fs/cgroup/cpu.stat` | Is it being throttled? Read nr_throttled |
| `docker run -d --name resizer2 --pids-limit 200 nimbus/resizer:1.0` | Cap the processes a container may start |
| `docker update --pids-limit 200 resizer` | Change the cap on a running container |
| `docker inspect <name> --format '{{.State.OOMKilled}}'` | Was it killed for using too much memory? |
| `docker inspect <name> --format '{{json .State.Health}}'` | The healthcheck's status and its last output |
| `docker run -d -p 3001:3000 --health-cmd 'wget -qO- http://localhost:3000/ \|\| exit 1' nimbus/shop:1.0` | Add or replace a healthcheck at run time |

## Images and builds

| Command | What it does |
| --- | --- |
| `docker images` | Local images with their sizes |
| `docker pull node:22-alpine` | Download an image |
| `docker history <image>` | Each layer with the instruction that made it and its size |
| `docker history --no-trunc <image>` | The same, without shortening the instructions |
| `docker image inspect <image> --format '{{.Config.User}}'` | The user an image runs as |
| `docker image inspect <image> --format '{{.Architecture}}'` | The CPU architecture an image was built for |
| `docker run --rm --entrypoint id <image>` | Which UID and GID the image's user has |
| `docker build -t <tag> .` | Build an image from the Dockerfile in this folder |
| `docker build --no-cache -t <tag> .` | Build without the cache |
| `docker build --platform linux/amd64 -t <tag> .` | Build for another CPU architecture |
| `docker build --secret id=npmrc,src=.npmrc -t <tag> .` | Pass a secret to RUN --mount=type=secret without storing it |
| `docker tag nimbus/shop:1.0 nimbus/shop:stable` | Give an image another name |
| `docker rmi <image>` | Remove an image |
| `docker buildx create --name ci --driver docker-container --use` | A builder that can export its cache |
| `docker buildx ls` | Builders, their drivers and which one is in use |
| `docker buildx create --name ci2 --use && docker buildx build --cache-from type=registry,ref=ghcr.io/kitchen/shop:buildcache --cache-to type=registry,ref=ghcr.io/kitchen/shop:buildcache,mode=max -t nimbus/shop:ci .` | Keep the build cache in the registry between CI runs |
| `docker buildx build --platform linux/amd64,linux/arm64 -t <tag> --push .` | Build for two CPU architectures and push |

## Registries

| Command | What it does |
| --- | --- |
| `docker run -d --pull always -p 3001:3000 kitchen/shop:latest` | Pull before running, so a moved tag is picked up |
| `echo $GHCR_TOKEN \| docker login ghcr.io -u kitchen-ci --password-stdin` | Log in to a registry without the token in your history |
| `docker logout ghcr.io` | Forget a registry's credentials |
| `sudo mkdir -p /etc/docker/certs.d/registry.kitchen.internal && sudo cp kitchen-ca.crt /etc/docker/certs.d/registry.kitchen.internal/ca.crt` | Trust a private CA for one registry |
| `docker push <image>` | Upload an image to a registry |

## Networks

| Command | What it does |
| --- | --- |
| `docker network ls` | Networks on this host |
| `docker network inspect bridge` | Subnet and containers of the default bridge |
| `docker network create app-net && docker network connect app-net cache` | Create a user-defined network and attach a container |
| `docker network disconnect bridge cache` | Take a container off a network |
| `docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' cache` | A container's IP addresses |
| `docker exec cache nslookup api` | Ask Docker's DNS from inside a container |
| `docker port <name>` | Which host ports a container publishes |

## Storage

| Command | What it does |
| --- | --- |
| `docker volume ls` | Volumes on this host |
| `docker volume create app-data` | Create a named volume |
| `docker run -d --name cache2 -v redis-data:/data redis:7.4` | Keep a service's data in a named volume |
| `docker inspect <name> --format '{{json .Mounts}}'` | What is mounted where |
| `docker run -d -p 3001:3000 -v $(pwd):/app -v /app/node_modules nimbus/shop:1.0` | Mount your code, keep the image's node_modules |
| `ls -ln /srv` | Owners as numbers, the way containers see them |
| `sudo chown -R 10001:10001 /srv/uploads` | Give a folder to the container's UID |

## Security

| Command | What it does |
| --- | --- |
| `docker run -d --read-only --tmpfs /var/cache/nginx --tmpfs /var/run -p 8081:80 nginx:1.27` | A read-only root with writable scratch space |
| `docker run -d --cap-drop ALL --cap-add CHOWN --cap-add SETUID --cap-add SETGID -p 8081:80 nginx:1.27` | Drop every capability, add back only what is needed |
| `docker inspect <name> --format '{{.HostConfig.CapDrop}} {{.HostConfig.CapAdd}}'` | Which capabilities a container has given up |
| `docker scout cves <image>` | List known vulnerabilities in an image (simulated findings in the playground) |
| `docker scout cves --exit-code --only-severity critical,high <image>` | A CI gate: fail on critical or high findings |
| `docker scout quickview <image>` | How many findings come from the base image |
| `docker inspect dashboard --format '{{json .Mounts}}'` | Spot a mounted Docker socket |
| `docker run -d --name socket-proxy2 -e CONTAINERS=1 -v /var/run/docker.sock:/var/run/docker.sock nimbus/socket-proxy:1.0` | A read-only gatekeeper in front of the Docker socket |

## Logs and disk

| Command | What it does |
| --- | --- |
| `docker run -d --log-opt max-size=10m --log-opt max-file=3 -p 8081:8080 nimbus/chatty:1.0` | Rotate a container's json-file logs |
| `docker inspect <name> --format '{{.LogPath}}'` | Where a container's log file is |
| `df -h` | How full the disk is |
| `docker system df` | Disk used by images, containers, volumes and build cache |
| `docker container prune -f` | Remove every stopped container |
| `docker image prune -f` | Remove dangling images |
| `docker builder prune -f` | Remove the build cache |
| `docker volume prune -f` | Remove unused anonymous volumes |

## Compose

| Command | What it does |
| --- | --- |
| `docker compose up -d` | Create and start every service in compose.yaml |
| `docker compose ps -a` | The project's containers, stopped ones too |
| `docker compose logs api` | One service's logs |
| `docker compose config` | The file with every variable filled in |
| `docker compose exec db pg_isready` | Run a command in a service's container |
| `docker compose restart api` | Restart a service (without applying changes to the file) |
| `docker compose down` | Stop and remove the services and their network |
| `docker compose down -v` | The same, and delete the project's volumes |
| `docker compose watch` | Rebuild or sync services as files change |
