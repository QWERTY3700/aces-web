#!/bin/bash
set -e

SERVICE_URL=${SERVICE_URL:-http://localhost:4000}
API_TOKEN=${API_TOKEN:-}

if [ -z "$SERVICE_URL" ]; then
  echo "SERVICE_URL is required"
  exit 1
fi

echo "Triggering Meilisearch reindex job at $SERVICE_URL/api/search/reindex"

curl -X POST "$SERVICE_URL/api/search/reindex" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_TOKEN" \
  --fail --silent --show-error || {
    echo "Failed to trigger reindex"
    exit 1
  }

echo "Reindex command sent successfully"
