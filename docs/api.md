# Server API

All browser API calls use the same origin. Credentials are kept on the Node.js
server.

## `GET /api/workouts`

Retrieves the `workouts` table from Supabase ordered by date descending.

- Query parameters: none
- Response: a JSON array of workout objects
- Errors:
  - `503` when Supabase environment variables are missing
  - `502` when Supabase rejects the request

## `POST /api/workouts`

Creates one workout in Supabase.

Request body:

```json
{
  "exercise": "Morning run",
  "category": "Cardio",
  "duration": 30,
  "calories": 250,
  "date": "2026-12-17",
  "notes": "Easy pace"
}
```

- Response: `201` with the inserted workout object
- Errors:
  - `400` for invalid JSON or invalid fields
  - `503` when Supabase environment variables are missing
  - `502` when Supabase rejects the request

## `GET /api/exercises`

Retrieves exercise ideas from Wger through the Node.js server.

- Query parameters: none
- Response: a JSON array of `{ id, name, category }` objects
- Errors:
  - `502` when Wger is unavailable or returns an error
