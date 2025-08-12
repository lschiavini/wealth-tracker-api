# Use the official PostgreSQL image as the base
FROM postgres:16 as builder

# Install build dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    git \
    postgresql-server-dev-16 \
    && rm -rf /var/lib/apt/lists/*

# Clone pgvector repository
RUN git clone --branch v0.7.4 https://github.com/pgvector/pgvector.git

# Build pgvector
RUN cd pgvector && make && make install

# Final stage
FROM postgres:16

# Copy the built pgvector files from the builder stage
COPY --from=builder /usr/share/postgresql/16/extension /usr/share/postgresql/16/extension
COPY --from=builder /usr/lib/postgresql/16/lib /usr/lib/postgresql/16/lib

# Set up environment variables
ENV POSTGRES_DB=vectordb
ENV POSTGRES_USER=postgres
ENV POSTGRES_PASSWORD=changeme

# Add initialization script to create pgvector extension
RUN echo "#!/bin/bash\nset -e\npsql -v ON_ERROR_STOP=1 --username \"\$POSTGRES_USER\" --dbname \"\$POSTGRES_DB\" <<-EOSQL\n    CREATE EXTENSION IF NOT EXISTS vector;\nEOSQL" > /docker-entrypoint-initdb.d/init-pgvector.sh \
    && chmod +x /docker-entrypoint-initdb.d/init-pgvector.sh

# Expose the standard PostgreSQL port
EXPOSE 5432

# Define volume for persistent data storage
VOLUME ["/var/lib/postgresql/data"]

# Use the standard PostgreSQL startup (port 5432 inside container)
CMD ["postgres"]
