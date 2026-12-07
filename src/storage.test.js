const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { createFileStorage, createMemoryStorage } = require("./storage");

// Crée un dossier temporaire pour le test, supprimé automatiquement à la fin.
async function dossierTemporaire(t) {
  const dossier = await fs.mkdtemp(path.join(os.tmpdir(), "kanban-"));
  t.after(() => fs.rm(dossier, { recursive: true, force: true }));
  return dossier;
}

test("load renvoie null si le fichier n'existe pas", async (t) => {
  const dossier = await dossierTemporaire(t);
  const storage = createFileStorage(path.join(dossier, "board.json"));

  assert.strictEqual(await storage.load(), null);
});

test("save puis load conserve l'état, même dans un dossier qui n'existe pas", async (t) => {
  const dossier = await dossierTemporaire(t);
  const chemin = path.join(dossier, "data", "board.json");
  const etat = {
    nextId: 3,
    columns: {
      "À faire": [{ id: 1, title: "Tester la persistance" }],
      "En cours": [],
      Terminé: [],
    },
  };

  await createFileStorage(chemin).save(etat);
  const resultat = await createFileStorage(chemin).load();

  assert.deepStrictEqual(resultat, etat);
});

test("load lance une erreur quand le fichier est corrompu", async (t) => {
  const dossier = await dossierTemporaire(t);
  const chemin = path.join(dossier, "board.json");
  await fs.writeFile(chemin, "{pas du json");

  await assert.rejects(() => createFileStorage(chemin).load());
});

test("createMemoryStorage ne conserve rien", async () => {
  const storage = createMemoryStorage();

  await storage.save({ nextId: 2, columns: {} });

  assert.strictEqual(await storage.load(), null);
});
