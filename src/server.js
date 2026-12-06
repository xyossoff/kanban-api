const path = require("node:path");
const { createFileStorage } = require("./storage");
const { createApp } = require("./app");

async function main() {
  const storage = createFileStorage(path.join(__dirname, "..", "data", "board.json"));
  const etatInitial = await storage.load();
  createApp({ storage, initialState: etatInitial }).listen(3000, () =>
    console.log("Server is running on port 3000"),
  );
}

main().catch((erreur) => {
  console.error(erreur);
  process.exit(1);
});