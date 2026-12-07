// Fil: ./src/controller/userController.ts
// CRUD for brugere – hent, opret, opdater og slet

import { Request, Response } from "express";
import { prisma } from "../prisma.js";
import bcrypt from "bcrypt";

class UserController {

  // Henter alle brugere (GET /api/users)
  getRecords = async (req: Request, res: Response) => {
    try {
      const data = await prisma.user.findMany({
        // omit = udelad felter. Password og refreshToken må ALDRIG sendes til klienten
        omit: {
          password: true,
          refreshToken: true
        }
      });
      return res.json(data);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke hente brugere" });
    }
  };

  // Henter én bruger (GET /api/users/:id)
  getRecord = async (req: Request, res: Response) => {
    // id fra URL'en er tekst – laves om til et tal
    const id = Number(req.params.id);

    try {
      const data = await prisma.user.findUnique({
        where: { id },
        omit: {
          password: true,
          refreshToken: true
        }
      });

      // Findes brugeren ikke, sendes 404
      if (!data) {
        return res.status(404).json({ message: "Brugeren findes ikke" });
      }

      return res.json(data);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke hente brugeren" });
    }
  };

  // Opretter en bruger (POST /api/users)
  createRecord = async (req: Request, res: Response) => {
    // Henter data fra body (?? {} = brug et tomt objekt hvis der ikke er sendt noget)
    const { firstname, lastname, email, password, role, isActive } = req.body ?? {};

    // Tjekker at de påkrævede felter er udfyldt
    if (!firstname || !lastname || !email || !password) {
      return res.status(400).json({ message: "firstname, lastname, email og password skal udfyldes" });
    }

    try {
      // Hasher passwordet, så det ikke gemmes i klartekst
      const hashedPassword = await bcrypt.hash(password, 10);

      const data = await prisma.user.create({
        data: {
          firstname: firstname,
          lastname: lastname,
          email: email,
          password: hashedPassword,
          role: role,                        // "ADMIN" eller "USER" (tom = USER som standard)
          isActive: isActive === "true"      // formular-data er tekst → "true" bliver til true
        },
        omit: {
          password: true,
          refreshToken: true
        }
      });

      return res.status(201).json(data);
    } catch (error) {
      // Fejler fx hvis emailen allerede findes (email er @unique)
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke oprette brugeren" });
    }
  };

  // Opdaterer en bruger (PUT /api/users/:id)
  updateRecord = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    // Tager password ud for sig – resten af felterne ligger i userData
    const { password, ...userData } = req.body ?? {};

    // Hash KUN hvis der er sendt et nyt password
    if (typeof password === "string" && password.length > 0) {
      userData.password = await bcrypt.hash(password, 10);
    }

    // Formular-data er tekst → "true" bliver til true
    if (userData.isActive !== undefined) {
      userData.isActive = userData.isActive === "true";
    }

    try {
      // Findes brugeren? Ellers 404
      const exists = await prisma.user.findUnique({ where: { id } });
      if (!exists) {
        return res.status(404).json({ message: "Brugeren findes ikke" });
      }

      const data = await prisma.user.update({
        where: { id },
        data: userData,
        omit: {
          password: true,
          refreshToken: true
        }
      });

      return res.json(data);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke opdatere brugeren" });
    }
  };

  // Sletter en bruger (DELETE /api/users/:id)
  deleteRecord = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    try {
      // Findes brugeren? Ellers 404
      const exists = await prisma.user.findUnique({ where: { id } });
      if (!exists) {
        return res.status(404).json({ message: "Brugeren findes ikke" });
      }

      await prisma.user.delete({ where: { id } });

      return res.json({ message: `Bruger nr. ${id} er slettet` });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke slette brugeren" });
    }
  };
}

// Eksporterer en instans af controller klassen
export const userController = new UserController();
