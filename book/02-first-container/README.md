# 02 · Your first container

> By the end of this chapter you can run, inspect, stop and remove containers, and you know why a container stops by itself.

## Install Docker

- **Linux:** install Docker Engine from Docker's own package repository, following the [official guide for your distribution](https://docs.docker.com/engine/install/). Then add yourself to the `docker` group (`sudo usermod -aG docker $USER`, then log out and back in) so you do not need `sudo` for every command.
- **macOS or Windows:** install [Docker Desktop](https://docs.docker.com/desktop/).

> **Never** run `chmod 666 /var/run/docker.sock`. Anyone who can write to that socket controls Docker, and so has root on the machine. Membership of the `docker` group is the same power, so give it only to people you would give `sudo`.

Check that it works:

```bash
docker version          # client and server versions: both must answer
docker run hello-world  # pulls a tiny image and prints a greeting
```

## Run, look, stop, remove

```bash
docker run -d --name web -p 8080:80 nginx:1.27-alpine   # start nginx in the background
docker ps                                                # what is running
curl http://localhost:8080                               # the nginx welcome page
docker logs web                                          # what the container printed
docker exec -it web sh                                   # a shell inside it (type exit to leave)
docker stop web                                          # ask it to stop (SIGTERM, then SIGKILL after 10 s)
docker ps -a                                             # stopped containers are still listed
docker rm web                                            # remove it
```

What the options mean:

| Option | Meaning |
| --- | --- |
| `-d` | Detached: run in the background and give the terminal back. |
| `--name web` | A name to use instead of the random one Docker picks. |
| `-p 8080:80` | Publish a port: traffic to port 8080 on your machine goes to port 80 in the container. The order is always `host:container`. |
| `-it` | Interactive with a terminal, for shells. |
| `--rm` | Remove the container automatically when it stops. Good for one-off commands. |

## Why did it stop?

A container lives exactly as long as its **main process** (PID 1). When that process exits, the container stops, and its exit code tells you why:

```bash
docker run --name once alpine:3.20 echo done   # echo finishes at once, so the container stops
docker ps -a --filter name=once                 # Exited (0): finished normally
docker run --rm alpine:3.20 nosuchcommand       # exit code 127: command not found
docker rm once
```

| Exit code | Usual meaning |
| --- | --- |
| `0` | The process finished normally. Often the command was not a long-running server. |
| `1` | The application failed. Read `docker logs`. |
| `127` | The command does not exist in the image. |
| `137` | Killed with SIGKILL: out of memory, or `docker stop` timed out. |
| `143` | Stopped with SIGTERM and exited cleanly. |

## Clean up

```bash
docker container prune   # remove all stopped containers
docker system df         # how much space images, containers and volumes use
```

## Common mistakes

- **`-p 80:8080` instead of `-p 8080:80`.** The host port comes first.
- **Expecting `docker run ubuntu` to keep running.** Its default command is a shell; with no terminal attached it exits immediately. Run a real server, or `-it` for an interactive shell.
- **Using `latest` everywhere.** `nginx:latest` changes under you. Pin a version, such as `nginx:1.27-alpine`.

## Check yourself

<details><summary>1. You run <code>docker run -d -p 3000:80 nginx</code>. Which URL opens nginx?</summary>

`http://localhost:3000`. Port 3000 on the host goes to port 80 in the container.
</details>

<details><summary>2. A container shows <code>Exited (137)</code>. What are the two usual causes?</summary>

It ran out of memory and the kernel killed it, or it ignored SIGTERM and `docker stop` killed it after the timeout.
</details>

**Next:** [03 · Images, tags and layers](../03-images/README.md)
