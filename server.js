require("dotenv").config();

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { URL } = require("node:url");

const publicDirectory = path.join(__dirname, "public");
const staticRoutes = {
  "/": "index.html",
  "/index.html": "index.html",
  "/about": "about.html",
  "/about.html": "about.html",
  "/dashboard": "dashboard.html",
  "/dashboard.html": "dashboard.html",
};

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

function sendJson(response, statusCode, value) {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(value));
}

function sendError(response, statusCode, message) {
  sendJson(response, statusCode, { error: message });
}

function getSupabaseConfig() {
  return {
    url: process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
    key:
      process.env.SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}

function supabaseHeaders(key) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
}

function requireSupabase(response) {
  const config = getSupabaseConfig();

  if (!config.url || !config.key) {
    sendError(
      response,
      503,
      "Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY.",
    );
    return false;
  }
  return config;
}

async function getWorkouts(response) {
  const config = requireSupabase(response);
  if (!config) return;

  const url = `${config.url}/rest/v1/workouts?select=*&order=date.desc`;
  const result = await fetch(url, { headers: supabaseHeaders(config.key) });
  const body = await result.json();

  if (!result.ok) {
    sendError(response, 502, "Supabase could not retrieve workouts.");
    return;
  }

  sendJson(response, 200, body);
}

async function readJson(request) {
  let raw = "";

  for await (const chunk of request) {
    raw += chunk;
    if (raw.length > 100_000) {
      throw new Error("Request body is too large.");
    }
  }

  return JSON.parse(raw || "{}");
}

function validateWorkout(workout) {
  const required = ["exercise", "category", "duration", "calories", "date"];
  if (required.some((field) => workout[field] === undefined || workout[field] === "")) {
    return false;
  }

  return (
    typeof workout.exercise === "string" &&
    typeof workout.category === "string" &&
    Number.isFinite(Number(workout.duration)) &&
    Number(workout.duration) > 0 &&
    Number.isFinite(Number(workout.calories)) &&
    Number(workout.calories) >= 0 &&
    /^\d{4}-\d{2}-\d{2}$/.test(workout.date)
  );
}

async function createWorkout(request, response) {
  const config = requireSupabase(response);
  if (!config) return;

  let workout;
  try {
    workout = await readJson(request);
  } catch {
    sendError(response, 400, "The request body must be valid JSON.");
    return;
  }

  if (!validateWorkout(workout)) {
    sendError(response, 400, "The workout fields are invalid.");
    return;
  }

  const url = `${config.url}/rest/v1/workouts`;
  const result = await fetch(url, {
    method: "POST",
    headers: {
      ...supabaseHeaders(config.key),
      Prefer: "return=representation",
    },
    body: JSON.stringify({
      exercise: workout.exercise.trim(),
      category: workout.category,
      duration: Number(workout.duration),
      calories: Number(workout.calories),
      date: workout.date,
      notes: typeof workout.notes === "string" ? workout.notes.trim() : "",
    }),
  });
  const body = await result.json();

  if (!result.ok) {
    sendError(response, 502, "Supabase could not save the workout.");
    return;
  }

  sendJson(response, 201, body[0]);
}

async function getExercises(response) {
  const result = await fetch(
    "https://wger.de/api/v2/exerciseinfo/?limit=20&language=2",
  );
  const body = await result.json();

  if (!result.ok) {
    sendError(response, 502, "The exercise provider is unavailable.");
    return;
  }

  const exercises = (body.results || []).map((item) => ({
    id: item.id,
    name: item.name || "Unnamed exercise",
    category: item.category?.name || "Other",
  }));

  sendJson(response, 200, exercises);
}

function serveStatic(request, response, pathname) {
  const requestedFile = staticRoutes[pathname] || pathname.slice(1);
  const filePath = path.resolve(publicDirectory, requestedFile);

  if (!filePath.startsWith(`${publicDirectory}${path.sep}`)) {
    sendError(response, 403, "Forbidden.");
    return;
  }

  fs.readFile(filePath, (error, contents) => {
    if (error) {
      sendError(response, 404, "Page not found.");
      return;
    }

    response.writeHead(200, {
      "Content-Type": contentTypes[path.extname(filePath)] || "application/octet-stream",
    });
    response.end(contents);
  });
}

async function requestHandler(request, response) {
  const url = new URL(request.url, "http://localhost");

  try {
    if (url.pathname === "/api/workouts" && request.method === "GET") {
      await getWorkouts(response);
      return;
    }

    if (url.pathname === "/api/workouts" && request.method === "POST") {
      await createWorkout(request, response);
      return;
    }

    if (url.pathname === "/api/exercises" && request.method === "GET") {
      await getExercises(response);
      return;
    }

    if (url.pathname.startsWith("/api/")) {
      sendError(response, 405, "Method not allowed.");
      return;
    }

    if (request.method === "GET" || request.method === "HEAD") {
      serveStatic(request, response, url.pathname);
      return;
    }

    sendError(response, 405, "Method not allowed.");
  } catch {
    sendError(response, 500, "The server encountered an unexpected error.");
  }
}

function createServer() {
  return http.createServer(requestHandler);
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, () => {
    console.log(`Fitness dashboard running at http://localhost:${port}`);
  });
}

module.exports = requestHandler;
module.exports.createServer = createServer;
