# Eventra — Setup & Usage Guide

This document explains how to install, configure, run, and use the Eventra event-management
platform. For product details, features, schema and assumptions, see [`README.md`](./README.md).

---

## 1. What you are running

Eventra is a full-stack app made of two parts:

| Part | Folder | Stack | Default URL |
|---|---|---|---|
| API server | `server/` | Node.js + Express + MongoDB (Mongoose) | http://localhost:5000 |
| Web client | `client/` | React 18 + Vite + Tailwind CSS | http://localhost:5173 |

In development the client proxies `/api` and `/uploads` to the API, so you only open
`http://localhost:5173`.

The app is **zero-config by default**:

- No MongoDB installed? The API starts an embedded MongoDB with data persisted to `server/data/db`.
- No Cloudinary? Uploaded images are stored on local disk in `server/uploads/`.
- No SMTP? Confirmation emails are printed to the server console instead of being sent.

You can switch each of these to a real external service via `.env` (see section 6).

---

## 2. Prerequisites

- **Node.js 18 or newer** (tested on Node 24) and npm.
- A modern browser (Chrome, Firefox, Edge, Safari).
- No database, cloud account, or SMTP account is required to run locally.
- Internet access is only needed the first time the embedded MongoDB binary is downloaded
  (~80 MB), if you do not configure an external `MONGODB_URI`.

Check your versions:

```bash
node -v
npm -v
```

---

## 3. Quick start (fastest path)

From the project root:

```bash
# 1. Install dependencies for both apps
npm --prefix server install
npm --prefix client install

# 2. Create your local environment file
cp .env.example .env

# 3. Start the API (terminal 1)
npm --prefix server run dev

# 4. Start the web client (terminal 2)
npm --prefix client run dev
```

Open **http://localhost:5173**.

On the first API start the database is seeded automatically with:

- an organization account,
- a platform admin account,
- a fully built sample event at **http://localhost:5173/event/techfest-2027**.

### Demo credentials

| Role | Email | Password |
|---|---|---|
| Organization | `demo@eventra.app` | `Demo@12345` |
| Platform admin | `admin@eventra.app` | `Admin@12345` |

You can also register a brand-new organization from `/register`.

---

## 4. Step-by-step installation

If you prefer explicit steps (or the quick start above failed):

### 4.1 Install server dependencies

```bash
cd server
npm install
```

### 4.2 Install client dependencies

```bash
cd ../client
npm install
```

### 4.3 Configure environment

```bash
cd ..
cp .env.example .env
```

Open `.env` and adjust if needed. With everything left blank/default the app uses the
zero-config fallbacks. At minimum, set a strong `JWT_SECRET` for anything beyond local play.

### 4.4 Start the API

```bash
cd server
npm run dev      # auto-restarts on file changes
# or, for a plain run:
npm start
```

You should see:

```
MongoDB connected (embedded server, data persisted to ./data/db)
Seed complete.
  Admin  -> admin@eventra.app / Admin@12345
  Org    -> demo@eventra.app / Demo@12345
  Public -> /event/techfest-2027

API listening on http://localhost:5000
```

### 4.5 Start the client

In a second terminal:

```bash
cd client
npm run dev
```

Vite prints a local URL (usually `http://localhost:5173`). Open it.

---

## 5. Everyday commands

Run these from the project root.

| Task | Command |
|---|---|
| Start API in watch mode | `npm --prefix server run dev` |
| Start API normally | `npm --prefix server start` |
| Start web client | `npm --prefix client run dev` |
| Build client for production | `npm --prefix client run build` |
| Preview production build | `npm --prefix client run preview` |
| Seed / reset demo data | `npm --prefix server run seed` |
| Health check | `curl http://localhost:5000/api/health` |

> **Resetting the demo data:** stop the API first (the embedded database locks its files),
> run `npm --prefix server run seed`, then start the API again. Seeding deletes and recreates
> all users, events and registrations.

> **Manual start without watch mode** is recommended when seeding: `npm --prefix server start`.

---

## 6. Environment variables (`.env`)

`cp .env.example .env` from the project root. The server loads `.env` from the project root.

| Variable | Default / blank behavior | Purpose |
|---|---|---|
| `PORT` | `5000` | API port |
| `NODE_ENV` | `development` | Environment mode |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated; also base URL used in emailed ticket links |
| `JWT_SECRET` | dev fallback | **Set this in production.** Signs auth tokens |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `MONGODB_URI` | blank → embedded MongoDB | External MongoDB connection string (e.g. Atlas) |
| `SEED_ON_START` | `true` | Seed demo data when the DB is empty |
| `SMTP_HOST` | blank → log email | Mail server host |
| `SMTP_PORT` | `587` | Mail server port |
| `SMTP_SECURE` | `false` | `true` for port 465 / TLS |
| `SMTP_USER` / `SMTP_PASS` | blank | SMTP credentials |
| `MAIL_FROM` | `Eventra <no-reply@eventra.app>` | Sender address |
| `CLOUDINARY_CLOUD_NAME` | blank → local disk | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | blank | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | blank | Cloudinary API secret |

