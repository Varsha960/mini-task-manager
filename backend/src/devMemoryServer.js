const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("./app");
const connectDB = require("./config/db");

async function start() {
  const mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();
  process.env.JWT_SECRET = process.env.JWT_SECRET || "local-development-secret";
  process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
  process.env.CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

  await connectDB();

  const port = process.env.PORT || 5000;
  const server = app.listen(port, () => {
    console.log(`API running on port ${port} with in-memory MongoDB`);
  });

  server.on("error", async (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(`Port ${port} is already in use.`);
      console.error("Run: npm run dev:memory:reset");
      console.error("Or start on another port: $env:PORT=5001; npm run dev:memory");
      await mongo.stop();
      process.exit(1);
    }

    console.error(error);
    await mongo.stop();
    process.exit(1);
  });

  async function shutdown() {
    server.close(async () => {
      await mongo.stop();
      process.exit(0);
    });
  }

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
