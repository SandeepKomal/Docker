# 10 · A full app with Compose

> By the end of this chapter you run a real three-tier app, a web front end, an API and a database, that starts in the right order, keeps its data and keeps its password out of sight.

## What is in this folder

```text
10-a-full-app/
├── compose.yaml          the app: web, api and db
├── compose.prod.yaml     production settings layered on top (chapter 11)
├── api/
│   ├── Dockerfile        Python API: dependencies cached, non-root user, health check
│   ├── app.py            counts visits in PostgreSQL
│   └── requirements.txt  one pinned dependency
└── web/
    ├── index.html        the page
    ├── visits.js         asks the API for the count
    └── nginx.conf        serves the page, forwards /api/ to the API
```

```text
 browser ──► web (nginx :8080) ──/api/──► api (Python :8000) ──► db (PostgreSQL :5432)
                                                                   └── volume db-data
```

## Run it

```bash
cd book/10-a-full-app
openssl rand -hex 16 > db_password.txt     # a random password, git-ignored
docker compose up -d --build
docker compose ps                          # api and db show "(healthy)"
curl http://localhost:8080/api/visits      # {"visits": 1}, then 2, 3...
```

Open <http://localhost:8080> in a browser and reload: the count goes up. Now prove the data outlives the containers:

```bash
docker compose down        # containers gone
docker compose up -d       # the count carries on where it was
docker compose down -v     # this time the volume goes too: the count starts again
```

## The four ideas in this file

1. **Health checks.** `db` declares how to test it (`pg_isready`); the API image has its own `HEALTHCHECK`. Docker marks each container `healthy` or `unhealthy`.
2. **Start order that waits.** `depends_on: { db: { condition: service_healthy } }` holds the API back until PostgreSQL actually accepts connections, and the web server until the API answers. No `sleep 10` hacks.
3. **A named volume.** `db-data` keeps the database files outside the container.
4. **A secret as a file.** Both PostgreSQL and the API read the password from `/run/secrets/db_password`. It is not in the image, not in `compose.yaml` and not in `docker inspect`.

## Try this

1. Stop the database with `docker compose stop db` and call the API. What error do you get? Start it again.
2. Run `docker compose exec api id`. Which user does the API run as, and where in the Dockerfile is that set?
3. Change the API's code and run `docker compose up -d --build api`. Only the API is rebuilt and restarted.

**Next:** [11 · Running in production](../11-production/README.md)
