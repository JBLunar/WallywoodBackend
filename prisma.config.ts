// Indlæser miljøvariabler fra .env (DATABASE_URL)
import "dotenv/config";
// Prismas hjælpefunktioner til konfiguration
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  // Hvor vores modeller ligger
  schema: "prisma/schema.prisma",
  migrations: {
    // Hvor migrationerne gemmes
    path: "prisma/migrations",
    // Kommandoen "prisma db seed" kører denne fil
    seed: "tsx ./prisma/seed.ts",
  },
  datasource: {
    // Databasens adresse – hentes fra .env
    url: env("DATABASE_URL"),
  },
});
