# Bottle List

Bottle List is a glass-green shelf for supplement names a person already takes. Each day they mark a name **taken** or **skipped**. There is no amount field.

The only advice line is: ask your clinician or pharmacist before changing this list.

**Not a product guide.** This desk does not suggest a product, an amount, or a schedule.

`listEnabled` controls the job. When the flag is on, `BOTTLE_DAY` counts taken, skipped, and still-open names for one person on one day, writes a notice, and leaves marks unchanged. When the flag is off, the job records a skip and does not write a notice.

Staff can run the office. Staff cannot edit roles and cannot delete accounts. Those two permissions stay with admins.

Website: https://imrandev.bd

## Features

- **Name list.** Each bottle is a name, a place, and a short note. Active names appear on the day board.
- **Day marks.** Taken and skipped are the only marks. One mark per name per day.
- **Week and calendar.** See a week as a grid or a month as glass tiles. Open a day to change marks.
- **Name cards.** Print the names and places. The cards do not include an amount.
- **CSV.** Download your marks or your name list. The office can download every shelf.
- **Roles.** Admin, staff, and member. Role edits and account deletion are admin-only.
- **BOTTLE_DAY.** A job counts taken, skipped, and still-open names for one person on one day.
- **listEnabled.** When the flag is off, the job records a skip and leaves marks unchanged.

## Stack

Next.js 15, TypeScript, Tailwind CSS, Prisma, SQLite, bcryptjs, and jose. Roles and a Job table are included. The only job type is `BOTTLE_DAY`.

## Setup

```bash
cd apps/supplement-log-agent
npm install
npx prisma migrate dev
npm run db:seed
npm run build
npm run jobs
```

`npm run jobs` processes due `BOTTLE_DAY` rows from the command line. The office jobs page can do the same.

## Logins

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@bottlelist.test | Admin12345! |
| Staff | staff@bottlelist.test | Staff12345! |
| Member | user@bottlelist.test | User12345! |

The seed creates two bottles on the member shelf: Vitamin D and Fish oil. They are names already on that demo shelf, not a suggestion to start either one.

## Pages

Public: `/`, `/about`, `/features`, `/pricing`, `/blog`, `/blog/[slug]`, `/contact`, `/privacy`, `/terms`, `/login`, `/register`, `/faq`, `/how-it-works`, `/disclaimer`, `/shelf`, `/marks`, `/glass`, `/accessibility`, `/server-error`.

Desk: `/dashboard`, `/today`, `/day`, `/bottles`, `/bottles/new`, `/bottles/[id]`, `/bottles/[id]/edit`, `/week`, `/calendar`, `/skipped`, `/history`, `/labels`, `/export`, `/guide`, `/notifications`, `/profile`, `/settings`.

Office: `/admin`, `/admin/bottles`, `/admin/bottles/new`, `/admin/bottles/[id]`, `/admin/bottles/[id]/edit`, `/admin/marks`, `/admin/users`, `/admin/users/new`, `/admin/users/[id]`, `/admin/roles`, `/admin/roles/[id]`, `/admin/permissions`, `/admin/jobs`, `/admin/jobs/[id]`, `/admin/audit`, `/admin/settings`, `/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]`, `/admin/contacts`, `/admin/contacts/[id]`, `/admin/notifications`, `/admin/testimonials`, `/admin/pricing`, `/admin/media`, `/admin/export`.

Also `/forbidden` and CSV at `/api/marks/export` and `/api/bottles/export`. There is no `/500` route.

## Contact

Imran Ahmed  
Email: me@imrandev.bd  
GitHub: https://github.com/imranbru99
