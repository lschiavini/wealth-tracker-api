# API Project Description
- A wealth tracker api

## Features V1
- [ ] login with google + password and email => link the same emails even with different login options
    - continue here https://claude.ai/chat/2277f3a1-1545-4238-ba62-8b0efcf08a69
- [ ] save expenses
- [ ] save categories 
- [ ] save expenseNames with embeeding vectors (mixtral) with 50 possible expense names


# inpsiration
- [ ] https://claude.ai/chat/21c543c3-4eec-4cb5-82c8-a82db3836cc6

# Running
## Set up local db

Go on ./docs/setupLocalDb.sh, it will use the Dockerfile to set it up

```bash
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
```

