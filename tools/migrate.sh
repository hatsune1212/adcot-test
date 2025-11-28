#!/bin/sh

docker compose exec node bash -c "cd app-next && npx prisma migrate deploy && npx prisma generate"