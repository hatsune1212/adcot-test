#!/bin/sh
set -e

# echo "Waiting for MySQL to be ready..."
# until nc -z mysql_db 3306; do
#   sleep 1
# done

# echo "Running production seed..."
# NODE_ENV=production npx prisma db seed

echo "Starting app..."
exec npm run start
