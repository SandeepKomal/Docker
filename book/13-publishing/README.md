# 13 · Publishing images

> By the end of this chapter your images are in a registry, tagged so people can trust what they pull, and built for both Intel and ARM machines.

## Tag, log in, push

```bash
docker build -t visits-api:1.0.0 book/10-a-full-app/api
docker tag visits-api:1.0.0 ghcr.io/<your-user>/visits-api:1.0.0
echo "$GITHUB_TOKEN" | docker login ghcr.io -u <your-user> --password-stdin
docker push ghcr.io/<your-user>/visits-api:1.0.0
```

`--password-stdin` keeps the token out of your shell history and the process list. For GitHub Container Registry the token needs the `write:packages` scope; in CI, the workflow's own `GITHUB_TOKEN` is enough (chapter 14).

## Which registry

| Registry | Good for |
| --- | --- |
| Docker Hub | Public images; the default everyone can pull from. Free accounts have pull rate limits. |
| GitHub Container Registry (`ghcr.io`) | Images next to the code that builds them; free for public images. |
| Amazon ECR, Google Artifact Registry, Azure ACR | Images deployed in that cloud, with its access control. |
| `registry:2` on your own machine | Learning, air-gapped networks, local caches. |

Try a local registry with no account at all:

```bash
docker run -d --name registry -p 5000:5000 registry:2
docker tag visits-api:1.0.0 localhost:5000/visits-api:1.0.0
docker push localhost:5000/visits-api:1.0.0
docker rm -f registry
```

## Tags people can trust

- **Semantic versions:** push `1.4.2`, and move `1.4` and `1` to point at it. Users choose how much change they accept.
- **The Git commit:** `sha-3f2a9c1` tells you exactly which code an image came from.
- **Never rely on `latest` for deployments.** Deploy a version or a digest, so a rollback is a one-word change.

## One image for Intel and ARM

Apple Silicon laptops, AWS Graviton and Raspberry Pi are ARM; most servers are Intel or AMD. Buildx builds one image name that contains both, and each machine pulls its own:

```bash
docker buildx create --use --name multi       # a builder that can target several platforms
docker buildx build --platform linux/amd64,linux/arm64 \
  -t ghcr.io/<your-user>/small:1.0.0 --push book/05-build-cache-and-small-images
docker buildx imagetools inspect ghcr.io/<your-user>/small:1.0.0   # lists both platforms
```

Compiled languages such as Go cross-compile quickly. Others are emulated with QEMU, which is slower but works.

**Next:** [14 · Docker in CI](../14-ci/README.md)
