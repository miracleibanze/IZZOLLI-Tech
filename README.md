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

### MongoDB local setup

1. Install and start MongoDB Community locally, or create a MongoDB Atlas M0+ cluster.
2. For local MongoDB, use `mongodb://127.0.0.1:27017/izzolli-tech`.
3. For Atlas, copy the SRV connection string and replace username/password/database placeholders.
4. Copy `.env.example` to `.env.local`.
5. Set `MONGODB_URI` and a unique `AUTH_SECRET` of at least 32 characters.
6. Set `AUTH_COOKIE_NAME` if a custom cookie name is required.
7. Set `APP_URL` to the public origin used by this environment.
8. No application migration command is required. Mongoose creates and indexes collections when first used.
9. Quiz attempts and payment reviews require transactions. Atlas supports these. Local MongoDB must run as a replica set.

### Local super-admin seed

Set these values only in a local `.env.local`:

```dotenv
SEED_SUPER_ADMIN_NAME=Local Administrator
SEED_SUPER_ADMIN_EMAIL=admin@example.test
SEED_SUPER_ADMIN_PASSWORD=replace-with-a-private-password
```

Then run:

```powershell
npm.cmd run seed:local-super-admin
```

The seed:

- synchronizes built-in roles and permissions;
- creates the configured staff account only if the email is absent;
- adds `SUPER_ADMIN` to an existing staff account if requested;
- never updates an existing user's password or full account data;
- refuses to run when `NODE_ENV=production`.

Set `MONGODB_URI` and `AUTH_SECRET` in `.env.local` before using database or
authentication features. The public foundation routes do not require MongoDB.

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
