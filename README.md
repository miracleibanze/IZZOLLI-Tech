# IZZOLLI Tech

IZZOLLI Tech is a Next.js platform for university admissions assistance,
professional training, business services, event workforce coordination,
and careers.

## Source documents

- Product specification: `IZZOLLI_TECH_PROJECT_SPEC.md`
- Implementation checklist: `IMPLEMENTATION_PLAN.md`
- MongoDB schema: `DATABASE_SCHEMA.md`

## Local setup

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

Open `http://localhost:3000`.

Set `MONGODB_URI` and `AUTH_SECRET` in `.env.local` before using database or
authentication features. The public foundation routes do not require MongoDB.

To provision the built-in roles and a local development super-admin, set
`SEED_SUPER_ADMIN_NAME`, `SEED_SUPER_ADMIN_EMAIL`, and
`SEED_SUPER_ADMIN_PASSWORD` in `.env.local`. Then run:

```powershell
$env:NODE_ENV = "development"
npm.cmd run seed:local-super-admin
```

The seed command refuses to run unless `NODE_ENV` is exactly `development`.
It does not print or reset the configured password.

## Validation

```powershell
npx.cmd tsc --noEmit
npm.cmd test
npm.cmd run build
npx.cmd next build --webpack
```

For constrained Windows environments, the workspace is configured with
`experimental.cpus: 1` and the webpack build command uses a single build worker.
Production builds still require environment setup and may depend on MongoDB
only for database-backed request-time routes.

## MVP storage scope

The MVP does not upload or store files. Course PDFs and resources use external
HTTPS links. Admissions documents use a manual checklist and optional external
link. CVs and application evidence use public document links or official
contact channels.
