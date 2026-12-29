# 15 · Troubleshooting

> By the end of this chapter you have a routine for any broken container, and you know where to look up a specific error.

## The routine

Work from the outside in, and change one thing at a time.

1. **Is it running?** `docker ps -a`. Note the status and the exit code (chapter 2 has the table).
2. **What did it say?** `docker logs <name>` (add `--tail 50` or `-f`). Most answers are here.
3. **What was it given?** `docker inspect <name>`: the command, environment, mounts, ports, network, health and `OOMKilled`.
4. **Look inside.** `docker exec -it <name> sh`. Is the file where the app expects it? Can it reach the database (`wget -qO- http://db:5432` or `nc -zv db 5432`)?
5. **Start it by hand.** `docker run --rm -it --entrypoint sh <image>`, then run the app's command yourself and watch it fail.
6. **Rebuild without the cache** if the image might be stale: `docker build --no-cache .`

## Quick answers

| You see | Look first at |
| --- | --- |
| Exits at once with `0` | The command is not a long-running server, or it daemonises itself into the background. |
| `exec format error` | An image built for another CPU (ARM vs Intel). Build for the right `--platform` (chapter 13). |
| `port is already allocated` | Another container or program has the host port: `docker ps`, `ss -ltnp`. |
| The app is up but the browser cannot reach it | It listens on `127.0.0.1` inside the container, or the `-p` mapping is the wrong way round. |
| `Could not resolve host: db` | The containers are not on the same user-defined network (chapter 7). |
| `no space left on device` | `docker system df`, then `docker system prune`. |
| `permission denied` on a mount | The container's user does not own the host files (chapter 6). |

## Every error, explained

[`course/errors.md`](../../course/errors.md) in this repository explains each common Docker error message: what it means, the commands that confirm the cause, and the fix. Search it for the words in your error.

**Next:** [16 · The road to Docker Captain](../16-docker-captain/README.md)
