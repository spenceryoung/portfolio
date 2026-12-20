# Portfolio

My personal portfolio site, built as a full-stack project: a React front end, a .NET API, Azure Cosmos DB for content, and a separate local admin tool built with Node for managing that content.

**Live site:** https://spenceryoung.github.io/portfolio/

## Repository layout

```
portfolio/
  client/         Public site (React, TypeScript, Vite, Tailwind)
  api/            Public read-only API (.NET 10 minimal APIs)
  api-tests/      Tests for the public API (xUnit)
  admin-api/      Local admin API (Node, Express, TypeScript)
  admin-client/   Local admin UI (React, TypeScript, Vite, Tailwind)
```

## Architecture

```
Public:   client (GitHub Pages)  →  api (Azure App Service)  →  Cosmos DB
Admin:    admin-client (local)   →  admin-api (local)        →  Cosmos DB
```

- **The public side is read-only.** The .NET API only has read access to the database, so nothing on the public site can change content.
- **The admin side runs only on my machine.** It's never deployed, the admin API only accepts connections from the local machine (`127.0.0.1`), and it's the only part of the project with write access.
- **No keys or connection strings anywhere.** Both APIs connect to Cosmos DB with Microsoft Entra ID through `DefaultAzureCredential`: the deployed API uses the App Service's managed identity, and local development uses my Azure CLI login. Access is controlled by Cosmos DB's built-in data roles (Data Reader for the public API, Data Contributor for my account).

### Data model

All content lives in a single Cosmos DB container (`content` in the `portfolio` database), partitioned by `/type`:

| `type` | Holds | Sorted by |
|---|---|---|
| `project` | Projects and case studies | `order` |
| `role` | Work experience | `order` |
| `skill` | Skills and their positions in the skills constellation | name |

Each item's `id` is a URL-friendly slug, such as `feature-flags`.

## client

The public portfolio site.

- **Stack:** React, TypeScript, Vite, Tailwind CSS 4, React Router
- **Highlights:** SVG scenes, project case study pages, an experience timeline, a skills constellation, and an API status indicator in the footer
- **Deployment:** GitHub Pages, through GitHub Actions

## api

The public API the site reads from.

- **Stack:** .NET 10 minimal APIs, organized in feature folders, with the Azure Cosmos DB SDK
- **Endpoints:**
  - `GET /api/projects` and `GET /api/projects/{slug}`
  - `GET /api/experience`
  - `GET /api/skills`
  - `GET /health`
- **Data access:** each feature reads through a repository interface (such as `IProjectRepository`), so endpoints don't depend on Cosmos DB directly
- **Also includes:** CORS limited to the site's origin, and rate limiting
- **Tests:** xUnit tests in `api-tests/` run the API in memory with `WebApplicationFactory`, with in-memory fake repositories in place of Cosmos DB
- **Deployment:** Azure App Service, through GitHub Actions with OpenID Connect (no stored deploy secrets). The tests run first, and a failing test stops the deploy.

## admin-api

A local API for creating, editing and deleting content.

- **Stack:** Node, Express 5, TypeScript, Zod, `@azure/cosmos`, `@azure/identity`
- **Validation:** every request body is checked against a Zod schema before anything is written. Unknown fields are stripped, and validation errors come back as a list of `{ field, message }` pairs. Skill names must be unique, since skill connections refer to skills by name.
- **Structure:** one shared router factory provides the CRUD endpoints for all three content types, with validation middleware and a central error handler
- **Ordering:** new projects and roles are added at the end of the list, and a reorder endpoint saves a new order for all items in a single Cosmos DB transactional batch
- **Startup checks:** environment settings are validated on startup, and the app confirms it can reach Cosmos DB before it starts listening.
- **Endpoints:** full CRUD for each content type:
  - `/api/projects`, `/api/projects/:slug`, `PUT /api/projects/order`
  - `/api/roles`, `/api/roles/:id`, `PUT /api/roles/order`
  - `/api/skills`, `/api/skills/:id`
  - `GET /api/health`
- **Tests:** Vitest and Supertest, with the Cosmos DB container replaced by a mock, run in GitHub Actions on every change

## admin-client

The UI for the admin API.

- **Stack:** React, TypeScript, Vite, Tailwind CSS 4, React Router, React Hook Form
- **Features:** list, create, edit and delete projects (including case studies), experience and skills. Projects and experience can be reordered from their lists. Related projects and skill connections are picked from existing items, so they can't point at something that doesn't exist.
- **Validation:** forms check input in the browser before anything is sent, using the same rules as the admin API. The API's validation still runs, and its errors appear under the matching field.
- **API access:** in development, Vite proxies `/api` requests to the admin API, so no CORS setup is needed.
- **Tests:** Vitest and React Testing Library cover every page, interacting with it the way a user would (finding fields by their labels and buttons by their names), with the API calls mocked. Type checking, linting and the tests run in GitHub Actions on every change.

## Running locally

### Prerequisites

- Node.js 22 or newer
- .NET 10 SDK
- Azure CLI, signed in with `az login` to an account that has a Cosmos DB data role on the database

### Public site

```bash
# API
cd api
dotnet run

# Site (in another terminal)
cd client
npm install
npm run dev
```

The API reads its Cosmos DB settings (`Cosmos:Endpoint`, `Cosmos:DatabaseId`, `Cosmos:ContainerId`) from configuration. The site needs `VITE_API_URL` set to the API's address, in `client/.env` locally or as a repository variable for deploys.

### Admin tool

```bash
# Admin API
cd admin-api
npm install
cp .env.example .env   # then fill in COSMOS_ENDPOINT
npm run dev

# Admin UI (in another terminal)
cd admin-client
npm install
npm run dev
```

The admin UI runs at http://localhost:5174 and the admin API at http://127.0.0.1:3001.

**Note:** the admin tool writes to the same database the live site reads from, so changes appear on the public site right away.

### Running the tests

```bash
# Public API
cd api-tests
dotnet test

# Admin API
cd admin-api
npm test

# Admin UI
cd admin-client
npm test
```

None of the test suites need Azure access or a database.