### Client-side variable (optional)

Create `client/.env` if you want the client to call an API on a different origin (e.g. a deployed API):

```bash
VITE_API_URL=https://your-api.onrender.com/api
```

If unset, the client uses `/api` and relies on the Vite dev proxy / same-origin deployment.

### Using external services

- **MongoDB Atlas:** put the connection string in `MONGODB_URI`. Remove `server/data/` if you like;
  it is only used by the embedded server.
- **Cloudinary:** set all three `CLOUDINARY_*` values. New uploads return CDN URLs.
- **SMTP (Gmail, Resend, SendGrid, Mailtrap…):** set the `SMTP_*` values and `MAIL_FROM`.
  If they are blank, confirmation emails are logged to the API console.

After editing `.env`, restart the API.

---

## 7. Using the app

### 7.1 Organization flow (the main journey)

1. **Sign up** at `/register` with organization name, email, phone, password, optional logo and
   description → you land on your dashboard.
2. **Dashboard** (`/app`) shows total/active events, total registrations, upcoming and past events,
   recent registrations, and a **Create event** button.
3. **Create an event** (`/app/events/new`) in three steps:
   - *Basic details*: name, category, date, start/end time, description, online/offline, venue or
     online link, organizer and contact info.
   - *Media & extras*: banner, logo, gallery images, promotional video URL.
   - *Tickets & capacity*: one or more ticket categories with quantities, max registrations, and
     registration open/close dates.
4. You are taken to the **event management** page with tabs:
   - **Overview** — edit all event details and media.
   - **Landing page** — build the public page: template, hero, theme colors/font/background,
     and sections (About, Highlights, Schedule, Speakers, Sponsors, Venue, FAQs, Contact, Custom).
     Add, edit, hide, remove and reorder sections; a **live preview** is on the right.
   - **Registration form** — add/remove fields, choose types (short/long text, email, phone,
     number, dropdown, radio, checkbox, date, file), mark required, set options and validations.
     A form preview updates live.
   - **Tickets** — edit categories, quantities, max registrations and registration window; see
     sold/remaining counts.
   - **Participants** — stats and chart, search by name/email/phone/ID, filter by category and date,
     open full participant details, and **export CSV**.
   - **Settings** — publish, unpublish, close registrations, cancel, copy the public link, and
     delete the event.
5. **Publish** the event (Settings). The public page becomes available at
   `http://localhost:5173/event/<readable-slug>`.

### 7.2 Visitor flow

1. Open the public link (no login required).
2. Read the landing page, choose a ticket category (remaining seats are shown), fill the dynamic
   registration form. Required fields, email and phone are validated on the client and the server.
3. Submit → a confirmation/ticket page opens with a unique registration ID and a **QR code**.
4. A confirmation email is sent (or logged to the API console if SMTP is not configured).
   Visitors can print/download the ticket from the confirmation page.

Registrations close automatically when the event-level limit or all seats are reached, or when the
registration end date passes. Organizers can also close them manually.

### 7.3 Admin flow (bonus)

1. Log in with an admin account at `/login` (you are routed to `/admin`).
2. View platform totals (organizations, events, published events, registrations).
3. **Organizations** tab: see every organization and its event count; activate or deactivate accounts.
   Deactivated organizations cannot log in, and their public events are hidden.
4. **Events** tab: see all events; open a published page, take down/restore an event, or delete it.

---

## 8. Project structure

```
.
├── client/                     React + Vite + Tailwind front end
│   └── src/
│       ├── pages/              Home, Login, Register, Dashboard, Events, CreateEvent,
│       │                       PublicEvent, TicketPage, Admin, OrgSettings
│       ├── pages/event/        EventManage + Overview/Landing/Form/Tickets/Participants/Settings
│       ├── components/         Layout, UI kit, ImageUpload, LandingRenderer
│       ├── context/            AuthContext
│       └── lib/                axios client, formatters
├── server/                     Express + Mongoose API
│   └── src/
│       ├── models/             User, Event, Registration
│       ├── controllers/        auth, event, dashboard, admin, upload
│       ├── routes/             REST endpoints
│       ├── middleware/         auth, upload, errors
│       ├── utils/              helpers, defaults, mailer
│       └── seed/               demo data
├── server/data/                Embedded MongoDB data (auto-created, gitignored)
├── server/uploads/             Local image uploads (auto-created, gitignored)
├── .env.example                Environment template
├── README.md                   Product/architecture documentation
└── setup.md                    This guide
```

---

## 9. API reference (quick)

