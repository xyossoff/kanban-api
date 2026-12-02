const express = require("express");
const board = require("./board");

const app = express();
app.use(express.json());

app.get("/board", (req, res) => {
  res.json(board.tbl);
});

module.exports = app;