# Docker: every file in this repository

30 files to read, run and copy, by kind. Each line says what the file is; open it for the details.

- [Guides and notes](#guides-and-notes) (8)
- [Dockerfiles](#dockerfiles) (13)
- [YAML](#yaml) (1)
- [Other files](#other-files) (8)

## Guides and notes

| File | What it is |
| --- | --- |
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

## YAML

| File | What it is |
| --- | --- |
| [`docker-compose/docker-compose.yaml`](../docker-compose/docker-compose.yaml) | Docker Compose: mysql, springboot, app-network, mysql-data |

## Other files

| File | What it is |
| --- | --- |
| [`.dockerignore`](../.dockerignore) | What Docker leaves out of the build context |
| [`docker cleanup commands`](../docker%20cleanup%20commands) | Docker cleanup commands |
| [`Docker Networks`](../Docker%20Networks) | Docker Networks |
| [`docker-compose/Docker and Docker-compose installation on Linux`](../docker-compose/Docker%20and%20Docker-compose%20installation%20on%20Linux) | Docker and Docker compose installation on Linux |
| [`docker-compose/run commands`](../docker-compose/run%20commands) | Run commands |
| [`docs/container-security-lab/.dockerignore`](../docs/container-security-lab/.dockerignore) | What Docker leaves out of the build context |
| [`docs/container-security-lab/app.js`](../docs/container-security-lab/app.js) | App |
| [`docs/container-security-lab/package.json`](../docs/container-security-lab/package.json) | Node.js package manifest |