Base path: `/api`. Interactive docs are not included; use these endpoints with an
`Authorization: Bearer <token>` header where marked *auth*.

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/auth/register` | — | Create organization |
| POST | `/auth/login` | — | Login (org or admin) |
| GET | `/auth/me` | auth | Current user |
| PUT | `/auth/profile` | auth | Update profile |
| PUT | `/auth/password` | auth | Change password |
| GET | `/dashboard` | org | Dashboard aggregates |
| GET/POST | `/events` | org | List/create events |
| GET/PUT/DELETE | `/events/:id` | org | Manage one event |
| PUT | `/events/:id/landing` | org | Save landing page |
| PUT | `/events/:id/form` | org | Save form schema |
| PUT | `/events/:id/tickets` | org | Save tickets/capacity |
| PATCH | `/events/:id/status` | org | Publish/unpublish/close/cancel |
| GET | `/events/:id/stats` | org | Event statistics |
| GET | `/events/:id/participants` | org | List participants |
| GET | `/events/:id/participants/export` | org | CSV export |
| GET | `/public/events/:slug` | — | Public event |
| POST | `/public/events/:slug/register` | — | Register |
| GET | `/public/tickets/:registrationId` | — | Ticket + QR |
| POST | `/upload` | auth | Upload image |
| GET | `/admin/stats` | admin | Platform totals |
| GET | `/admin/organizations` | admin | List orgs |
| PATCH | `/admin/organizations/:id` | admin | Activate/deactivate |
| GET | `/admin/events` | admin | List all events |
| PATCH | `/admin/events/:id` | admin | Take down/restore |
| DELETE | `/admin/events/:id` | admin | Delete event |

---

## 10. Deployment

### Client → Vercel

1. Import the repository in Vercel.
2. Set **Root Directory** to `client`.
3. Build command `npm run build`, output directory `dist`.
4. Add environment variable `VITE_API_URL=https://<your-api>.onrender.com/api`.
5. Redeploy.

### API → Render

1. Create a **Web Service** from the repository.
2. Set **Root Directory** to `server`.
3. Build command `npm install`, start command `npm start`.
4. Set environment variables: `MONGODB_URI` (MongoDB Atlas), `JWT_SECRET`, `CLIENT_URL`
   (your Vercel URL), and optionally the SMTP/Cloudinary variables.
5. Deploy. Confirm `https://<your-api>.onrender.com/api/health` returns `{"status":"ok",...}`.

> The embedded MongoDB fallback is intended for local development. Always set `MONGODB_URI`
> in production. Local disk uploads on ephemeral hosts are temporary — use Cloudinary in production.

---

## 11. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `EADDRINUSE` for port 5000 or 5173 | Another process is using the port. Stop it, or set `PORT` in `.env` / pass `--port` to Vite. |
| API hangs or errors on first embedded-Mongo start | The binary download needs internet once. Alternatively set `MONGODB_URI`. |
| Seeding fails with a lock/`EBUSY` error | Stop the API before running `npm --prefix server run seed`, then start it again. |
| Client shows network errors / 404 on `/api` | The API is not running, or the client is not using the Vite proxy. Start the API and open the client via `http://localhost:5173` (not the built file directly). |
| Images upload but do not display in production | Local disk is ephemeral / on a different host. Configure Cloudinary, or ensure the client reaches `/uploads` on the API host. |
| Emails are not received | SMTP is not configured; check the API console for the logged email, or set the `SMTP_*` variables. |
| Login returns 403 "deactivated" | An admin deactivated the organization. Re-activate it from the admin panel. |
| Public event returns 404 | The event is a draft, unpublished, cancelled, taken down, or its organization is deactivated. Publish it from event **Settings**. |
| Cannot publish an event | Publishing requires at least one ticket category and one registration field (see the readiness checklist in **Settings**). |

---

## 12. Security & data notes

- Passwords are hashed with bcrypt; never stored in plain text.
- Authentication uses JWT. All organization data access is filtered by the owning organization
  **on the server**, not just hidden in the UI. Admin routes require the `admin` role.
- Inputs are validated on both client and server (including required fields, email/phone formats,
  option membership and min/max rules).
- `.env` is gitignored. Only `.env.example` (no secrets) is committed. Never commit real keys.
- Auth and public registration endpoints are rate-limited.
- Registration IDs are random and unguessable; ticket lookup exposes only that registration.
- The embedded MongoDB, local uploads and console email are conveniences for local review — use
  a real database, storage provider and SMTP in production.

---

## 13. Assumptions

See the **Assumptions** section of [`README.md`](./README.md) for the full list. Key points:

- Events are free; no payment gateway is implemented.
- One organization account owns its events; one admin role manages the platform.
- Full Name, Email and Phone are seeded as locked core fields so participant search/export always
  has identifiers; all other fields can be added/removed freely.
- Duplicate emails are rejected per event.
- File-upload fields are accepted as URL/text values rather than binary uploads.
