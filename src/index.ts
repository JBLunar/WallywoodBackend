// =====================================================================
// index.ts – Wallywood API'ets startpunkt
// Routere tilføjes her efterhånden som vi bygger dem (users, auth, genres, posters...)
// =====================================================================

// Læser .env ind i process.env
import "dotenv/config";
// Express – frameworket vi bygger serveren med
import express from "express";
// cors – lader frontend på en anden adresse hente data fra API'et
import cors from "cors";
// Routere
import { userRoutes } from "./routes/userRoutes.js";
import { authRouter } from "./routes/authRouter.js";
import { genreRoutes } from "./routes/genreRoutes.js";
import { posterRoutes } from "./routes/posterRoutes.js";

// Hent PORT fra .env – ellers 4000
const port = process.env.PORT || "4000";

// Opret Express-app'en
const app = express();

// ---- MIDDLEWARE (kører før alle routes) ----
app.use(cors());
// Formular-data i req.body (Postman: x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true }));
// JSON-data i req.body (Postman: raw → JSON)
app.use(express.json());

// ---- ROUTES ----
// Alle bruger-routes ligger under /api/users
app.use("/api/users", userRoutes);
// Login, refresh og logout ligger under /api/auth
app.use("/api/auth", authRouter);
// Alle genre-routes ligger under /api/genres
app.use("/api/genres", genreRoutes);
// Alle plakat-routes ligger under /api/posters
app.use("/api/posters", posterRoutes);

// Test-route: viser at serveren kører
app.get("/", (req, res) => {
  res.json({ message: "Velkommen til Wallywood API 🎬" });
});

// Start serveren
app.listen(port, () => {
  console.log(`Wallywood API kører på http://localhost:${port}`);
});
