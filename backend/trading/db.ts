import { SQLDatabase } from "encore.dev/storage/sqldb";

export const tradingDB = new SQLDatabase("trading", {
  migrations: "./migrations",
});
