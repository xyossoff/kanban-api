const { createBoard } = require("./board");
const board = createBoard();

app.get("/board", (req, res) => {
  res.json(board.getBoard());
});
