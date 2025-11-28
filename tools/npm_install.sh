#!/bin/sh
docker compose exec node npm ci && docker compose exec node bash -c "cd app-next && npm ci"
