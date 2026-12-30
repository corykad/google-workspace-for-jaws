ARG BUILD_FROM=docker.io/library/python:3.13-slim
FROM ${BUILD_FROM}

RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates jq \
    && curl -fsSL https://tailscale.com/install.sh | sh \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY server.py /app/server.py
COPY run.sh /app/run.sh
RUN chmod +x /app/run.sh

CMD ["/app/run.sh"]
