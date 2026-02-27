#!/bin/sh

docker compose exec node bash -c "cd app && npx prisma migrate deploy && npx prisma generate"