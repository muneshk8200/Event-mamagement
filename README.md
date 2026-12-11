# EventFlow — MERN Event Management & Registration Platform

A clean MERN implementation of the Addon Shareware Private Limited hiring assignment.

## Stack
- MongoDB + Mongoose: document models for organizations, events, ticket categories and registrations.
- Express + Node.js: REST API, validation, authentication and tenant-level authorization.
- React + Vite: responsive organization dashboard and public event registration.
- JWT + bcryptjs: stateless authentication and password hashing.
- Multer: local event/organization image uploads.
- Nodemailer: optional registration confirmation email.
- Tailwind CSS: utility-first UI.

## Implemented scope
- Organization registration, login and current-user endpoint.
- Organization-scoped event CRUD and dashboard statistics.
- Event landing page data (sections, theme and form fields).
- Dynamic public registration form.
- Free ticket categories, capacity checks and registration date limits.
- Publish/unpublish and public event lookup by slug.
- Registration confirmation and participant list/search.
- CSV participant export.
- Basic responsive React screens for authentication, dashboard, event creation, event management and public registration.

The optional platform-owner admin panel, QR tickets, drag-and-drop section ordering, charts and cloud storage are not included in this first working version.

## Project structure
```text
event-platform-mern/
  server/
    src/
      config/       database connection
      controllers/  request handlers
      middleware/   auth, validation, errors, uploads
      models/       Mongoose schemas
      routes/       REST endpoints
      utils/        slug, email, CSV helpers
      app.js
      server.js
    uploads/
    .env.example
    package.json
  client/
    src/
      api/
      components/
      pages/
      App.jsx
      main.jsx
      index.css
    .env.example
    package.json
    vite.config.js
```

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas

## Run locally
### 1. Backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
Set `MONGO_URI`, `JWT_SECRET`, and optionally SMTP values in `server/.env`.

### 2. Frontend
Open another terminal:
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally http://localhost:5173).

## API overview
| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| POST | `/api/auth/register` | No | Create organization |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Current organization |
| GET | `/api/dashboard` | Yes | Dashboard metrics |
| POST | `/api/events` | Yes | Create event |
| GET | `/api/events` | Yes | List own events |
| GET | `/api/events/:id` | Yes | Get own event |
| PATCH | `/api/events/:id` | Yes | Update own event |
| DELETE | `/api/events/:id` | Yes | Delete own event |
| PATCH | `/api/events/:id/publish` | Yes | Publish/unpublish |
| GET | `/api/public/events/:slug` | No | Public event page |
| POST | `/api/public/events/:slug/register` | No | Register participant |
| GET | `/api/events/:id/registrations` | Yes | List participants |
| GET | `/api/events/:id/registrations/export` | Yes | Export CSV |

## Security and assumptions
- Every private event query includes the authenticated `organizationId`; UI hiding is not treated as access control.
- Passwords are hashed with bcryptjs and never returned by API responses.
- Public registration is allowed only for published events whose registration window is open and whose ticket category has capacity.
- Registration data is stored as a `responses` object so custom form fields can be added without changing the schema.
- Registrations are free; no payment gateway is used.
- For production, use HTTPS, a strong random JWT secret, rate limiting, a managed object store for uploads, email provider credentials and MongoDB indexes/monitoring.
- This is an assignment starter. Review and understand the code, test it locally, and make meaningful Git commits. Do not submit code you cannot explain.

## Suggested manual test flow
1. Register an organization.
2. Login and create an event with one ticket category and at least one custom form field.
3. Publish the event.
4. Open `/event/<slug>` in a private/incognito window.
5. Register a participant and confirm the registration ID.
6. Return to the organizer dashboard, open the event and search/export participants.
