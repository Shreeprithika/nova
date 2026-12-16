# Nova Institute of Technology — Education Website

A complete, responsive institute website with three experiences:

1. **Public site** — home, courses, course details, leaderboard, about, faculty, gallery, contact, smart search.
2. **Student portal** — dashboard (progress, marks, attendance, certificates, notifications) and a 3-step course application.
3. **Admin panel** — admissions, students, leaderboard, courses, faculty, gallery, home/about content, messages, notifications, users, settings and an activity log.

---

## Tech stack

| Part | Choice |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS 3, React Router 6, Lucide icons |
| Backend | Node.js, Express 4, REST API |
| Auth | JWT in an http-only cookie, bcrypt password hashes |
| Uploads | Multer (images + PDF), stored in `server/uploads` |
| Data | JSON document store with atomic writes (`server/data/db.json`) |
| Mail | Local mail log + database copy (no SMTP needed) |

> **Database note:** the data layer is a JSON file store so the project runs with no database server. Collections mirror SQL/Mongo tables and live behind `server/store.js`, so you can replace it with MySQL or MongoDB without touching the routes. See “Moving to MySQL or MongoDB” below.

---

## Quick start

Requires Node.js 18+.

```bash
npm install                 # backend dependencies
npm --prefix client install # frontend dependencies

npm run dev                 # API on :4000, web on :3000
```

Open <http://localhost:3000>.

The database is created and seeded automatically on the first API request.

Production build:

```bash
npm run build   # builds client/dist
npm start       # Express serves the API + built site on :4000
```

Reset the demo data:

```bash
npm run seed
```

---

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@nova.edu` | `Admin@123` |
| Second admin | `nadia@nova.edu` | `Admin@123` |
| Student | `student@nova.edu` | `Student@123` |
| Other students | e.g. `sofia.martinez@nova.edu` | `Student@123` |

All seeded student accounts use the password `Student@123`.

---

## Folder structure

```
.
├── package.json                 # backend scripts + dependencies
├── README.md
├── server
│   ├── index.js                 # Express app, static files, error handling
│   ├── store.js                 # JSON store, atomic save, activity log
│   ├── seed.js                  # demo data (courses, faculty, students, …)
│   ├── auth.js                  # JWT, cookies, bcrypt, mail log
│   ├── upload.js                # Multer config
│   ├── utils.js                 # leaderboard, search (fuzzy), stats, CSV
│   ├── routes
│   │   ├── authRoutes.js        # signup, login, logout, forgot/reset password
│   │   ├── publicRoutes.js      # home, courses, faculty, gallery, search…
│   │   ├── studentRoutes.js     # dashboard, applications, profile, certificates
│   │   └── adminRoutes.js       # admin CRUD, approvals, stats, export
│   ├── data/                    # db.json + mail.log (created at runtime)
│   └── uploads/                 # uploaded files (created at runtime)
└── client
    ├── index.html
    ├── tailwind.config.js
    ├── public/img/              # hero, campus, faculty images
    └── src
        ├── App.jsx              # all routes
        ├── index.css            # theme + component classes
        ├── context/AuthContext.jsx
        ├── lib/                 # api client, formatters
        ├── components           # navbar, footer, hero, cards, charts, ui kit
        │   └── admin            # AdminLayout, generic CrudPage
        └── pages
            ├── admin            # 14 admin screens
            ├── student          # dashboard + application form
            └── *.jsx            # public + auth pages
