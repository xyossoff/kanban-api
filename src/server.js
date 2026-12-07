const { createApp } = require("./app");
const { createFileStorage } = require("./storage");

async function startServer() {
  const storage = createFileStorage("./data/board.json");
  const initialState = await storage.load();

  const app = createApp({ storage, initialState });

  app.listen(3000, () => {
    console.log("Server is running on port 3000");
  });
}

startServer().catch((err) => {
  console.error("Impossible de démarrer le serveur :", err);
  process.exit(1);
});
