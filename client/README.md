# React migration

The React frontend lives in `client/` and uses Vite, React Router, and React Bits–inspired Spotlight Card and reveal interactions. The Express/EJS UI is retained for legacy admin form routes while those workflows are migrated.

## Run locally

```sh
cd client
npm install
npm run dev
```

Open <http://localhost:5173>. Start the Express API separately from the repository root with `npm start` (or `node index.js`). Set `MONGODB_URI` in the server environment before starting it. Vite proxies `/api/*` requests to `http://localhost:5000`.

## Project APIs

- `GET /api/projects?limit=20` — list major projects (maximum limit: 100).
- `GET /api/projects/:id` — retrieve one major project.
- `GET /api/assignments?limit=20` — list assignments (maximum limit: 100).
- `GET /api/assignments/:id` — retrieve one assignment.

These are public, read-only endpoints for the React project pages. Existing EJS admin CRUD routes remain in place; there are no new write APIs in this change.

## Server environment

- `MONGODB_URI` — MongoDB connection string (required for database routes).
- `MAIL_USER`, `MAIL_APP_PASSWORD` — optional Gmail SMTP credentials for the existing contact form.
- `MAIL_TO` — optional recipient address; defaults to `MAIL_USER`.

Rotate any credentials that were previously committed in `index.js`; do not put server secrets in the React client or commit them to the repository.
