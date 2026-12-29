# 06 · Data: volumes and bind mounts

> By the end of this chapter your data survives `docker rm`, and you know which kind of storage to use when.

## The container's own files are temporary

Everything a container writes goes into its writable layer, and that layer is deleted with the container:

```bash
docker run --name note alpine:3.20 sh -c 'echo hello > /data.txt'
docker rm note            # /data.txt is gone for good
```

For anything you want to keep, mount storage from outside the container.

## Three kinds of mount

| Kind | Syntax | Lives in | Use it for |
| --- | --- | --- | --- |
| **Volume** | `-v pgdata:/var/lib/postgresql/data` | Docker's own area, managed by Docker | Databases and any data the app owns. The default choice. |
| **Bind mount** | `-v "$PWD/site":/usr/share/nginx/html:ro` | A folder you choose on the host | Source code while developing; config files. |
| **tmpfs** | `--tmpfs /tmp` | Memory only | Scratch files and secrets that must never touch disk. |

## Volumes

```bash
docker volume create pgdata
docker run -d --name db -e POSTGRES_PASSWORD=practice-only \
  -v pgdata:/var/lib/postgresql/data postgres:17-alpine
docker rm -f db                     # the container is gone...
docker run -d --name db -e POSTGRES_PASSWORD=practice-only \
  -v pgdata:/var/lib/postgresql/data postgres:17-alpine   # ...the data is still there
docker volume ls
docker volume inspect pgdata        # where it lives on the host
docker rm -f db && docker volume rm pgdata
```

## Bind mounts

```bash
mkdir -p site && echo '<h1>Mounted</h1>' > site/index.html
docker run -d --name web -p 8080:80 -v "$PWD/site":/usr/share/nginx/html:ro nginx:1.27-alpine
echo '<h1>Changed without a rebuild</h1>' > site/index.html   # reload the page
docker rm -f web
```

`:ro` makes the mount read-only inside the container. Use it whenever the container only needs to read.

## Common mistakes

- **A bind mount hides the image's files.** Mounting an empty host folder over `/app` makes `/app` look empty inside the container.
- **Permission denied on a bind mount.** The container's user ID does not own the host folder. Match the UID, or use a volume.
- **`docker compose down -v` deletes your database.** `-v` removes the named volumes too. Leave it off unless you mean it.

## Back up a volume

```bash
docker run --rm -v pgdata:/data -v "$PWD":/backup alpine:3.20 \
  tar czf /backup/pgdata.tgz -C /data .
```

**Next:** [07 · Networking](../07-networking/README.md)
