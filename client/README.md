# React migration

The React frontend lives in `client/` and uses Vite, React Router, and React Bits–inspired Spotlight Card and reveal interactions.

## Run locally

```sh
cd client
npm install
npm run dev
```

Open <http://localhost:5173>. Start the Express server separately with `npm start` (or `node index.js`). Set `MONGODB_URI` and `ADMIN_API_TOKEN` on the server before starting. Vite proxies `/api/*` to `http://localhost:5000`.

## Project APIs

Read-only:
- `GET /api/projects?limit=20` and `GET /api/projects/:id` — major projects.
- `GET /api/assignments?limit=20` and `GET /api/assignments/:id` — assignments.

Admin write APIs require the server-side `ADMIN_API_TOKEN` in the `x-admin-token` header:
- `POST /api/projects` and `POST /api/assignments` — create with multipart fields (`name`, `description`, `liveDemo`, `githubLink`, comma-separated `technologies`, optional `image`).
- `PUT /api/projects/:id` and `PUT /api/assignments/:id` — update with the same multipart fields.
- `DELETE /api/projects/:id` and `DELETE /api/assignments/:id` — delete.

The React management screens are `/admin/projects` and `/admin/assignments`. The token is held in `sessionStorage` only for the current browser session and is never stored in the repository. Configure a long, unique secret server-side, use HTTPS in deployment, and avoid sharing admin sessions. Authentication here is a shared-token gate; use a proper user identity provider if multiple administrators or stronger access control are required.

## Server environment

- `MONGODB_URI` — MongoDB connection string (required for database routes).
- `ADMIN_API_TOKEN` — secret required for all project create/update/delete endpoints.
- `MAIL_USER`, `MAIL_APP_PASSWORD` — optional Gmail SMTP credentials for the existing contact form.
- `MAIL_TO` — optional recipient address; defaults to `MAIL_USER`.

Rotate any credentials that were previously committed in `index.js`; do not put server secrets in the React client or commit them to the repository.
