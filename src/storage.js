const fs = require("node:fs/promises");
const path = require("node:path");

function createFileStorage(chemin) {
  async function load() {
    try {
      const texte = await fs.readFile(chemin, "utf8");
      return JSON.parse(texte);
    } catch (erreur) {
      if (erreur.code === "ENOENT") {
        return null;
      }
      throw erreur;
    }
  }

  async function save(etat) {
    await fs.mkdir(path.dirname(chemin), { recursive: true });
    const temporaire = chemin + ".tmp";
    await fs.writeFile(temporaire, JSON.stringify(etat, null, 2), "utf-8");
    await fs.rename(temporaire, chemin);
  }

  return { load, save };
}

function createMemoryStorage() {
  return { load: async () => null, save: async () => {} };
}

module.exports = { createFileStorage, createMemoryStorage };
