// Fil: ./src/routes/genreRoutes.ts
// Kobler URL'er sammen med metoderne i genreController
//
// GET er offentlig – alle må se genrer
// POST, PUT og DELETE kræver at man er logget ind (authorize) OG er ADMIN (requireRole)

import { Router } from "express";
import { genreController } from "../controller/genreController.js";
import { authController } from "../controller/authController.js";
import { Role } from "../generated/prisma/enums.js";

const routes = Router();

// Offentlige routes
routes.get("/", genreController.getRecords);          // GET    /api/genres
routes.get("/:id", genreController.getRecord);        // GET    /api/genres/:id

// Kun ADMIN
routes.post("/", authController.authorize, authController.requireRole(Role.ADMIN), genreController.createRecord);
routes.put("/:id", authController.authorize, authController.requireRole(Role.ADMIN), genreController.updateRecord);
routes.delete("/:id", authController.authorize, authController.requireRole(Role.ADMIN), genreController.deleteRecord);

export const genreRoutes = routes;
