// Fil: ./src/routes/posterRoutes.ts
// Kobler URL'er sammen med metoderne i posterController
//
// GET er offentlig – alle må se plakater (det er jo en webshop)
// POST, PUT og DELETE kræver at man er logget ind (authorize) OG er ADMIN (requireRole)

import { Router } from "express";
import { posterController } from "../controller/posterController.js";
import { authController } from "../controller/authController.js";
import { Role } from "../generated/prisma/enums.js";

const routes = Router();

// Offentlige routes
routes.get("/", posterController.getRecords);          // GET    /api/posters
routes.get("/:id", posterController.getRecord);        // GET    /api/posters/:id

// Kun ADMIN
routes.post("/", authController.authorize, authController.requireRole(Role.ADMIN), posterController.createRecord);
routes.put("/:id", authController.authorize, authController.requireRole(Role.ADMIN), posterController.updateRecord);
routes.delete("/:id", authController.authorize, authController.requireRole(Role.ADMIN), posterController.deleteRecord);

export const posterRoutes = routes;
