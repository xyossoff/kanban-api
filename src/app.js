const express = require("express");
const { createBoard } = require("./board");
const { NotFoundError, ValidationError } = require("./error");

const app = express();
app.use(express.json());

const board = createBoard();

app.get("/board", (req, res) => {
  res.json(board.getBoard());
});

app.post("/cards", (req, res) => {
  const { column, title } = req.body;
  const carte = board.addCard(column, title);
  res.status(201).json(carte);
});

app.patch("/cards/:id", (req, res) => {
  // 1. id = Number(req.params.id) ; si ce n'est pas un entier
  //    (Number.isInteger), throw new ValidationError(...)
  if (!Number.isInteger(Number(req.params.id))) {
    throw new ValidationError(`ID invalide : ${req.params.id}`);
  }
  // 2. la colonne d'arrivée est dans req.body.to
  // 3. renvoie la carte déplacée avec res.json(...)
  const id = Number(req.params.id);
  const { to } = req.body;
  const carte = board.moveCard(id, to);
  res.json(carte);
});

app.delete("/cards/:id", (req, res) => {
  // même vérification de l'id, puis board.deleteCard(id)
  // et réponds 204 avec res.status(204).end() (204 = succès sans contenu)
  if (!Number.isInteger(Number(req.params.id))) {
    throw new ValidationError(`ID invalide : ${req.params.id}`);
  }
  const id = Number(req.params.id);
  board.deleteCard(id);
  res.status(204).end();
});

// Gestionnaire d'erreurs central : Express le reconnaît à ses 4 paramètres.
// eslint-disable-next-line no-unused-vars

const STATUS = [
  [ValidationError, 400],
  [NotFoundError, 404],
]
app.use((err, req, res, next) => {
  const correspondance = STATUS.find(([Classe]) => err instanceof Classe);

  if (correspondance) {
    return res.status(correspondance[1]).json({ error: err.message });
  }

  console.error(err);
  res.status(500).json({ error: "Erreur interne côter serveur"});
});

module.exports = app;
