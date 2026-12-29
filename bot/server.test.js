const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "bot-test-"));
const { setQuote } = require("./data");
const { startServer } = require("./server");

test("la API pública no expone precios ni proyectos de Playa", async (t) => {
  setQuote(0, { title: "Interna", items: [{ qty: "1", desc: "x", unit: "987.65", total: "987.65" }] });
  const server = startServer(0);
  t.after(() => server.close());
  if (!server.listening) await new Promise((resolve) => server.once("listening", resolve));

  const res = await fetch(`http://127.0.0.1:${server.address().port}/api/dashboard`);
  const data = await res.json();

  assert.ok(data.projects.length > 0);
  assert.ok(!("playa" in data));
  for (const p of data.projects) {
    assert.deepStrictEqual(Object.keys(p).sort(), ["badge", "category", "client", "nextStep", "progress", "status", "title"]);
    assert.strictEqual(p.category, "cdp");
  }
  assert.ok(!JSON.stringify(data).includes("987.65"));
});
