# 14 · Docker in CI

> By the end of this chapter every push builds your image, every pull request proves it still builds, and every release tag publishes a versioned, multi-platform image.

## The file in this folder

[`workflow/docker-publish.yml`](workflow/docker-publish.yml) is a complete GitHub Actions workflow. Copy it into `.github/workflows/` of a repository that has a `Dockerfile` at its root.

| Step | What it does |
| --- | --- |
| `setup-qemu-action`, `setup-buildx-action` | Prepare a builder that can produce amd64 and arm64 images. |
| `login-action` | Logs in to `ghcr.io` with the workflow's own `GITHUB_TOKEN`: no personal token to store. Skipped for pull requests. |
| `metadata-action` | Works out the tags: `1.4.2` and `1.4` for a `v1.4.2` tag, `sha-…` for every commit, `main` for the branch. |
| `build-push-action` | Builds both platforms, pushes unless it is a pull request, and caches layers between runs. |

## What it gives you

- **Pull requests build but never publish**, so a broken Dockerfile is caught before it merges, and code from a fork never gets your registry credentials.
- **`git tag v1.0.0 && git push --tags`** publishes `1.0.0` and `1.0`.
- **The build cache** (`type=gha`) makes a rebuild after a small change take seconds.

## Make it safer

- **Least privilege:** the workflow asks only for `contents: read` and `packages: write`.
- **Pin actions to a commit SHA:** a tag like `@v6` can be moved by whoever controls the action. `uses: docker/build-push-action@<full-sha> # v6.x.y` cannot.
- **Scan before you push:** add a step that runs Trivy or Docker Scout on the built image and fails on critical vulnerabilities.

**Next:** [15 · Troubleshooting](../15-troubleshooting/README.md)
