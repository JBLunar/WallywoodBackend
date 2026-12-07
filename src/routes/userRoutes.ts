// Fil: ./src/routes/userRoutes.ts
// Kobler URL'er sammen med metoderne i userController
//
// ALLE bruger-routes kræver ADMIN:
// - POST, PUT og DELETE fordi opgaven siger det
// - GET også, fordi brugeroplysninger (navne, emails) er private
//   (lektionen siger: "en route, som henter alle brugere, bør kræve administratorrettigheder")

import { Router } from "express";
import { userController } from "../controller/userController.js";
import { authController } from "../controller/authController.js";
import { Role } from "../generated/prisma/enums.js";

const routes = Router();

routes.get("/", authController.authorize, authController.requireRole(Role.ADMIN), userController.getRecords);
routes.get("/:id", authController.authorize, authController.requireRole(Role.ADMIN), userController.getRecord);
routes.post("/", authController.authorize, authController.requireRole(Role.ADMIN), userController.createRecord);
routes.put("/:id", authController.authorize, authController.requireRole(Role.ADMIN), userController.updateRecord);
routes.delete("/:id", authController.authorize, authController.requireRole(Role.ADMIN), userController.deleteRecord);

export const userRoutes = routes;
