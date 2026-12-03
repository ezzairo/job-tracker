# syntax=docker/dockerfile:1
FROM composer:2
# Optional CA bundle supports managed cloud environments with a TLS proxy.
RUN --mount=type=secret,id=proxy_ca,target=/etc/ssl/cert.pem docker-php-ext-install pdo_mysql
WORKDIR /app
