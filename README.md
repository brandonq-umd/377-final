# CraftFit

CraftFit is a Minecraft-inspired fitness activity dashboard built with Node.js.
It lets users log workouts, view activity charts and a calendar, and explore
exercise ideas from an external provider.

## Target browsers and devices

CraftFit targets current desktop and mobile versions of Chrome, Edge, Firefox,
and Safari. The layout is responsive for phone, tablet, and desktop screens.

## Developer Manual

### Install

1. Install Node.js 18 or newer.
2. Run `npm install` from the repository root.
3. Copy `.env.example` to `.env` and provide your Supabase project URL and anon
   key. Keep `.env.example` as the safe template; never commit `.env`.
   Existing `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` values are also accepted.
4. Create a `workouts` table in Supabase with `exercise`, `category`, `duration`,
   `calories`, `date`, and `notes` columns.

### Run locally

```sh
npm start
```

The server automatically reads the local `.env` file.

Open `http://localhost:3000`.

### Run tests

```sh
npm test
```

### API endpoints

- `GET /api/workouts` — retrieves workouts from Supabase.
- `POST /api/workouts` — validates and inserts one workout into Supabase.
- `GET /api/exercises` — retrieves exercise ideas from Wger through the server.

See [docs/api.md](docs/api.md) for request, response, and error details.

### Known limitations

- Supabase credentials and the `workouts` table must be configured manually.
- The Wger provider can be unavailable or change its response shape.
- The prototype does not include authentication or per-user workout isolation.
- FullCalendar and Chart.js are loaded from CDNs, so they require internet access.

### Future roadmap

- Add authentication and user-specific workout history.
- Add workout editing and deletion.
- Add filters, goals, and streak tracking.
- Replace CDN libraries with packaged dependencies.
- Add automated API integration tests with a test Supabase project.
