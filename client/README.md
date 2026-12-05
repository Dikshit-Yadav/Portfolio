# React migration

The new React frontend lives in `client/`; the existing Express/EJS application remains available while its server-side features are migrated. The React page uses reusable, React Bits–inspired `SpotlightCard` and scroll-reveal effects, with responsive layouts and reduced-motion support.

## Run the React frontend

```sh
cd client
npm install
npm run dev
```

Open <http://localhost:5173>. To build a static production bundle, run `npm run build`; Vite writes it to the repository's `dist/` directory. `npm run preview` serves that build locally.

The navigation's Projects and About links currently point to the existing Express routes. When developing the React app, those routes are proxied to `http://localhost:5000`; start the legacy app separately with `npm start` from the repository root. This is an incremental migration: project administration and EJS routes are not yet React/API implementations.

## Important security note

The existing `index.js` contains database and email credentials in source code. Treat them as exposed: rotate/revoke them immediately and move secrets into environment variables before deploying. Do not copy those credentials into the React app; browser code is public.
