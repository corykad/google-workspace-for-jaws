ARG BUILD_FROM=docker.io/library/python:3.13-slim
FROM ${BUILD_FROM}

WORKDIR /app
COPY server.py /app/server.py

CMD ["python3", "-u", "/app/server.py"]
