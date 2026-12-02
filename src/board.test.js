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

// À écrire toi-même :
// - addCard refuse un titre vide
// - moveCard déplace une carte d'une colonne à l'autre
// - moveCard lance NotFoundError pour un id inexistant
// - moveCard lance ValidationError pour une colonne d'arrivée inconnue
// - deleteCard supprime la carte
// - deleteCard lance NotFoundError pour un id inexistant
