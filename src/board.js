const { NotFoundError, ValidationError } = require("./error");

function createBoard() {
  const colonnes = {
    "À faire": [],
    "En cours": [],
    Terminé: [],
  };

  function toutesLesCartes() {
    return Object.values(colonnes).flat();
  }

  function getBoard() {
    return colonnes;
  }

  function addCard(colonne, titre) {
    // 1. colonne inconnue ou titre vide -> throw new ValidationError(...)
    if (!Object.hasOwn(colonnes, colonne)) {
      throw new ValidationError(`Colonne inconnue : ${colonne}`);
    }
    if (typeof titre !== "string" || titre.trim() === "") {
      throw new ValidationError("Le titre est obligatoire");
    }
    // 2. id = plus grand id existant + 1
    const id =
      toutesLesCartes().length > 0
        ? Math.max(...toutesLesCartes().map((c) => c.id)) + 1
        : 1;
    const carte = { id, titre };
    colonnes[colonne].push(carte);
    return carte;
  }

  function moveCard(id, versColonne) {
    // 1. colonne d'arrivée inconnue -> ValidationError
    if (!Object.hasOwn(colonnes, versColonne)) {
      throw new ValidationError(`Colonne inconnue : ${versColonne}`);
    }
    // 2. carte introuvable -> NotFoundError
    const carte = toutesLesCartes().find((c) => c.id === id);
    if (!carte) {
      throw new NotFoundError(`Carte non trouvée : ${id}`);
    }
    // 3. retire la carte de sa colonne actuelle, ajoute-la dans versColonne
    //    (tu ne connais pas la colonne de départ : à toi de la retrouver)
    const colonneDepart = Object.keys(colonnes).find((c) =>
      colonnes[c].includes(carte),
    );
    colonnes[colonneDepart] = colonnes[colonneDepart].filter(
      (c) => c.id !== id,
    );
    colonnes[versColonne].push(carte);
    // 4. renvoie la carte
    return carte;
  }

  function deleteCard(id) {
    // carte introuvable -> NotFoundError
    const carte = toutesLesCartes().find((c) => c.id === id);
    if (!carte) {
      throw new NotFoundError(`Carte non trouvée : ${id}`);
    }
    // sinon la retirer de sa colonne
    const colonneDepart = Object.keys(colonnes).find((c) =>
      colonnes[c].includes(carte),
    );
    colonnes[colonneDepart] = colonnes[colonneDepart].filter(
      (c) => c.id !== id,
    );
  }

  return { getBoard, addCard, moveCard, deleteCard };
}

module.exports = { createBoard };
