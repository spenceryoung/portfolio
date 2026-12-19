import { CosmosClient } from "@azure/cosmos";
import { DefaultAzureCredential } from "@azure/identity";
import { config } from "./config.ts";

const client = new CosmosClient({ endpoint: config.COSMOS_ENDPOINT, aadCredentials: new DefaultAzureCredential() });

export const container = client.database(config.COSMOS_DATABASE).container(config.COSMOS_CONTAINER);

export async function verifyCosmosConnection(): Promise<void> {
  await container.read();
}