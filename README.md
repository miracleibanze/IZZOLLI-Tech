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
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run dev
```

Open `http://localhost:3000`.

Set `MONGODB_URI` and `AUTH_SECRET` in `.env.local` before using database or
authentication features. The public foundation routes do not require MongoDB.

## Validation

```powershell
npx.cmd tsc --noEmit
npm.cmd run build
```

## MVP storage scope

The MVP does not upload or store files. Course PDFs and resources use external
HTTPS links. Admissions documents use a manual checklist and optional external
link. CVs and application evidence use public document links or official
contact channels.
