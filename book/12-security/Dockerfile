# The chapter 4 app, hardened: pinned base, non-root user, nothing extra.
FROM python:3.13-slim
WORKDIR /app
COPY --chown=10001:10001 app.py .
USER 10001:10001
EXPOSE 8000
CMD ["python", "app.py"]
