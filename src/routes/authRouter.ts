// Fil: ./src/routes/authRouter.ts
// Routes til login, refresh og logout

import { Router } from "express";
import { authController } from "../controller/authController.js";

const router = Router();

// Login – offentlig
router.post("/login", authController.authenticate);

// Ny access token ud fra en refresh token (bonusopgaven) – offentlig
router.post("/refresh", authController.refreshAccessToken);

// Logout – kræver en gyldig access token
router.post("/logout", authController.authorize, authController.logout);

export const authRouter = router;
