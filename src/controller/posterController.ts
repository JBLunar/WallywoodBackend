// Fil: ./src/controller/posterController.ts
// CRUD for plakater – samme opbygning som carController,
// men plakater har også en relation til genrer (via genrePosterRel)

import { Request, Response } from "express";
import { prisma } from "../prisma.js";

class PosterController {

  // Henter alle plakater (GET /api/posters)
  getRecords = async (req: Request, res: Response) => {
    try {
      const data = await prisma.poster.findMany({
        // select = vælg kun de felter vi skal bruge i en liste
        select: {
          id: true,
          name: true,
          slug: true,
          image: true,
          price: true,
          stock: true
        },
        // Sorterer alfabetisk efter navn
        orderBy: {
          name: "asc"
        }
      });
      return res.json(data);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke hente plakater" });
    }
  };

  // Henter én plakat MED dens genrer (GET /api/posters/:id)
  getRecord = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    try {
      const data = await prisma.poster.findUnique({
        where: { id },
        // include = tag relationer med
        // genres er koblingerne i genrePosterRel – og fra hver kobling tager vi selve genren med
        include: {
          genres: {
            include: {
              genre: true
            }
          }
        }
      });

      if (!data) {
        return res.status(404).json({ message: "Plakaten findes ikke" });
      }

      return res.json(data);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke hente plakaten" });
    }
  };

  // Opretter en plakat (POST /api/posters)
  // genreIds sendes som tekst, fx "5,7" = genre 5 og genre 7
  createRecord = async (req: Request, res: Response) => {
    const { name, slug, description, image, width, height, price, stock, genreIds } = req.body ?? {};

    // Tjekker at de påkrævede felter er udfyldt
    if (!name || !slug || !image || !width || !height || !price || !stock) {
      return res.status(400).json({ message: "name, slug, image, width, height, price og stock skal udfyldes" });
    }

    try {
      // 1. Opretter selve plakaten
      // Formular-data er tekst, så tal laves om med Number()
      const data = await prisma.poster.create({
        data: {
          name: name,
          slug: slug,
          description: description || "",   // tom beskrivelse hvis den ikke er sendt
          image: image,
          width: Number(width),
          height: Number(height),
          price: Number(price),
          stock: Number(stock)
        }
      });

      // 2. Kobler plakaten til genrer (hvis der er sendt genreIds)
      if (genreIds) {
        // "5,7" → ["5", "7"] → hver laves om til en række i genrePosterRel
        const ids = genreIds.split(",");
        for (const genreId of ids) {
          await prisma.genrePosterRel.create({
            data: {
              genreId: Number(genreId),
              posterId: data.id
            }
          });
        }
      }

      return res.status(201).json(data);
    } catch (error) {
      // Fejler fx hvis et genreId ikke findes (foreign key)
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke oprette plakaten" });
    }
  };

  // Opdaterer en plakat (PUT /api/posters/:id)
  updateRecord = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const { name, slug, description, image, width, height, price, stock, genreIds } = req.body ?? {};

    if (!name || !slug || !image || !width || !height || !price || !stock) {
      return res.status(400).json({ message: "name, slug, image, width, height, price og stock skal udfyldes" });
    }

    try {
      // Findes plakaten? Ellers 404
      const exists = await prisma.poster.findUnique({ where: { id } });
      if (!exists) {
        return res.status(404).json({ message: "Plakaten findes ikke" });
      }

      // 1. Opdaterer selve plakaten
      const data = await prisma.poster.update({
        where: { id },
        data: {
          name: name,
          slug: slug,
          description: description || "",
          image: image,
          width: Number(width),
          height: Number(height),
          price: Number(price),
          stock: Number(stock)
        }
      });

      // 2. Hvis der er sendt nye genreIds: fjern de gamle koblinger og lav nye
      if (genreIds) {
        await prisma.genrePosterRel.deleteMany({
          where: { posterId: id }
        });

        const ids = genreIds.split(",");
        for (const genreId of ids) {
          await prisma.genrePosterRel.create({
            data: {
              genreId: Number(genreId),
              posterId: id
            }
          });
        }
      }

      return res.json(data);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke opdatere plakaten" });
    }
  };

  // Sletter en plakat (DELETE /api/posters/:id)
  // Koblinger til genrer, kurvlinjer og bedømmelser slettes automatisk med (onDelete: Cascade)
  deleteRecord = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    try {
      const exists = await prisma.poster.findUnique({ where: { id } });
      if (!exists) {
        return res.status(404).json({ message: "Plakaten findes ikke" });
      }

      await prisma.poster.delete({ where: { id } });

      return res.json({ message: `Plakat nr. ${id} er slettet` });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Kunne ikke slette plakaten" });
    }
  };
}

// Eksporterer en instans af controller klassen
export const posterController = new PosterController();
