const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("./app");

async function startServer(t, options) {
  const server = createApp(options).listen(0);
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  t.after(
    () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  return `http://127.0.0.1:${server.address().port}`;
}

test("les routes GET, POST, PATCH et DELETE manipulent les cartes", async (t) => {
  const etatsSauvegardes = [];
  const baseUrl = await startServer(t, {
    storage: {
      save: async (etat) => etatsSauvegardes.push(structuredClone(etat)),
    },
  });

  const initial = await fetch(`${baseUrl}/board`);
  assert.equal(initial.status, 200);
  assert.deepEqual(await initial.json(), {
    "À faire": [],
    "En cours": [],
    Terminé: [],
  });

  const created = await fetch(`${baseUrl}/cards`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ column: "À faire", title: "Tester les routes" }),
  });
  assert.equal(created.status, 201);
  const card = await created.json();
  assert.deepEqual(card, { id: 1, title: "Tester les routes" });

  const moved = await fetch(`${baseUrl}/cards/${card.id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ to: "En cours" }),
  });
  assert.equal(moved.status, 200);
  assert.deepEqual(await moved.json(), card);

  const deleted = await fetch(`${baseUrl}/cards/${card.id}`, {
    method: "DELETE",
  });
  assert.equal(deleted.status, 204);
  assert.deepEqual(etatsSauvegardes[0], {
    nextId: 2,
    columns: {
      "À faire": [{ id: 1, title: "Tester les routes" }],
      "En cours": [],
      Terminé: [],
    },
  });

  const finalBoard = await fetch(`${baseUrl}/board`);
  assert.deepEqual(await finalBoard.json(), {
    "À faire": [],
    "En cours": [],
    Terminé: [],
  });
  assert.equal(etatsSauvegardes.length, 3);
});

test("le tableau est restauré depuis un état sauvegardé", async (t) => {
  const savedState = {
    nextId: 8,
    columns: {
      "À faire": [{ id: 7, title: "Carte restaurée" }],
      "En cours": [],
      Terminé: [],
    },
  };
  const baseUrl = await startServer(t, { initialState: savedState });

  const boardResponse = await fetch(`${baseUrl}/board`);
  assert.deepEqual(await boardResponse.json(), savedState.columns);

  const created = await fetch(`${baseUrl}/cards`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ column: "À faire", title: "Carte suivante" }),
  });
  assert.deepEqual(await created.json(), { id: 8, title: "Carte suivante" });
});

test("les anciennes sauvegardes françaises sont exposées au format anglais", async (t) => {
  const baseUrl = await startServer(t, {
    initialState: {
      nextId: 8,
      colonnes: {
        "À faire": [{ id: 7, titre: "Carte restaurée" }],
        "En cours": [],
        Terminé: [],
      },
    },
  });

  const boardResponse = await fetch(`${baseUrl}/board`);
  assert.deepEqual(await boardResponse.json(), {
    "À faire": [{ id: 7, title: "Carte restaurée" }],
    "En cours": [],
    Terminé: [],
  });
});

test("les erreurs de validation et les identifiants inexistants renvoient le bon statut", async (t) => {
  const baseUrl = await startServer(t);
  const postCard = (body) =>
    fetch(`${baseUrl}/cards`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });

  assert.equal(
    (await postCard({ column: "Archivé", title: "Carte" })).status,
    400,
  );
  assert.equal(
    (await postCard({ column: "À faire", title: "  " })).status,
    400,
  );

  const missingPatch = await fetch(`${baseUrl}/cards/999`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ to: "En cours" }),
  });
  assert.equal(missingPatch.status, 404);

  const missingDelete = await fetch(`${baseUrl}/cards/999`, {
    method: "DELETE",
  });
  assert.equal(missingDelete.status, 404);
});

test("un JSON invalide renvoie une erreur 400", async (t) => {
  const baseUrl = await startServer(t);

  const response = await fetch(`${baseUrl}/cards`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: '{"column":',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "Corps JSON invalide" });
});

test("une erreur de sauvegarde renvoie une erreur 500", async (t) => {
  const baseUrl = await startServer(t, {
    storage: {
      save: async () => {
        throw new Error("Échec du disque");
      },
    },
  });
  const erreurOriginale = console.error;
  console.error = () => {};
  t.after(() => {
    console.error = erreurOriginale;
  });

  const response = await fetch(`${baseUrl}/cards`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ column: "À faire", title: "Carte" }),
  });

  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), {
    error: "Erreur interne côté serveur",
  });
});
