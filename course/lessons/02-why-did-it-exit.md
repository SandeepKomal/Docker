# Lesson 02 · Why did it exit?

**Stage:** Foundations · **Topic:** PID 1 and exit codes

## What you will learn

- A container lives as long as its main process
- Reading Exited (0), (1), (127), (137) and (255)
- Overriding the command to look inside an image

## Lab

Do this on a practice machine or a throwaway account, never on production.

```bash
docker run --name once alpine:3.20 echo done
docker ps -a --filter name=once
docker run --rm alpine:3.20 nosuchcommand   # exit 127
docker rm once
```

## Reference in this repository

- [`docs/troubleshooting.md`](../../docs/troubleshooting.md)

## Practise it in your browser

Real incidents to fix in the Docker playground, no install: [exits](https://sandeepkomal.github.io/Docker/#play/exits), [exit127](https://sandeepkomal.github.io/Docker/#play/exit127).

## Errors you may meet

- [Exited (0) right after it starts](../errors.md#exited-0)
- [Exited (1) or another non-zero code](../errors.md#exited-1)
- [executable file not found in $PATH](../errors.md#not-found-127)
- [node: bad option (arguments replaced CMD)](../errors.md#bad-option)
- [container is not running (docker exec)](../errors.md#not-running)
- [the input device is not a TTY](../errors.md#not-a-tty)

---

← [Lesson 01](01-images-and-tags.md) · [Course home](../README.md) · [Lesson 03](03-your-first-dockerfile.md) →
