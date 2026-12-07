const { NotFoundError, ValidationError } = require("./error");

function createBoard(initialState) {
  const savedColumns = initialState?.columns ?? initialState?.colonnes;
  const columns = Object.fromEntries(
    Object.entries(
      savedColumns ?? {
        "À faire": [],
        "En cours": [],
        Terminé: [],
      },
    ).map(([column, cards]) => [
      column,
      cards.map(({ titre, ...card }) => ({
        ...card,
        title: card.title ?? titre,
      })),
    ]),
  );

  let nextId = initialState?.nextId ?? 1;
  function removeCard(id) {
    for (const [column, cards] of Object.entries(columns)) {
      const card = cards.find((item) => item.id === id);

      if (card) {
        columns[column] = cards.filter((item) => item.id !== id);
        return card;
      }
    }

    throw new NotFoundError(`Carte non trouvée : ${id}`);
  }

  function getBoard() {
    return columns;
  }

  function addCard(column, title) {
    if (!Object.hasOwn(columns, column)) {
      throw new ValidationError(`Colonne inconnue : ${column}`);
    }
    if (typeof title !== "string" || title.trim() === "") {
      throw new ValidationError("Le titre est obligatoire");
    }
    const id = nextId;
    nextId++;
    const card = { id, title };
    columns[column].push(card);
    return card;
  }

  function moveCard(id, toColumn) {
    if (!Object.hasOwn(columns, toColumn)) {
      throw new ValidationError(`Colonne inconnue : ${toColumn}`);
    }
    const card = removeCard(id);
    columns[toColumn].push(card);
    return card;
  }

  function deleteCard(id) {
    removeCard(id);
  }

  function getState() {
    return { nextId, columns };
  }

  return { getBoard, getState, addCard, moveCard, deleteCard };
}

module.exports = { createBoard };
