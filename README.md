# Social Connect

A full-stack social network built with React, Node.js, Express and MySQL.

The project originated as a practical assignment for the Web Programming and Databases curricular unit. Developed in pairs, it was later refactored to improve authentication, authorization, data management and container deployment.

## Academic Context

Social Connect was developed as a practical project for the Web Programming and Databases curricular unit during the Computer Engineering bachelor's degree.

- **Institution:** Instituto Politécnico de Portalegre – Escola Superior de Tecnologia e Gestão (ESTG)
- **Course:** Licenciatura em Engenharia Informática
- **Curricular Unit:** Programação Web e Bases de Dados (PWBD)
- **Academic Year:** 2025/2026
- **Project:** Practical project

## Overview

Social Connect provides a social networking interface where users can create accounts, publish posts, manage friendships and interact through likes and comments.

The React frontend communicates with an Express REST API. MySQL stores accounts, friendships, posts and interactions. Users can choose who can view their profiles and publications.

## Technologies

| Technology | Purpose |
|---|---|
| React | User interface |
| Vite | Frontend development and build |
| Bootstrap | Responsive interface |
| React Router | Client-side navigation |
| Axios | HTTP requests |
| Node.js | Backend runtime |
| Express | REST API |
| MySQL 8.4 | Relational database |
| JWT | Session authentication |
| scrypt | Password hashing |
| Docker | Container images |
| Docker Compose | Service orchestration |
| Nginx | Static frontend and API proxy |
| Node.js Test Runner | Automated backend tests |

## Features

- Account registration and login
- JWT authentication with session expiration
- Password recovery using a single-use recovery code
- Post creation, editing and deletion
- Public, friends-only and private visibility
- Likes and comments on posts
- Likes on comments
- Friend requests, acceptance, rejection and cancellation
- Friendship removal
- User search and profile pages
- Profile editing and avatar uploads
- Automatic refresh of friendship requests through polling
- Persistent MySQL storage
- Automated backend tests

## Screenshots

The images below are illustrative previews updated with the Social Connect branding.

### Authentication

![Social Connect login page](docs/images/login.png)

### Feed and Interactions

![Social Connect feed with posts, comments and friend requests](docs/images/feed.png)

### User Profile

![Social Connect profile with posts and visibility settings](docs/images/profile.png)

### User Search

![Social Connect user search](docs/images/search.png)

### Friends

![Social Connect friends](docs/images/friends.png)

## Architecture

The frontend and backend are independent applications within the same repository. The frontend calls the API through the `/api` path. In the Docker configuration, Nginx proxies these requests to the backend.

```mermaid
flowchart TD
    U["Browser"] --> W["React and Nginx"]
    W --> A["Express REST API"]
    A --> J["JWT authentication"]
    A --> D["MySQL"]
```

### Database organization

| Table | Responsibility |
|---|---|
| `users` | Accounts, profiles and recovery settings |
| `friendships` | Friend requests and accepted friendships |
| `posts` | Publications and visibility |
| `posts_likes` | Likes on publications |
| `comments` | Comments associated with publications |
| `comments_likes` | Likes on comments |

The database schema is initialized when the MySQL container starts with an empty data volume.

## Project Structure

```text
social-connect/
├── backend/
│   ├── src/
│   ├── test/
│   ├── Dockerfile
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── public/
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── package-lock.json
├── database/
│   ├── Dockerfile
│   └── schema.sql
├── docs/
│   └── images/
│       ├── login.png
│       ├── feed.png
│       ├── friends.png
│       ├── search.png
│       └── profile.png
│
├── .dockerignore
├── .env.example
├── .gitignore
├── compose.yaml
├── compose.dev.yaml
└── README.md
```

## Requirements

For Docker deployment

- Docker Engine or Docker Desktop
- Docker Compose

For local development

- Node.js 22 or later
- npm
- MySQL 8.4 or Docker to run the database

## Quick Start

### 1. Clone the repository

Clone the repository using its GitHub URL and open a terminal in the project directory.

### 2. Configure environment variables

Copy the example configuration.

```bash
cp .env.example .env
```

On PowerShell, use

```powershell
Copy-Item .env.example .env
```

Replace the example passwords and JWT secret in `.env`. Use a random JWT secret with at least 32 characters. Keep the environment file private.

### 3. Start the application

```bash
docker compose up -d --build
```

Docker Compose builds the frontend, backend and database images. MySQL initializes the schema on the first startup of an empty volume.

### 4. Open the application

