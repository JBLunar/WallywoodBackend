// Fil: ./src/routes/userRoutes.ts
// Kobler URL'er sammen med metoderne i userController

import { Router } from "express";
import { userController } from "../controller/userController.js";

const routes = Router();

routes.get("/", userController.getRecords);          // GET    /api/users
routes.get("/:id", userController.getRecord);        // GET    /api/users/:id
routes.post("/", userController.createRecord);       // POST   /api/users
routes.put("/:id", userController.updateRecord);     // PUT    /api/users/:id
routes.delete("/:id", userController.deleteRecord);  // DELETE /api/users/:id

export const userRoutes = routes;
