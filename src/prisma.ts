// Indlæser miljøvariabler fra .env
import "dotenv/config";

// Importerer den genererede Prisma Client
import { PrismaClient } from "./generated/prisma/client.js";

// Importerer SQLite adapteren ("stikkontakten" mellem Prisma og SQLite-filen)
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

// Opretter forbindelse til SQLite databasen (wallywood.db i projektets rod)
const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./wallywood.db",
});

// Opretter og eksporterer ÉN fælles Prisma Client til hele projektet
export const prisma = new PrismaClient({ adapter });
