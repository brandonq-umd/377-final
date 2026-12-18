const test = require("node:test");
const assert = require("node:assert/strict");
const { createServer } = require("./server");

async function withServer(callback) {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();

  try {
    await callback(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
}

test("serves the home page", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/`);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /CraftFit/);
  });
});

test("returns an explicit error when Supabase is not configured", async () => {
  const names = [
    "SUPABASE_URL",
    "SUPABASE_ANON_KEY",
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  ];
  const originalValues = Object.fromEntries(
    names.map((name) => [name, process.env[name]]),
  );

  names.forEach((name) => delete process.env[name]);

  try {
    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/workouts`);
      assert.equal(response.status, 503);
      assert.match(await response.json().then((body) => body.error), /Supabase/);
    });
  } finally {
    names.forEach((name) => {
      if (originalValues[name] === undefined) {
        delete process.env[name];
      } else {
        process.env[name] = originalValues[name];
      }
    });
  }
});

test("returns 404 for unknown static files", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/missing-file`);
    assert.equal(response.status, 404);
  });
});
