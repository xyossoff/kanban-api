const { test } = require("node:test");
const assert = require("node:assert");
const { createApp } = require("./app");

// Démarre une API neuve sur un port libre et renvoie son adresse.
// L'arrêt du serveur est programmé à la fin du test (t.after).
async function demarrer(t) {
  const server = await new Promise((resolve) => {
    const s = createApp().listen(0, () => resolve(s));
  });
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return `http://localhost:${server.address().port}`;
}

// Envoie une requête JSON et renvoie le statut et le contenu de la réponse.
async function appel(base, methode, chemin, corps) {
  const options = { method: methode, headers: { "Content-Type": "application/json" } };
  if (corps !== undefined) {
    options.body = JSON.stringify(corps);
  }
  const reponse = await fetch(base + chemin, options);
  const texte = await reponse.text();
  return { status: reponse.status, data: texte ? JSON.parse(texte) : null };
}

test("POST /cards crée une carte", async (t) => {
  const base = await demarrer(t);
  const res = await appel(base, "POST", "/cards", { column: "À faire", title: "Test" });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.data.title, "Test");
});

test("POST /cards avec un JSON cassé renvoie 400", async (t) => {
  const base = await demarrer(t);
  const res = await fetch(base + "/cards", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{pas du json",
  });
  assert.strictEqual(res.status, 400);
});