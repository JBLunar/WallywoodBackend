// Fil: ./prisma/seed.ts
// Fylder databasen med data fra JSON-filerne i prisma/data
// Køres med: npm run seed

/// <reference types="node" />
import { prisma } from "../src/prisma.js";
import { readFileSync } from "node:fs";
import bcrypt from "bcrypt";

const seed = async () => {

  // ---------------------------------------------
  // 1. Indlæser JSON-filerne
  // ---------------------------------------------
  const users = JSON.parse(readFileSync("./prisma/data/user.json", "utf-8"));
  const genres = JSON.parse(readFileSync("./prisma/data/genre.json", "utf-8"));
  const posters = JSON.parse(readFileSync("./prisma/data/poster.json", "utf-8"));
  const genrePosterRels = JSON.parse(readFileSync("./prisma/data/genrePosterRel.json", "utf-8"));
  const cartlines = JSON.parse(readFileSync("./prisma/data/cartlines.json", "utf-8"));
  const userRatings = JSON.parse(readFileSync("./prisma/data/userRatings.json", "utf-8"));

  // ---------------------------------------------
  // 2. Sletter eksisterende data
  // Tabeller der PEGER på andre tabeller slettes først
  // (ellers protesterer foreign keys – ligesom da vi prøvede at slette Volvo)
  // ---------------------------------------------
  await prisma.cartLine.deleteMany();
  await prisma.userRating.deleteMany();
  await prisma.genrePosterRel.deleteMany();
  await prisma.poster.deleteMany();
  await prisma.genre.deleteMany();
  await prisma.user.deleteMany();

  // ---------------------------------------------
  // 3. Opretter brugere
  // Passwords i user.json står i klartekst, så de skal HASHES først.
  // Derfor opretter vi én bruger ad gangen i en løkke i stedet for createMany.
  // ---------------------------------------------
  for (const user of users) {
    await prisma.user.create({
      data: {
        id: user.id,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        password: await bcrypt.hash(user.password, 10), // hasher passwordet
        role: user.role,
        isActive: user.isActive
      }
    });
  }

  // ---------------------------------------------
  // 4. Opretter genrer og plakater
  // De peger ikke på andre tabeller, så de kan oprettes nu
  // ---------------------------------------------
  await prisma.genre.createMany({
    data: genres
  });

  await prisma.poster.createMany({
    data: posters
  });

  // ---------------------------------------------
  // 5. Opretter tabellerne der PEGER på andre tabeller
  // De skal oprettes til sidst, ellers findes det de peger på ikke endnu
  // ---------------------------------------------
  await prisma.genrePosterRel.createMany({
    data: genrePosterRels
  });

  await prisma.cartLine.createMany({
    data: cartlines
  });

  await prisma.userRating.createMany({
    data: userRatings
  });

  console.log("Seeding completed");
};

seed().finally(() => prisma.$disconnect());
