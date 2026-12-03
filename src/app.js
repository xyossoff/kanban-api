const express = require("express");
const { createBoard } = require("./board");
const { NotFoundError, ValidationError } = require("./error");
const {
  validate,
  creerCarteSchema,
  deplacerCarteSchema,
  idSchema,
} = require("./validation");

const app = express();
app.use(express.json());

const board = createBoard();

app.get("/board", (req, res) => {
  res.json(board.getBoard());
});

app.post("/cards", validate(creerCarteSchema, "body"), (req, res) => {
  const { column, title } = req.body;
  res.status(201).json(board.addCard(column, title));
});

app.patch(
  "/cards/:id",
  validate(idSchema, "params"),
  validate(deplacerCarteSchema, "body"),
  (req, res) => {
    res.json(board.moveCard(req.params.id, req.body.to));
  },
);

app.delete("/cards/:id", validate(idSchema, "params"), (req, res) => {
  board.deleteCard(req.params.id);
  res.status(204).end();
});

// Gestionnaire d'erreurs central : Express le reconnaît à ses 4 paramètres.
// eslint-disable-next-line no-unused-vars

const STATUS = [
  [ValidationError, 400],
  [NotFoundError, 404],
];
app.use((err, req, res, next) => {
  const correspondance = STATUS.find(([Classe]) => err instanceof Classe);

  if (correspondance) {
    return res.status(correspondance[1]).json({ error: err.message });
  }

  console.error(err);
  res.status(500).json({ error: "Erreur interne côter serveur" });
});

module.exports = app;
