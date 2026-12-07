const BASE = "http://localhost:3000";
let echecs = 0;

// Envoie une requête et renvoie le statut et le contenu de la réponse.
async function appel(methode, chemin, corps) {
  const options = {
    method: methode,
    headers: { "Content-Type": "application/json" },
  };
  if (corps !== undefined) {
    options.body = JSON.stringify(corps);
  }
  const reponse = await fetch(BASE + chemin, options);
  const texte = await reponse.text();
  return { status: reponse.status, data: texte ? JSON.parse(texte) : null };
}

function verifier(nom, obtenu, attendu) {
  const ok = obtenu === attendu;
  if (!ok) {
    echecs++;
  }
  console.log(
    `${ok ? "OK   " : "ECHEC"} ${nom} : ${obtenu} (attendu ${attendu})`,
  );
}

async function statut(methode, chemin, corps) {
  return (await appel(methode, chemin, corps)).status;
}

async function main() {
  // Cette carte sert aux cas PATCH et DELETE (le script peut être relancé).
  const creation = await appel("POST", "/cards", {
    column: "À faire",
    title: "Carte d'essai",
  });
  verifier("POST valide", creation.status, 201);
  const id = creation.data.id;

  console.log("\n--- POST : cas invalides ---");
  verifier(
    "POST sans titre",
    await statut("POST", "/cards", { column: "À faire" }),
    400,
  );
  verifier(
    "POST colonne inconnue",
    await statut("POST", "/cards", { column: "Archivé", title: "x" }),
    400,
  );
  verifier(
    "PATCH colonne toString",
    await statut("PATCH", `/cards/${id}`, { to: "toString" }),
    400,
  );
  verifier("POST sans corps", await statut("POST", "/cards"), 400);
  verifier(
    "POST titre de 101 caractères",
    await statut("POST", "/cards", {
      column: "À faire",
      title: "a".repeat(101),
    }),
    400,
  );
  verifier(
    "POST titre en espaces",
    await statut("POST", "/cards", { column: "À faire", title: "   " }),
    400,
  );
  verifier(
    "POST titre qui est un nombre",
    await statut("POST", "/cards", { column: "À faire", title: 123 }),
    400,
  );

  console.log("\n--- POST : nettoyage ---");
  const nettoye = await appel("POST", "/cards", {
    column: "À faire",
    title: "  Titre  ",
  });
  verifier("POST titre avec espaces", nettoye.status, 201);
  verifier("POST titre nettoyé", nettoye.data.title, "Titre");
  await appel("DELETE", `/cards/${nettoye.data.id}`);

  console.log("\n--- PATCH ---");
  verifier(
    "PATCH valide",
    await statut("PATCH", `/cards/${id}`, { to: "En cours" }),
    200,
  );
  verifier(
    "PATCH carte inexistante",
    await statut("PATCH", "/cards/999999", { to: "En cours" }),
    404,
  );
  verifier(
    "PATCH colonne inconnue",
    await statut("PATCH", `/cards/${id}`, { to: "Archivé" }),
    400,
  );
  verifier(
    "PATCH sans colonne",
    await statut("PATCH", `/cards/${id}`, {}),
    400,
  );
  verifier("PATCH sans corps", await statut("PATCH", `/cards/${id}`), 400);

  console.log("\n--- ID invalides ---");
  for (const mauvais of ["abc", "12abc", "1e3", "0", "-1", "1.5"]) {
    verifier(
      `PATCH /cards/${mauvais}`,
      await statut("PATCH", `/cards/${mauvais}`, { to: "En cours" }),
      400,
    );
  }
  verifier("DELETE /cards/abc", await statut("DELETE", "/cards/abc"), 400);

  console.log("\n--- DELETE ---");
  verifier("DELETE valide", await statut("DELETE", `/cards/${id}`), 204);
  verifier(
    "DELETE carte inexistante",
    await statut("DELETE", "/cards/999999"),
    404,
  );

  console.log(echecs === 0 ? "\nTout est OK" : `\n${echecs} cas en échec`);
  process.exitCode = echecs === 0 ? 0 : 1;
}

main();
