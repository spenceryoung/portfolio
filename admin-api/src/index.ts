import { app } from "./app.ts";
import { config } from "./config.ts";
import { verifyCosmosConnection } from "./cosmos.ts";

try {
  await verifyCosmosConnection();
  console.log("Connected to Cosmos DB");
} catch (error) {
  console.error("Could not connect to Cosmos DB:", error);
  process.exit(1);
}

app.listen(config.PORT, (error) => {
  if (error) throw error;
  console.log(`Admin API running at http://localhost:${config.PORT}`);
});