```

---

## Feature summary

### Public
- Auto-sliding hero (3 slides), introductory mission/vision block, animated counters.
- Featured course carousel, top 3 students, testimonial slider, announcement ticker and list.
- Course catalogue with category, mode, duration and fee filters plus 5 sort options.
- Course detail: syllabus accordion, eligibility, schedule, faculty card, FAQ, apply card with live seat count.
- Leaderboard: rank table, podium for the top 3, filter by course and month, name search.
- Faculty directory with department chips and full profile modal.
- Gallery with category filters, lazy loading, image/video lightbox and keyboard navigation.
- Contact form saved to the database, address/phone/hours and an embedded Google Map.
- Smart search in the header: live suggestions grouped by courses, faculty, gallery and announcements, tolerant of small spelling mistakes (Levenshtein distance).

### Student (login required)
- Profile card with register number, enrolled courses, badges and rank.
- Enrolled courses with progress and attendance bars.
- Application status timeline with admin remarks.
- Marks table, certificates with a printable certificate page, notifications with “mark all read”.
- 3-step application form: autofill from profile, live validation, photo/document upload, declaration, confirmation with application ID and email record.

### Admin (secure login required)
- Overview with total students/courses/pending applications/messages, enrollments-per-month bar chart, per-course bars, status donut, recent applications, messages and activity.
- Home page management: slides, announcements, testimonials, intro/highlights.
- Course, faculty and gallery CRUD with image upload, publish toggles and JSON editors for syllabus/FAQs.
- Applications: filters, full detail view, documents, approve/reject with remarks, CSV and printable PDF export.
- Students: edit account, deactivate, update marks/progress/attendance, issue and revoke certificates.
- Leaderboard: add scores, assign badges, pick 3 featured students, recalculate ranks.
- About page editor, contact inbox with email replies, notifications to all students or one course.
- Users & roles (create admins, reset passwords, disable accounts), site settings, activity log.

---

## REST API overview

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout` | Public |
| GET | `/api/auth/me` | Logged in |
| POST | `/api/auth/forgot-password`, `/api/auth/reset-password` | Public |
| GET | `/api/home`, `/api/courses`, `/api/courses/:slug` | Public |
| GET | `/api/leaderboard`, `/api/faculty`, `/api/gallery`, `/api/about`, `/api/search` | Public |
| POST | `/api/contact` | Public |
| GET | `/api/student/dashboard`, `/api/student/applications` | Student |
| POST | `/api/student/applications` (multipart) | Student |
| PUT | `/api/student/profile` | Student |
| GET | `/api/student/certificates/:id` | Student |
| GET | `/api/admin/stats`, `/api/admin/activity` | Admin |
| CRUD | `/api/admin/courses`, `/faculty`, `/gallery`, `/slides`, `/testimonials`, `/announcements` | Admin |
| GET/PUT | `/api/admin/applications`, `/applications/:id/status`, `/applications/export` | Admin |
| GET/PUT | `/api/admin/students`, `/students/:id/academics`, `/students/:id/certificates` | Admin |
| GET/PUT | `/api/admin/leaderboard`, `/:userId/score`, `/:userId/badges`, `/featured`, `/recalculate` | Admin |
| GET/PUT/POST/DELETE | `/api/admin/messages`, `/notifications`, `/users`, `/settings` | Admin |
| POST | `/api/admin/upload` | Admin |

Admin routes reject missing sessions with `401` and non-admin sessions with `403`. The client redirects to `/admin/login`.

---

## Email

No SMTP server is configured. `sendMail()` in `server/auth.js` writes each message to:

- `server/data/mail.log`
- the `mails` collection in `db.json`

This covers welcome mail, application confirmation, status changes, contact replies and password resets. The forgot-password screen shows the reset link in the UI for testing. To send real email, add an SMTP client (for example Nodemailer) inside `sendMail()` and set the provider credentials as environment variables.

---

## Security notes

- Passwords are hashed with bcrypt (cost 10) and never returned by the API.
- Sessions use a signed JWT in an `httpOnly`, `sameSite=lax` cookie with a 7-day lifetime.
- Password reset tokens are random, single-use and expire after 30 minutes.
- Server-side validation mirrors the client for sign-up, login, applications and contact messages.
- Uploads are limited to 8 MB and to JPG/PNG/WebP/GIF/PDF.
- Admin actions are recorded in the activity log.

Before production:

1. Set `JWT_SECRET` to a long random value. The server falls back to a development secret.
2. Run behind HTTPS so `secure` cookies are enabled (`NODE_ENV=production`).
3. Add rate limiting (for example `express-rate-limit`) to `/api/auth/*` and `/api/contact`.
4. Connect real SMTP and a persistent database.

Environment variables:

```
PORT=4000
JWT_SECRET=replace-with-a-long-random-string
NODE_ENV=production
```

---

## Moving to MySQL or MongoDB

Everything reads and writes through `getDb()` and `save()` in `server/store.js`. Replace those two functions with your driver:

- **MongoDB:** create collections named `users`, `courses`, `applications`, `faculty`, `gallery`, `messages`, `announcements`, `testimonials`, `slides`, `notifications`, `activities`, `settings`, `intro`, `about`, `leaderboard`. Return the hydrated document from `getDb()`.
- **MySQL:** create matching tables; load the related rows into the same object shape.

The route handlers and the React client need no changes.

---

## Accessibility and performance

- Skip-to-content link, focus rings, labelled form fields, `aria` attributes on dialogs, carousels and progress bars.
- Alt text on content images, decorative images marked `aria-hidden`.
- Mobile-first layout, 44px minimum tap targets, responsive tables that become cards on phones.
- Lazy-loaded images, a single CSS bundle, and reduced-motion support via `prefers-reduced-motion`.
