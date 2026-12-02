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
app.use((err, req, res, next) => {
  for (const [ErrorClass, status] of [
    [ValidationError, 400],
    [NotFoundError, 404],
    [err, 500],
  ]) {
    if (err instanceof ErrorClass) {
      const message =
        status === 500 ? "Erreur interne du serveur" : err.message;
      if (status === 500) {
        console.error(err);
      }
      return res.status(status).json({ error: message });
    }
  }
  // ValidationError -> 400, NotFoundError -> 404, toute autre erreur -> 500
  // dans tous les cas : res.status(...).json({ error: err.message })
  // pour le 500, ne renvoie pas le vrai message (détail interne) :
  // un texte générique, et console.error(err) pour le voir dans le terminal
});

module.exports = app;
