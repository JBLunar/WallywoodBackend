// Fil: ./src/controller/genreController.ts
// CRUD for genrer – samme opbygning som carController fra lektionerne

import { Request, Response } from "express";
import { prisma } from "../prisma.js";

class GenreController {

  // Henter alle genrer (GET /api/genres)
  getRecords = async (req: Request, res: Response) => {
    try {
      const data = await prisma.genre.findMany({
        // Sorterer genrerne alfabetisk efter titel
        orderBy: {
          title: "asc"
        }
      });
      return res.json(data);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke hente genrer" });
    }
  };

  // Henter én genre (GET /api/genres/:id)
  getRecord = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    try {
      const data = await prisma.genre.findUnique({
        where: { id }
      });

      if (!data) {
        return res.status(404).json({ message: "Genren findes ikke" });
      }

      return res.json(data);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke hente genren" });
    }
  };

  // Opretter en genre (POST /api/genres)
  createRecord = async (req: Request, res: Response) => {
    const { title, slug } = req.body ?? {};

    // Begge felter skal udfyldes
    if (!title || !slug) {
      return res.status(400).json({ message: "title og slug skal udfyldes" });
    }

    try {
      // Findes slug'en allerede? (slug er @unique, så den må ikke bruges to gange)
      const slugExists = await prisma.genre.findUnique({ where: { slug } });
      if (slugExists) {
        // 409 = "Conflict" – det findes allerede
        return res.status(409).json({ message: "Der findes allerede en genre med den slug" });
      }

      const data = await prisma.genre.create({
        data: {
          title: title,
          slug: slug
        }
      });
      return res.status(201).json(data);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke oprette genren" });
    }
  };

  // Opdaterer en genre (PUT /api/genres/:id)
  updateRecord = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const { title, slug } = req.body ?? {};

    if (!title || !slug) {
      return res.status(400).json({ message: "title og slug skal udfyldes" });
    }

    try {
      // Findes genren? Ellers 404
      const exists = await prisma.genre.findUnique({ where: { id } });
      if (!exists) {
        return res.status(404).json({ message: "Genren findes ikke" });
      }

      const data = await prisma.genre.update({
        where: { id },
        data: {
          title: title,
          slug: slug
        }
      });
      return res.json(data);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke opdatere genren" });
    }
  };

  // Sletter en genre (DELETE /api/genres/:id)
  // Genrens koblinger til plakater slettes automatisk med (onDelete: Cascade)
  deleteRecord = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    try {
      const exists = await prisma.genre.findUnique({ where: { id } });
      if (!exists) {
        return res.status(404).json({ message: "Genren findes ikke" });
      }

      await prisma.genre.delete({ where: { id } });

      return res.json({ message: `Genre nr. ${id} er slettet` });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke slette genren" });
    }
  };
}

// Eksporterer en instans af controller klassen
export const genreController = new GenreController();
