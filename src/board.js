const tbl = {
  "À faire": [
    { id: 1, titre: "Apprendre le TS" },
    { id: 2, titre: "Lire la doc Claude" },
  ],
  "En cours": [
    { id: 3, titre: "Apprendre le JS" }
],
  Terminé: [
    { id: 4, titre: "Je sais cuisiner" }
],
};

// Ajoute une carte dans une colonne (modifie tbl).
// + génère l'id de la carte à partir de l'id max existant dans tbl.
function addTask(tbl, cln, titre) {
  if (!tbl[cln]) {
    throw new Error(`Colonne inconnue : « ${cln} »`);
  }

  const ids = Object.values(tbl).flat().map((task) => task.id);
  const id = Math.max(0, ...ids) + 1;

  const carte = { id, titre };
  tbl[cln].push(carte);
  return carte;
}
addTask(tbl, "À faire", "6 carte");

// Déplace la carte `id` de `fromCln` vers `toCln` (modifie tbl).
function moveTask(tbl, fromCln, toCln, id) {
  if (!tbl[fromCln] || !tbl[toCln]) {
    throw new Error(`Colonne inconnue : « ${fromCln} » ou « ${toCln} »`);
  }

  const task = tbl[fromCln].find((t) => t.id === id);
  if (!task) {
    throw new Error(`Carte ${id} introuvable dans « ${fromCln} »`);
  }

  tbl[toCln].push(task);
  tbl[fromCln] = tbl[fromCln].filter((t) => t.id !== id);
}

// Supprime la carte `id` d'une colonne (modifie tbl).
function deleteTask(tbl, cln, id) {
  tbl[cln] = tbl[cln].filter((task) => task.id !== id);
}

// Affiche les cartes de chaque colonne.
function displayTasks(tbl) {
  for (const cln in tbl) {
    console.log(cln + ":");
    tbl[cln].forEach((task) => {
      console.log(`  - ${task.titre} (id: ${task.id})`);
    });
  }
}

module.exports = { tbl, addTask, moveTask, deleteTask, displayTasks };