# Docker: every file in this repository

72 files to read, run and copy, by kind. Each line says what the file is; open it for the details.

- [Guides and notes](#guides-and-notes) (29)
- [Dockerfiles](#dockerfiles) (17)
- [Python scripts](#python-scripts) (3)
- [YAML](#yaml) (6)
- [Other files](#other-files) (17)

## Guides and notes

| File | What it is |
| --- | --- |
| [`book/01-what-is-docker/README.md`](../book/01-what-is-docker/README.md) | 01 · What Docker is, and why it exists |
| [`book/02-first-container/README.md`](../book/02-first-container/README.md) | 02 · Your first container |
| [`book/03-images/README.md`](../book/03-images/README.md) | 03 · Images, tags and layers |
| [`book/04-your-first-dockerfile/README.md`](../book/04-your-first-dockerfile/README.md) | 04 · Your first Dockerfile |
| [`book/05-build-cache-and-small-images/README.md`](../book/05-build-cache-and-small-images/README.md) | 05 · Build cache and small images |
| [`book/06-data/README.md`](../book/06-data/README.md) | 06 · Data: volumes and bind mounts |
| [`book/07-networking/README.md`](../book/07-networking/README.md) | 07 · Networking |
| [`book/08-configuration-and-secrets/README.md`](../book/08-configuration-and-secrets/README.md) | 08 · Configuration and secrets |
| [`book/09-docker-compose/README.md`](../book/09-docker-compose/README.md) | 09 · Docker Compose |
| [`book/10-a-full-app/README.md`](../book/10-a-full-app/README.md) | 10 · A full app with Compose |
| [`book/11-production/README.md`](../book/11-production/README.md) | 11 · Running in production |
| [`book/12-security/README.md`](../book/12-security/README.md) | 12 · Security |
| [`book/13-publishing/README.md`](../book/13-publishing/README.md) | 13 · Publishing images |
| [`book/14-ci/README.md`](../book/14-ci/README.md) | 14 · Docker in CI |
| [`book/15-troubleshooting/README.md`](../book/15-troubleshooting/README.md) | 15 · Troubleshooting |
| [`book/16-docker-captain/README.md`](../book/16-docker-captain/README.md) | 16 · The road to Docker Captain |
| [`book/README.md`](../book/README.md) | Docker, from zero to production |
| [`book/reference/commands.md`](../book/reference/commands.md) | Reference · Docker commands |
| [`book/reference/compose.md`](../book/reference/compose.md) | Reference · Compose file keys |
| [`book/reference/dockerfile.md`](../book/reference/dockerfile.md) | Reference · Dockerfile instructions |
| [`book/reference/glossary.md`](../book/reference/glossary.md) | Reference · Glossary |
| [`docker volumes.md`](../docker%20volumes.md) | Docker volumes |
| [`docker_installation_ubuntu.md`](../docker_installation_ubuntu.md) | Install Docker on Ubuntu Linux |
| [`docker_installation.md`](../docker_installation.md) | Docker-installation |
| [`docker-commands.md`](../docker-commands.md) | Docker commands |
| [`docs/container-security-lab/README.md`](../docs/container-security-lab/README.md) | Container Security Lab |
| [`docs/image-optimization.md`](../docs/image-optimization.md) | Docker Image Optimization |
| [`docs/security.md`](../docs/security.md) | Docker Security Guide |
| [`docs/troubleshooting.md`](../docs/troubleshooting.md) | Docker Troubleshooting Guide |

## Dockerfiles

| File | What it is |
| --- | --- |
| [`book/04-your-first-dockerfile/Dockerfile`](../book/04-your-first-dockerfile/Dockerfile) | Dockerfile, from `python:3.13-slim` |
| [`book/05-build-cache-and-small-images/Dockerfile`](../book/05-build-cache-and-small-images/Dockerfile) | Dockerfile, from `golang:1.23-alpine` then `gcr.io/distroless/static-debian12:nonroot` |
| [`book/10-a-full-app/api/Dockerfile`](../book/10-a-full-app/api/Dockerfile) | Dockerfile, from `python:3.13-slim` |
| [`book/12-security/Dockerfile`](../book/12-security/Dockerfile) | Dockerfile, from `python:3.13-slim` |
| [`Dockerfile -frontend`](../Dockerfile%20-frontend) | Dockerfile, from `node:16` then `nginx` |
| [`Dockerfile -frontend 1`](../Dockerfile%20-frontend%201) | Dockerfile, from `maven:3.9.5-amazoncorretto-17` |
| [`Dockerfile's/Dockerfile1`](../Dockerfile's/Dockerfile1) | Dockerfile, from `amazoncorretto:17-alpine` |
| [`Dockerfile's/Dockerfile2`](../Dockerfile's/Dockerfile2) | Dockerfile, from `amazoncorretto:17-alpine` |
| [`Dockerfile's/Dockerfile3`](../Dockerfile's/Dockerfile3) | Dockerfile, from `amazoncorretto:17-alpine` |
| [`Dockerfile's/Dockerfile4`](../Dockerfile's/Dockerfile4) | Dockerfile, from `maven:3.9.4-amazoncorretto-17` then `amazoncorretto:17-alpine` |
| [`Dockerfile's/Dockerfile5`](../Dockerfile's/Dockerfile5) | Dockerfile, from `maven:3.8.4-openjdk-17-slim` then `amazoncorretto:17` |
| [`Dockerfile's/Dockerfile6`](../Dockerfile's/Dockerfile6) | Dockerfile, from `nginx:latest` |
| [`Dockerfile's/Dockerfile7`](../Dockerfile's/Dockerfile7) | Dockerfile, from `centos:7` |
| [`Dockerfile's/Dockerfile8`](../Dockerfile's/Dockerfile8) | Dockerfile, from `node:16.17.0-alpine` then `nginx:stable-alpine` |
| [`docs/container-security-lab/Dockerfile.baseline`](../docs/container-security-lab/Dockerfile.baseline) | Dockerfile, from `node:22-bookworm` |
| [`docs/container-security-lab/Dockerfile.multistage`](../docs/container-security-lab/Dockerfile.multistage) | Dockerfile, from `node:22-bookworm-slim` then `node:22-bookworm-slim` |
| [`docs/container-security-lab/Dockerfile.nonroot`](../docs/container-security-lab/Dockerfile.nonroot) | Dockerfile, from `node:22-bookworm-slim` |

## Python scripts

| File | What it is |
| --- | --- |
| [`book/04-your-first-dockerfile/app.py`](../book/04-your-first-dockerfile/app.py) | A tiny web app with no dependencies: it answers every request with a greeting |
| [`book/10-a-full-app/api/app.py`](../book/10-a-full-app/api/app.py) | The API: counts visits in PostgreSQL. Reads the database password from a Docker secret |
| [`book/12-security/app.py`](../book/12-security/app.py) | A tiny web app with no dependencies: it answers every request with a greeting |

## YAML

| File | What it is |
| --- | --- |
| [`book/09-docker-compose/compose.yaml`](../book/09-docker-compose/compose.yaml) | Docker Compose: app, proxy |
| [`book/10-a-full-app/compose.prod.yaml`](../book/10-a-full-app/compose.prod.yaml) | Docker Compose: web, api, db |
| [`book/10-a-full-app/compose.yaml`](../book/10-a-full-app/compose.yaml) | Docker Compose: web, api, db, db-data, db_password |
| [`book/12-security/compose.yaml`](../book/12-security/compose.yaml) | Docker Compose: app |
| [`book/14-ci/workflow/docker-publish.yml`](../book/14-ci/workflow/docker-publish.yml) | Workflow: Docker image |
| [`docker-compose/docker-compose.yaml`](../docker-compose/docker-compose.yaml) | Docker Compose: mysql, springboot, app-network, mysql-data |

## Other files

| File | What it is |
| --- | --- |
| [`.dockerignore`](../.dockerignore) | What Docker leaves out of the build context |
| [`book/05-build-cache-and-small-images/.dockerignore`](../book/05-build-cache-and-small-images/.dockerignore) | What Docker leaves out of the build context |
| [`book/05-build-cache-and-small-images/go.mod`](../book/05-build-cache-and-small-images/go.mod) | Go |
| [`book/05-build-cache-and-small-images/main.go`](../book/05-build-cache-and-small-images/main.go) | A web server built into a single static binary |
| [`book/09-docker-compose/nginx.conf`](../book/09-docker-compose/nginx.conf) | Forward every request to the app service. "app" resolves through Compose's DNS |
| [`book/10-a-full-app/.gitignore`](../book/10-a-full-app/.gitignore) |  |
| [`book/10-a-full-app/api/requirements.txt`](../book/10-a-full-app/api/requirements.txt) | Python dependencies |
| [`book/10-a-full-app/web/index.html`](../book/10-a-full-app/web/index.html) | Index |
| [`book/10-a-full-app/web/nginx.conf`](../book/10-a-full-app/web/nginx.conf) | Nginx |
| [`book/10-a-full-app/web/visits.js`](../book/10-a-full-app/web/visits.js) | Visits |
| [`docker cleanup commands`](../docker%20cleanup%20commands) | Docker cleanup commands |
| [`Docker Networks`](../Docker%20Networks) | Docker Networks |
| [`docker-compose/Docker and Docker-compose installation on Linux`](../docker-compose/Docker%20and%20Docker-compose%20installation%20on%20Linux) | Docker and Docker compose installation on Linux |
| [`docker-compose/run commands`](../docker-compose/run%20commands) | Run commands |
| [`docs/container-security-lab/.dockerignore`](../docs/container-security-lab/.dockerignore) | What Docker leaves out of the build context |
| [`docs/container-security-lab/app.js`](../docs/container-security-lab/app.js) | App |
| [`docs/container-security-lab/package.json`](../docs/container-security-lab/package.json) | Node.js package manifest |
