# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
This is a wealth tracker API built with AdonisJS v6, using PostgreSQL with pgvector extension for embeddings. The project aims to track expenses with categorization and intelligent expense name suggestions using embedding vectors.

## Development Commands

### Database Setup
Before development, set up the local database using Docker:
```bash
cd docs
./setupLocalDb.sh
```

This sets up a PostgreSQL container with pgvector extension on port 5435.

### Common Development Tasks
- **Start development server**: `npm run dev` (uses hot module reload)
- **Build**: `npm run build`
- **Run tests**: `npm run test`
- **Lint code**: `npm run lint`
- **Format code**: `npm run format`
- **Type check**: `npm run typecheck`
- **Start production**: `npm start`

### Database Operations
- **Run migrations**: `node ace migration:run`
- **Create migration**: `node ace make:migration <name>`
- **Rollback migrations**: `node ace migration:rollback`

### Testing
The project uses Japa testing framework with two suites:
- Unit tests: `tests/unit/**/*.spec.ts` (2s timeout)
- Functional tests: `tests/functional/**/*.spec.ts` (30s timeout)

## Architecture

### Framework & Core
- **AdonisJS v6**: Modern Node.js framework with TypeScript support
- **Lucid ORM**: Database interactions with PostgreSQL
- **Authentication**: Token-based auth with Google OAuth integration
- **Import aliases**: Uses `#` prefix for clean imports (e.g., `#models/user`, `#config/database`)

### Key Directories
- `app/`: Core application code
  - `models/`: Lucid ORM models (User, AuthToken)
  - `middleware/`: HTTP middleware (auth, CORS, JSON response forcing)
  - `exceptions/`: Custom exception handlers
- `start/`: Application bootstrap files (routes, kernel)
- `config/`: Configuration files (database, auth, CORS, etc.)
- `database/migrations/`: Database schema migrations
- `tests/`: Test suites organized by type

### Authentication Flow
The API implements dual-token authentication:
1. **Access tokens**: Short-lived (15 minutes) for API access
2. **Refresh tokens**: Long-lived (7 days) for token renewal
3. **Google OAuth**: Integrated with automatic user creation/linking

Key auth endpoints:
- `/auth/google` - Initiate OAuth
- `/auth/google/callback` - OAuth callback with token generation
- `/auth/refresh` - Refresh access tokens
- `/logout` - Revoke current access token

### Database
- **PostgreSQL** with pgvector extension for embedding storage
- **Migrations**: Located in `database/migrations/`
- **Connection**: Configured via environment variables (DB_HOST, DB_PORT, etc.)
- **Local setup**: Docker container on port 5435

### Hot Module Reload
Configured for controllers and middleware in `package.json` hotHook section for faster development.

## Environment Setup
Required environment variables:
- Database: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_DATABASE`
- Google OAuth: Google client configuration
- `FRONTEND_URL`: For OAuth redirects (defaults to localhost:3000)

## Planned Features (V1)
- Google + email/password authentication with email linking
- Expense tracking and categorization
- Intelligent expense name suggestions using Mixtral embeddings (50 possible names)