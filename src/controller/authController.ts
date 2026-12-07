// Fil: ./src/controller/authController.ts
// Login, tokens og adgangskontrol
//
// Authentication = HVEM er du?  (login med email + password)
// Authorization  = HVAD må du?  (tjek token og rolle)

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { prisma } from "../prisma.js";
import type { Role } from "../generated/prisma/enums.js";

// Udvider Express Request med brugerens id
// (så authorize kan gemme id'et på req.user, og næste trin kan læse det)
declare global {
  namespace Express {
    interface Request {
      user?: { id: number };
    }
  }
}

export class AuthController {

  // Laver en JWT – enten en access token eller en refresh token
  generateToken = (user: { id: number }, type: "access" | "refresh") => {
    // Vælger den rigtige hemmelige nøgle fra .env
    const secret = type === "access"
      ? process.env.JWT_ACCESS_SECRET
      : process.env.JWT_REFRESH_SECRET;

    if (!secret) {
      throw new Error("JWT secret is missing");
    }

    // Levetid i sekunder: access = 15 min, refresh = 7 dage
    const expiresIn = type === "access" ? 900 : 604800;

    // Laver og signerer tokenen
    return jwt.sign(
      { data: { id: user.id } },
      secret,
      { expiresIn, algorithm: "HS256" }
    );
  };

  // LOGIN (POST /api/auth/login)
  authenticate = async (req: Request, res: Response) => {
    try {
      // Henter email og password fra body
      const { email, password } = req.body ?? {};

      if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({ message: "Email and password are required" });
      }

      // Finder brugeren ud fra email
      const user = await prisma.user.findUnique({
        where: { email }
      });

      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Sammenligner det indtastede password med hashen i databasen
      const isValid = await bcrypt.compare(password, user.password);

      if (!isValid) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Kun aktive brugere må logge ind
      if (!user.isActive) {
        return res.status(403).json({ message: "User is not active" });
      }

      // Laver begge tokens
      const accessToken = this.generateToken(user, "access");
      const refreshToken = this.generateToken(user, "refresh");

      // Gemmer en HASH af refresh tokenen i databasen (ikke klartekst)
      const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

      await prisma.user.update({
        where: { id: user.id },
        data: { refreshToken: hashedRefreshToken }
      });

      return res.json({ accessToken, refreshToken });

    } catch (error) {
      console.error("Authentication error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  };

  // MIDDLEWARE: tjekker at brugeren har en gyldig access token
  // "Dørmanden" – gyldig token → next(), ellers 401
  authorize = (req: Request, res: Response, next: NextFunction) => {
    // Henter Authorization-headeren ("Bearer eyJ...")
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Access token required" });
    }

    // Fjerner "Bearer " (7 tegn) – tilbage er selve tokenen
    const token = authorization.slice(7);

    const secret = process.env.JWT_ACCESS_SECRET;

    if (!secret) {
      return res.status(500).json({ message: "JWT secret is missing" });
    }

    try {
      // Tjekker tokenens signatur og udløbstid
      const decoded = jwt.verify(token, secret, {
        algorithms: ["HS256"]
      });

      // Tjekker at tokenen indeholder et bruger-id
      if (typeof decoded === "string" ||
        typeof decoded.data !== "object" ||
        decoded.data === null ||
        !Number.isInteger(decoded.data.id)) {
        return res.status(401).json({ message: "Invalid token" });
      }

      // Gemmer brugerens id på requestet
      req.user = { id: decoded.data.id };

      // Sender requestet videre
      next();

    } catch (error) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
  };

  // MIDDLEWARE: tjekker brugerens rolle
  // Bruges EFTER authorize, fx requireRole("ADMIN")
  requireRole = (...roles: Role[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
      try {
        // id'et blev gemt af authorize
        const id = req.user?.id;

        if (!id) {
          return res.status(401).json({ message: "Unauthorized" });
        }

        // Henter rollen fra databasen
        const user = await prisma.user.findUnique({
          where: { id },
          select: { role: true, isActive: true }
        });

        if (!user || !user.isActive) {
          return res.status(403).json({ message: "Access denied" });
        }

        // Er brugerens rolle en af de tilladte?
        if (!roles.includes(user.role)) {
          return res.status(403).json({ message: "Insufficient permissions" });
        }

        next();

      } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
      }
    };
  };

  // BONUS: ny access token ud fra en refresh token (POST /api/auth/refresh)
  refreshAccessToken = async (req: Request, res: Response) => {
    try {
      const { refreshToken } = req.body ?? {};

      if (typeof refreshToken !== "string" || !refreshToken) {
        return res.status(401).json({ message: "Refresh token required" });
      }

      const secret = process.env.JWT_REFRESH_SECRET;

      if (!secret) {
        return res.status(500).json({ message: "JWT secret is missing" });
      }

      // Tjekker refresh tokenens signatur og udløbstid
      const decoded = jwt.verify(refreshToken, secret, {
        algorithms: ["HS256"]
      });

      if (typeof decoded === "string" ||
        typeof decoded.data !== "object" ||
        decoded.data === null ||
        !Number.isInteger(decoded.data.id)) {
        return res.status(401).json({ message: "Invalid refresh token" });
      }

      // Finder brugeren
      const user = await prisma.user.findUnique({
        where: { id: decoded.data.id }
      });

      if (!user || !user.isActive || !user.refreshToken) {
        return res.status(401).json({ message: "Invalid refresh token" });
      }

      // Sammenligner tokenen med hashen i databasen
      const isValid = await bcrypt.compare(refreshToken, user.refreshToken);

      if (!isValid) {
        return res.status(401).json({ message: "Invalid refresh token" });
      }

      // Laver en ny access token
      const accessToken = this.generateToken(user, "access");

      return res.json({ accessToken });

    } catch (error) {
      return res.status(401).json({ message: "Invalid or expired refresh token" });
    }
  };

  // LOGOUT (POST /api/auth/logout) – kræver authorize først
  logout = async (req: Request, res: Response) => {
    try {
      const id = req.user?.id;

      if (!id) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Fjerner refresh tokenen, så den ikke kan bruges igen
      await prisma.user.updateMany({
        where: { id },
        data: { refreshToken: null }
      });

      return res.json({ message: "Logged out successfully" });

    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Internal server error" });
    }
  };
}

export const authController = new AuthController();
