#!/bin/bash
set -e

echo "Running database migrations..."

cd /app

# Wait for database to be ready
echo "Waiting for database to be ready..."
until node -e "require('typeorm').createConnection({ type: 'postgres', url: process.env.DATABASE_URL }).then(c => c.close())" 2>/dev/null; do
  echo "Database is unavailable - sleeping"
  sleep 2
done

echo "Database is ready - executing migrations"
npm run migration:run

echo "Migrations completed successfully!"
