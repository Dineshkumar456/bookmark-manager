# Bookmark Manager GraphQL API

A simple Bookmark Manager API built with Bun, TypeScript, GraphQL Yoga, PostgreSQL, Docker Compose, and Prisma.

The API allows users to organize bookmarks into folders, search bookmarks, paginate through bookmarks, and manage bookmarks through a GraphQL API.

## Tech Stack

- Bun
- TypeScript
- GraphQL Yoga
- PostgreSQL
- Docker Compose
- Prisma

## Requirements

Make sure the following are installed:

- Bun
- Docker
- Docker Compose

## Setup

### 1. Clone the repository

```bash
git clone <your-github-repository-url>
cd bookmark-manager
```

### 2. Install dependencies

```bash
bun install
```

### 3. Start PostgreSQL

```bash
docker compose up -d
```

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://bookmark_user:bookmark_password@localhost:5433/bookmark_manager"
```

### 5. Generate Prisma Client and apply migrations

```bash
bun run gendb
```

This generates the Prisma Client and applies the existing Prisma migrations to PostgreSQL.

### 6. Start the GraphQL API

```bash
bun run dev
```

The GraphQL API is available at:

http://localhost:4000/graphql

## Database

PostgreSQL is provided through Docker Compose.

To start the database:

```bash
docker compose up -d
```

To check the database container:

```bash
docker compose ps
```

To stop the database:

```bash
docker compose down
```

The project uses Prisma for database access and migrations.

Migrations are created and applied using Prisma's migration tooling:

```bash
bunx prisma migrate dev
```

## Environment Variables

The application requires:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |

Example:

```env
DATABASE_URL="postgresql://bookmark_user:bookmark_password@localhost:5433/bookmark_manager"
```

The `.env` file should not be committed to GitHub.

## Running Tests

Run the complete test suite:

```bash
bun run test
```

The test suite includes:

- Resolver unit tests using mocked Prisma operations
- Validation and error-path tests
- An integration test against the real PostgreSQL database running through Docker

Run TypeScript type checking:

```bash
bun run typecheck
```

## GraphQL API

The GraphQL endpoint is:

http://localhost:4000/graphql

### Queries

#### Get all folders

```graphql
query {
  folders {
    id
    name
    createdAt
    bookmarks {
      id
      title
      url
      tags
      folderId
      createdAt
    }
  }
}
```

#### Get a single folder with its bookmarks

```graphql
query {
  folder(id: "1") {
    id
    name
    createdAt
    bookmarks {
      id
      title
      url
      tags
      folderId
      createdAt
    }
  }
}
```

#### Get bookmarks

```graphql
query {
  bookmarks {
    items {
      id
      title
      url
      tags
      folderId
      createdAt
    }
    nextCursor
  }
}
```

#### Filter bookmarks by folder

```graphql
query {
  bookmarks(folderId: "1") {
    items {
      id
      title
      url
      tags
      folderId
    }
    nextCursor
  }
}
```

#### Search bookmarks by title

```graphql
query {
  bookmarks(search: "React") {
    items {
      id
      title
      url
      tags
      folderId
    }
    nextCursor
  }
}
```

### Cursor Pagination

The `bookmarks` query supports cursor-based pagination using `take` and `cursor`.

Example:

```graphql
query {
  bookmarks(take: 2) {
    items {
      id
      title
    }
    nextCursor
  }
}
```

If the response contains a `nextCursor`, use that value in the next request:

```graphql
query {
  bookmarks(take: 2, cursor: "2") {
    items {
      id
      title
    }
    nextCursor
  }
}
```

The resolver orders bookmarks by ID. The cursor represents the last bookmark returned in the previous request. The next request skips that bookmark and continues with the following records.

### Mutations

#### Create a folder

```graphql
mutation {
  createFolder(name: "Learning") {
    id
    name
    createdAt
  }
}
```

#### Create a bookmark

```graphql
mutation {
  createBookmark(
    title: "React Documentation"
    url: "https://react.dev"
    tags: ["react", "javascript"]
    folderId: "1"
  ) {
    id
    title
    url
    tags
    folderId
    createdAt
  }
}
```

#### Update a bookmark

```graphql
mutation {
  updateBookmark(
    id: "1"
    title: "Updated React Documentation"
  ) {
    id
    title
    url
    tags
    folderId
  }
}
```

#### Delete a bookmark

```graphql
mutation {
  deleteBookmark(id: "1")
}
```

#### Move a bookmark

```graphql
mutation {
  moveBookmark(id: "1", folderId: "2") {
    id
    title
    folderId
    folder {
      id
      name
    }
  }
}
```

## Validation and Error Handling

The API validates user input and returns meaningful GraphQL errors.

Bookmark titles:

- Cannot be empty
- Cannot contain only whitespace

Bookmark URLs:

- Must be valid URLs
- Must use `http` or `https`

The API also handles:

- Bookmark not found
- Folder not found
- Moving a bookmark to a non-existent folder

## Project Structure

```text
src/
├── graphql/
│   ├── resolvers.ts
│   └── schema.graphql
├── lib/
│   ├── prisma.ts
│   └── validation.ts
└── server.ts

tests/
├── resolver.test.ts
└── integration.test.ts

prisma/
└── schema.prisma
```

## How I'd Extend This

If this application became a larger production system, I would consider:

- Authentication
- Authorization
- Caching
- Improved search
- Observability and structured logging
- API versioning
- Database and application scaling

These features are intentionally not implemented because they are outside the scope of this assignment.

## Development Commands

Start the development server:

```bash
bun run dev
```

Run tests:

```bash
bun run test
```

Run TypeScript type checking:

```bash
bun run typecheck
```

Start PostgreSQL:

```bash
docker compose up -d
```

Stop PostgreSQL:

```bash
docker compose down
```
