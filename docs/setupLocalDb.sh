!#!/bin/bash
# rebuild locally
docker build -t local-wealth-tracker-db .

# Stop and remove the existing container
docker stop wealth-tracker-db
docker rm wealth-tracker-db

# Remove the volume (if you want to start fresh)
docker volume rm pgvector-data

# Run it again on port 5435
docker run -d \
  -p 5435:5432 \
  -v pgvector-data:/var/lib/postgresql/data \
  --name wealth-tracker-db \
  local-wealth-tracker-db
