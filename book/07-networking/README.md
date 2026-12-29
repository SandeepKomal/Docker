# 07 · Networking

> By the end of this chapter containers find each other by name, and you know exactly what `-p` opens to the world.

## Network drivers

| Driver | What it gives you |
| --- | --- |
| `bridge` (default) | A private network on one host. Containers get their own IP; the outside reaches them only through published ports. |
| user-defined `bridge` | The same, **plus DNS**: containers reach each other by name. Always create one for apps with several containers. |
| `host` | The container uses the host's network directly. No isolation and no `-p`; Linux only. |
| `none` | No network at all. |
| `overlay` | One network across several hosts (Swarm). |

## Containers talking to each other

```bash
docker network create shop
docker run -d --name api --network shop nginx:1.27-alpine
docker run --rm --network shop alpine:3.20 wget -qO- http://api   # "api" resolves by name
docker rm -f api && docker network rm shop
```

On the **default** bridge there is no name resolution; that is why every Compose project creates its own network (chapter 9).

## Publishing ports, carefully

```bash
docker run -d -p 8080:80 nginx:1.27-alpine             # open on EVERY interface of the host
docker run -d -p 127.0.0.1:8080:80 nginx:1.27-alpine   # reachable from this machine only
```

> On Linux, Docker writes its own firewall rules, and a published port can bypass a host firewall such as `ufw`. Bind to `127.0.0.1` anything that should not be public, such as databases and admin panels.

Containers on the same network talk to each other on the **container** port (`api:80`); the published host port is only for traffic from outside.

## Debugging the network

```bash
docker network ls
docker network inspect shop                     # which containers are attached, and their IPs
docker run --rm --network shop nicolaka/netshoot dig api   # a toolbox image with dig, curl, tcpdump
docker port <container>                         # which host ports map to it
```

**Next:** [08 · Configuration and secrets](../08-configuration-and-secrets/README.md)