Visit [http://localhost:8080](http://localhost:8080).

The port can be changed through `WEB_PORT` in `.env`.

### 5. Check service status

```bash
docker compose ps
```

View logs

```bash
docker compose logs -f
```

### 6. Load demonstration data

```bash
docker compose exec backend node src/seed.js
```

The demonstration accounts use the following addresses

- `joao@example.test`
- `ana@example.test`
- `rui@example.test`

Their password is configured through `DEMO_PASSWORD`. Running the seed again does not reset existing account passwords.

### 7. Stop the application

```bash
docker compose down
```

The named MySQL volume is preserved when the services are stopped.

### Existing installations

Before upgrading an existing deployment, back up the database and inspect the existing volume with `docker volume ls`. Set `MYSQL_VOLUME_NAME` in your private environment configuration to the exact existing volume name. Keep the existing database name, user and passwords in that configuration. MySQL does not recreate users or databases when starting with an existing volume.

The image names and Compose project name have changed. Rebuild and redeploy the stack with the correct environment settings. Avoid `docker compose down -v` if you need to keep your data.

## Docker Services

| Service | Purpose |
|---|---|
| `frontend` | Nginx serving the React build and proxying API requests |
| `backend` | Express REST API |
| `database` | MySQL database with persistent storage |

The default deployment publishes the frontend on port 8080. The backend and database communicate over the internal Docker network.

## Configuration

| Variable | Description |
|---|---|
| `DB_HOST` | Database hostname for local development |
| `DB_PORT` | Database port for local development |
| `DB_NAME` | Database name |
| `DB_USER` | Application database user |
| `DB_PASSWORD` | Application database password |
| `MYSQL_ROOT_PASSWORD` | MySQL root password |
| `JWT_SECRET` | JWT signing secret |
| `API_PORT` | Local API port |
| `WEB_PORT` | Published frontend port |
| `DB_PUBLISHED_PORT` | Database port published for local development |
| `CORS_ORIGIN` | Allowed origin for cross-origin API requests |
| `DEMO_PASSWORD` | Password for newly created demonstration accounts |

Inside Docker, the backend connects to the database using the hostname `database`.

Never commit passwords, database backups or private environment files.

## Local Development

Configure `.env` first.

Start the database with a host-accessible port

```bash
docker compose -f compose.yaml -f compose.dev.yaml up -d --build database
```

Run the backend in a terminal

```bash
cd backend
npm ci
npm run dev
```

Run the frontend in another terminal

```bash
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Vite proxies `/api` to `http://localhost:3000`. Update `frontend/vite.config.js` if the local API port changes.

If the database port is occupied, set `DB_PORT` and `DB_PUBLISHED_PORT` to the same available port in `.env`.

To load demonstration data locally, run `npm run seed` inside `backend`.

## Automated Tests

Run backend tests

```bash
cd backend
npm ci
npm test
```

The tests cover password hashing, validation, authentication and authorization behavior. API tests use a mocked database.

Check the frontend

```bash
cd frontend
npm ci
npm run lint
npm run build
```

## Database Initialization

The MySQL image includes `database/schema.sql`, which creates the application tables during the first initialization of an empty volume.

Existing volumes retain their data. Changes to the schema file do not automatically migrate an existing database.

The previous academic database schema requires a separate migration. Legacy MD5 password hashes are not supported by this version.

## Security

- Passwords are hashed with scrypt and individual salts.
- Protected API routes verify JWTs and session versions.
- Post ownership and friendship permissions are checked on the server.
- Visibility rules are applied when retrieving posts.
- Recovery codes are stored as hashes and replaced after use.
- Environment files containing secrets are excluded from Git.

The application is intended for local deployment. An internet-facing deployment should add HTTPS, secure secret management, backups, network controls and further security review.

## Troubleshooting

### The frontend cannot reach the API

Check the service status and backend logs

```bash
docker compose ps
docker compose logs backend
```

For local development, verify that the Vite proxy points to the backend port.

### MySQL credentials have changed

An existing MySQL volume retains its initial credentials. Changing `.env` alone does not update the database user password. Update the database credentials explicitly and keep the configuration in sync.

### The application port is already in use

Change `WEB_PORT` in `.env` and recreate the services

```bash
docker compose up -d
```

### Database changes are missing

The initialization script only runs on an empty data volume. Back up existing data and plan a schema migration before changing an existing installation.

## Project Status

The application supports local full-stack deployment, social networking features, authentication and automated backend tests.

Friendship updates are checked periodically while the relevant pages are visible. WebSocket notifications and production deployment hardening remain possible future improvements.

## Author

João Martins

Computer Engineering Student

Originally developed as an academic project in pairs.
