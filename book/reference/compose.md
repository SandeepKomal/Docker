# Reference · Compose file keys

The keys used in this book, all from the [Compose Specification](https://docs.docker.com/reference/compose-file/). A `compose.yaml` has no `version:` line any more; it is ignored.

| Key | Example | What it does | Chapter |
| --- | --- | --- | --- |
| `name` | `name: visits` | The project name (prefix of every container, network and volume). | [10](../10-a-full-app/README.md) |
| `services.<s>.image` | `image: postgres:17-alpine` | Use a ready-made image. | [09](../09-docker-compose/README.md) |
| `services.<s>.build` | `build: ./api` | Build an image from a folder with a Dockerfile. | [09](../09-docker-compose/README.md) |
| `ports` | `- "127.0.0.1:8080:80"` | Publish a port, optionally on one interface only. | [07](../07-networking/README.md) |
| `environment` / `env_file` | `LOG_LEVEL: info` | Environment variables. | [08](../08-configuration-and-secrets/README.md) |
| `volumes` | `- db-data:/var/lib/postgresql/data` | Named volumes and bind mounts. | [06](../06-data/README.md) |
| `depends_on` + `condition` | `db: { condition: service_healthy }` | Start order, optionally waiting for health. | [10](../10-a-full-app/README.md) |
| `healthcheck` | `test: ["CMD-SHELL", "pg_isready"]` | How to tell the service works. | [10](../10-a-full-app/README.md) |
| `secrets` | `- db_password` | Mount a secret at `/run/secrets/<name>`. | [08](../08-configuration-and-secrets/README.md) |
| `restart` | `restart: unless-stopped` | Restart policy. | [11](../11-production/README.md) |
| `deploy.resources.limits` | `{ cpus: "0.5", memory: 256M }` | CPU and memory limits. | [11](../11-production/README.md) |
| `logging` | `options: { max-size: "10m" }` | Log driver and rotation. | [11](../11-production/README.md) |
| `read_only`, `tmpfs` | `read_only: true` | A read-only root file system, with in-memory scratch space. | [12](../12-security/README.md) |
| `cap_drop`, `security_opt` | `cap_drop: [ALL]` | Drop Linux capabilities; block privilege escalation. | [12](../12-security/README.md) |
| `networks` | `networks: [backend]` | Custom networks, to split front end from back end. | [07](../07-networking/README.md) |
| `profiles` | `profiles: [debug]` | Services that start only when asked for (`--profile debug`). | |

Top-level `volumes:`, `networks:` and `secrets:` declare what the services refer to.
