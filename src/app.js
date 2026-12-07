
const express = require("express");
const { createBoard } = require("./board");
const { NotFoundError, ValidationError } = require("./error");
const { createMemoryStorage } = require("./storage");
const {
  validate,
  creerCarteSchema,
  deplacerCarteSchema,
  idSchema,
} = require("./validation");

const STATUS = [
  [ValidationError, 400],
  [NotFoundError, 404],
];

function createApp({ storage = createMemoryStorage(), initialState } = {}) {
  const app = express();
  app.use(express.json());


  const board = createBoard(initialState);

  app.get("/board", (req, res) => {
    res.json(board.getBoard());
  });

  app.post("/cards", validate(creerCarteSchema, "body"), async (req, res) => {
    const { column, title } = req.body;
    const card = board.addCard(column, title);
    await storage.save(board.getState());
    res.status(201).json(card);
  });

  app.patch(
    "/cards/:id",
    validate(idSchema, "params"),
    validate(deplacerCarteSchema, "body"),
    async (req, res) => {
      const card = board.moveCard(req.params.id, req.body.to);
      await storage.save(board.getState());
      res.json(card);
    },
  );

  app.delete("/cards/:id", validate(idSchema, "params"), async (req, res) => {
    board.deleteCard(req.params.id);
    await storage.save(board.getState());
    res.status(204).end();
  });

  // Gestionnaire d'erreurs central : Express le reconnaît à ses 4 paramètres.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const correspondance = STATUS.find(([Classe]) => err instanceof Classe);

    if (correspondance) {
      return res.status(correspondance[1]).json({ error: err.message });
    }

    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Corps JSON invalide" });
    }

    console.error(err);
    res.status(500).json({ error: "Erreur interne côté serveur" });
  });

  return app;
}

module.exports = { createApp };
