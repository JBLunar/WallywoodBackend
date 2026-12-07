# 🎬 Wallywood API

RESTful API til **Wallywood** – en webshop der sælger nye og gamle filmplakater i alle genrer.

Bygget med **Node.js**, **Express**, **TypeScript**, **Prisma** og **SQLite** efter **MVC-mønstret**.

## Funktioner

- CRUD for **brugere**, **genrer** og **plakater**
- Mange-til-mange relation mellem **plakater** og **genrer**
- **Seeding** af databasen fra JSON-filer
- **Login** med authentication og **JWT**
- Passwords beskyttet med **bcrypt**
- **Authorization** med brugerroller – kun **ADMIN** må oprette, opdatere og slette data
- **Bonus:** refresh tokens og logout

---

## Krav

- [Node.js](https://nodejs.org/) version 22 eller nyere
- npm

## Installation

**1. Klon projektet og installér pakkerne**

```bash
git clone <link-til-dette-repository>
cd WallywoodBackend
npm install
```

**2. Opret en `.env`-fil** i projektets rod

Kopiér `.env.example` og omdøb den til `.env`. Udfyld derefter dine egne hemmelige nøgler:

```env
PORT=4000
DATABASE_URL="file:./wallywood.db"
JWT_ACCESS_SECRET=din_lange_hemmelige_noegle
JWT_REFRESH_SECRET=en_anden_lang_hemmelig_noegle
```

Du kan lave en tilfældig nøgle med denne kommando (kør den to gange – én til hver nøgle):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> ⚠️ `.env` må **aldrig** uploades til GitHub. Den er derfor tilføjet til `.gitignore`.

## Databaseopsætning

**3. Opret databasen** ud fra migrationerne

```bash
npm run prisma:migrate
```

**4. Generér Prisma Client**

```bash
npm run prisma:generate
```

## Seeding

**5. Fyld databasen med data** fra JSON-filerne i `prisma/data`

```bash
npm run seed
```

Seedet sletter eksisterende data og opretter:

| Tabel | Antal | Fil |
|---|---|---|
| users | 2 | `user.json` (passwords hashes med bcrypt) |
| genres | 22 | `genre.json` |
| posters | 669 | `poster.json` |
| genrePosterRel | 825 | `genrePosterRel.json` |
| cartlines | 5 | `cartlines.json` (egne data) |
| userRatings | 6 | `userRatings.json` (egne data) |

Vil du nulstille hele databasen (slette alt, køre migrationer og seed igen):

```bash
npm run reset
```

## Start API'et

**6. Start udviklingsserveren**

```bash
npm run dev
```

API'et kører nu på **http://localhost:4000**

Du kan se og redigere data i Prisma Studio med:

```bash
npm run prisma:studio
```

---

## Testbrugere

| Rolle | Email | Password |
|---|---|---|
| ADMIN | info@webudvikler.dk | password |
| USER | alm@webudvikler.dk | password |

## Endpoints

Alle endpoints starter med `/api`. Beskyttede routes kræver en access token i headeren:
`Authorization: Bearer <accessToken>`

### Auth

| Metode | Endpoint | Beskrivelse | Adgang |
|---|---|---|---|
| POST | `/api/auth/login` | Log ind – returnerer accessToken og refreshToken | Alle |
| POST | `/api/auth/refresh` | Ny accessToken ud fra en refreshToken | Alle |
| POST | `/api/auth/logout` | Log ud – refreshToken kan ikke bruges igen | Logget ind |

### Users

| Metode | Endpoint | Beskrivelse | Adgang |
|---|---|---|---|
| GET | `/api/users` | Hent alle brugere | ADMIN |
| GET | `/api/users/:id` | Hent én bruger | ADMIN |
| POST | `/api/users` | Opret bruger | ADMIN |
| PUT | `/api/users/:id` | Opdater bruger | ADMIN |
| DELETE | `/api/users/:id` | Slet bruger | ADMIN |

### Genres

| Metode | Endpoint | Beskrivelse | Adgang |
|---|---|---|---|
| GET | `/api/genres` | Hent alle genrer | Alle |
| GET | `/api/genres/:id` | Hent én genre | Alle |
| POST | `/api/genres` | Opret genre | ADMIN |
| PUT | `/api/genres/:id` | Opdater genre | ADMIN |
| DELETE | `/api/genres/:id` | Slet genre | ADMIN |

### Posters

| Metode | Endpoint | Beskrivelse | Adgang |
|---|---|---|---|
| GET | `/api/posters` | Hent alle plakater | Alle |
| GET | `/api/posters/:id` | Hent én plakat med dens genrer | Alle |
| POST | `/api/posters` | Opret plakat (genrer sendes som `genreIds`, fx `7,9`) | ADMIN |
| PUT | `/api/posters/:id` | Opdater plakat | ADMIN |
| DELETE | `/api/posters/:id` | Slet plakat | ADMIN |

**Statuskoder:** `401` = mangler/ugyldig token · `403` = forkert rolle · `404` = findes ikke · `400` = manglende felter

## Postman

📄 **Dokumentation:** Postman-collectionen ligger i projektet som [`Wallywood.postman_collection.json`](Wallywood.postman_collection.json).
Alle requests har en beskrivelse, og alle 24 tests består.

**Sådan bruger du den:**
1. Åbn Postman → **File → Import** → vælg `Wallywood.postman_collection.json`
2. Start API'et med `npm run dev`
3. Kør **Auth → Login som ADMIN** først – tokenen gemmes automatisk og bruges af alle andre requests
4. Eller kør alle tests på én gang: højreklik på collectionen → **Run collection**

---

## Projektstruktur

```
WallywoodBackend/
├── prisma/
│   ├── data/              # JSON-filer til seeding
│   ├── migrations/        # Databasemigrationer
│   ├── schema.prisma      # Datamodeller og relationer
│   └── seed.ts            # Seed script
├── src/
│   ├── controller/        # Logik (CRUD, login, adgangskontrol)
│   ├── routes/            # Kobler URL'er til controllere
│   ├── prisma.ts          # Fælles Prisma Client
│   └── index.ts           # Serverens startpunkt
├── .env.example           # Skabelon til .env
├── prisma.config.ts       # Prisma-konfiguration
└── package.json
```

## Lavet af

Kristian Nielsen – H1WE080126, TECHCOLLEGE
