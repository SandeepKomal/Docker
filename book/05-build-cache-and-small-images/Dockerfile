# Stage 1: the build. It has the Go toolchain, about 300 MB, and is thrown away.
FROM golang:1.23-alpine AS build
WORKDIR /src
# Dependencies first: this layer stays cached until go.mod changes.
COPY go.mod ./
RUN go mod download
COPY main.go ./
# A static binary, so the final image needs no C library.
RUN CGO_ENABLED=0 go build -ldflags="-s -w" -o /server .

# Stage 2: what ships. Nothing but the binary, running as a non-root user.
FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /server /server
EXPOSE 8080
ENTRYPOINT ["/server"]
