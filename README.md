# REDS Project Workspace

A Jira-style task management application built with Next.js 16, React 19, TypeScript, PostgreSQL, and Prisma 7.

## Run locally

Requires Node.js 20.19+ and PostgreSQL. Configure an untracked `.env` file:

```env
DATABASE_URL=postgresql://...
AUTH_SECRET=use-a-long-random-secret
```

```powershell
npm install
npx prisma migrate deploy --config prisma7.config.ts
npm run seed
npm run dev
```

Open the Local URL printed by Next.js. `/` redirects to `/work`. Sign up, then create a workspace and project or accept an invitation. Every account uses the same sign-in page.

The optional seed uses `ADMIN_EMAIL` and `ADMIN_PASSWORD`, defaulting to `admin@reds.local` / `Admin@2026!`. Supply custom credentials before deploying. Running the seed updates that account's password.

## Features

- Workspaces, private projects, team memberships, and separate workspace/project administrator roles.
- Email-bound, single-use invitation links expiring after seven days. Administrators share the generated link; no email delivery service is configured.
- Sequential project issue keys; epics, stories, bugs, tasks, subtasks, and parent links with cycle prevention.
- Shareable issue URLs, editing, real user assignment, priorities, labels, components, due dates, and story points.
- Board status changes and ordering, with Move to menus and backlog Move up controls as keyboard/touch alternatives.
- Backlog ranking, sprint planning, start/completion, and unfinished-work carryover.
- Comments with @email mentions, readable activity history, and authorized attachment uploads/downloads.
- Search, filters, sorting, pagination, bulk status/assignee changes, and saved filters.
- Project counts and delivery reports with immutable sprint start/completion snapshots.
- In-app assignment/comment notifications and saved view/filter preferences.
- Responsive desktop/mobile layouts and native accessible dialogs.

Issue deletion requires project administrator access. Workspace administrators manage workspace memberships and invitations. Project administrators manage project memberships, roles, settings, and sprints. Workspace administrator access does not automatically grant access to every private project.

## Existing data and migration history

The inspected database contained only `users` and `tasks`, using string roles/statuses and JSON-text legacy assignees. Its old mission-control migration had never been applied and described a different schema.

- The initial migration now matches the verified two-table baseline. Its original SQL is preserved in `prisma/legacy/orbital-initial-migration.sql`; the inspected schema is in `prisma/legacy/baseline.prisma`.
- The existing database was baselined using `prisma migrate resolve --applied 20261006110310_init --config prisma7.config.ts`, then the additive migration was deployed.
- Existing users retain membership in a default REDS workspace/project. Task IDs, text, statuses, ordering, timestamps, and legacy initials are preserved. Tags are copied to labels; initials remain unassigned until matched to real users.
- Fresh databases run both migrations normally. Only baseline another existing database after confirming its schema matches; do not blindly run the resolve command against another deployment.
- Historical resolution dates and sprint activity are not fabricated. Reports accumulate history from actual use.

## API and access control

The application uses `/api/work/*`. Every handler validates signed sessions and checks workspace/project membership. Stale issue edits return HTTP 409 instead of overwriting newer changes.

Legacy `/todo/*` and mission-control screens redirect into the new workspace. Legacy task reads are authenticated and membership-scoped; mutations return HTTP 410 to prevent bypassing issue permissions and history. `/api/users` and `/admin/users` require global administrator access.

Attachments are stored in PostgreSQL, capped at 5 MB per file and 20 files per issue. Downloads use attachment disposition rather than inline execution. Object storage can replace database storage if volume grows.

## Verification

```powershell
npx tsc --noEmit
npm run build
npm run test:workflow
```

The build uses Next.js's supported webpack compiler because Turbopack's CSS subprocess failed on this Windows environment.

The workflow suite needs the local app and database. It defaults to `http://localhost:3001`; set `TEST_BASE_URL` for another local port. It refuses non-localhost targets, creates temporary accounts/projects, and removes only its own records afterward. It covers sessions, project isolation, roles, invitations, concurrent issue keys, hierarchy, ordering, stale edits, assignment, comments, files, filters, sprint snapshots, preferences, and membership removal.

Browser verification covered administrator sign-in, preserved tasks, workspace/project creation, issue creation/editing, activity display, and desktop/mobile layouts.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Generate Prisma Client and build production assets |
| `npm run start` | Serve production build |
| `npm run seed` | Create/update the global administrator |
| `npm run test:workflow` | Localhost workflow verification |
| `npm run lint` | ESLint |
| `npx prisma studio --config prisma7.config.ts` | Inspect database records |
