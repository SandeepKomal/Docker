# The base image: Python 3.13 on a small Debian.
FROM python:3.13-slim

# Every later instruction runs in /app.
WORKDIR /app

# Copy the code into the image.
COPY app.py .

# A default the container can override with -e APP_NAME=...
ENV APP_NAME="my first image"

# Documents the port; publishing it is still your choice (-p).
EXPOSE 8000

# The process the container runs. Exec form, so it gets signals as PID 1.
CMD ["python", "app.py"]
