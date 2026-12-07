const { test } = require("node:test");
const assert = require("node:assert");
const { createBoard } = require("./board");
const { NotFoundError, ValidationError } = require("./error");

test("addCard ajoute une carte avec un id généré", () => {
  const board = createBoard();
  const carte = board.addCard("À faire", "Écrire un test");
  assert.strictEqual(carte.id, 1);
  assert.deepStrictEqual(board.getBoard()["À faire"], [carte]);
});

test("addCard refuse une colonne inconnue", () => {
  const board = createBoard();
  assert.throws(() => board.addCard("Archivé", "x"), ValidationError);
});

test("addCard refuse un titre vide", () => {
  const board = createBoard();
  assert.throws(() => board.addCard("À faire", ""), ValidationError);
});

test("moveCard déplace une carte d'une colonne à l'autre", () => {
  const board = createBoard();
  const carte = board.addCard("À faire", "Écrire un test");
  const movedCard = board.moveCard(carte.id, "En cours");
  assert.deepStrictEqual(movedCard, carte);
  assert.deepStrictEqual(board.getBoard()["À faire"], []);
  assert.deepStrictEqual(board.getBoard()["En cours"], [carte]);
});
test("moveCard lance NotFoundError pour un id inexistant", () => {
  const board = createBoard();
  assert.throws(() => board.moveCard(999, "En cours"), NotFoundError);
});

test("moveCard lance ValidationError pour une colonne d'arrivée inconnue", () => {
  const board = createBoard();
  const carte = board.addCard("À faire", "Écrire un test");
  assert.throws(() => board.moveCard(carte.id, "Archivé"), ValidationError);
});

test("deleteCard supprime la carte", () => {
  const board = createBoard();
  const carte = board.addCard("À faire", "Écrire un test");
  board.deleteCard(carte.id);
  assert.deepStrictEqual(board.getBoard()["À faire"], []);
});

test("deleteCard lance NotFoundError pour un id inexistant", () => {
  const board = createBoard();
  assert.throws(() => board.deleteCard(999), NotFoundError);
});

test("createBoard restaure l'état sauvegardé et continue la séquence des identifiants", () => {
  const savedState = {
    nextId: 3,
    columns: {
      "À faire": [{ id: 1, title: "Carte conservée" }],
      "En cours": [{ id: 2, title: "Carte en cours" }],
      Terminé: [],
    },
  };
  const board = createBoard(savedState);

  assert.deepStrictEqual(board.getBoard(), savedState.columns);
  assert.strictEqual(board.addCard("À faire", "Nouvelle carte").id, 3);
});

test("createBoard convertit les anciennes sauvegardes françaises", () => {
  const board = createBoard({
    nextId: 2,
    colonnes: {
      "À faire": [{ id: 1, titre: "Ancienne carte" }],
      "En cours": [],
      Terminé: [],
    },
  });

  assert.deepStrictEqual(board.getBoard()["À faire"], [
    { id: 1, title: "Ancienne carte" },
  ]);
  assert.deepStrictEqual(board.getState(), {
    nextId: 2,
    columns: {
      "À faire": [{ id: 1, title: "Ancienne carte" }],
      "En cours": [],
      Terminé: [],
    },
  });
});
