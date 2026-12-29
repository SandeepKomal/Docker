# 04 · Your first Dockerfile

> By the end of this chapter you can write a Dockerfile, build an image from it and run your own app in a container.

## The files in this folder

| File | What it is |
| --- | --- |
| [`app.py`](app.py) | A small web server using only Python's standard library. |
| [`Dockerfile`](Dockerfile) | The recipe for the image, with a comment on every line. |

## Build it and run it

```bash
cd book/04-your-first-dockerfile
docker build -t first-image .          # "." is the build context: the files Docker may copy
docker run --rm -p 8000:8000 first-image
curl http://localhost:8000             # Hello from my first image!
docker run --rm -p 8000:8000 -e APP_NAME=Docker first-image   # override the default
```

## The instructions, one by one

| Instruction | What it does | In our file |
| --- | --- | --- |
| `FROM` | The base image to start from. Always first. | `python:3.13-slim` |
| `WORKDIR` | The directory later instructions, and the container, run in. Created if missing. | `/app` |
| `COPY` | Copy files from the build context into the image. | `app.py` |
| `RUN` | Run a command **while building**; its result becomes a layer. | (chapter 5) |
| `ENV` | An environment variable, available at build time and run time. | `APP_NAME` |
| `EXPOSE` | Documents which port the app listens on. It does **not** publish it; `-p` does. | `8000` |
| `CMD` | The default command **when the container starts**. | `python app.py` |
| `ENTRYPOINT` | A fixed command; `CMD` then supplies its default arguments. | (chapter 5) |
| `USER` | The user to run as from here on. | (chapter 12) |
| `ARG` | A variable that exists only while building (`--build-arg`). | |

**`RUN` versus `CMD`:** `RUN` happens once, at build time, and changes the image. `CMD` happens every time a container starts.

**Exec form versus shell form:** write `CMD ["python", "app.py"]`, not `CMD python app.py`. The JSON (exec) form runs Python directly as PID 1, so it receives `docker stop`'s SIGTERM and can shut down cleanly. The shell form wraps it in `/bin/sh -c`, which does not pass signals on, so your app is killed after ten seconds instead.

## Try this

1. Change the greeting in `app.py`, rebuild, and run it again. Notice the build reuses the `FROM` and `WORKDIR` layers (`CACHED`).
2. Run `docker image history first-image`. Find the layer `COPY app.py .` created.
3. Remove `EXPOSE 8000`, rebuild and run with `-p 8000:8000`. It still works: `EXPOSE` is documentation.

## Common mistakes

- **`COPY` fails with "not found".** Paths are relative to the build context (the `.`), not to the Dockerfile's location on your disk, and files outside the context can never be copied.
- **The app listens on `127.0.0.1`.** Inside a container that means "this container only", so `-p` cannot reach it. Listen on `0.0.0.0`, as `app.py` does.

**Next:** [05 · Build cache and small images](../05-build-cache-and-small-images/README.md)
