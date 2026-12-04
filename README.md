# Pantry Pins — Recipe Board

A pinboard-style recipe app that starts from what is already in your kitchen. Add the ingredients you have, see which recipes you can cook right now, and save your favorites to boards.

## Features

- Recipe board with filters (Quick, One-Pot, Protein)
- **Can Cook**: match recipes against the ingredients in your pantry
- **My Pantry**: track what is in stock
- **Saved Boards** and **Add Recipe**
- User accounts: register, log in, log out
- All pages are protected. Visitors who are not logged in are redirected to `/login`

## Tech Stack

- [Next.js](https://nextjs.org) (App Router) + React + TypeScript
- Tailwind CSS
- Prisma 7 + SQLite (via `better-sqlite3`)
- Authentication: `bcryptjs` for password hashing and `jose` for signed JWT session cookies

## Getting Started

### 1. Install dependencies

```bash
npm install
```

If npm warns about blocked install scripts, approve them:

```bash
npm approve-scripts better-sqlite3 prisma @prisma/engines
npm rebuild better-sqlite3
```

### 2. Set up environment variables

Copy `.env.example` to `.env` (next to `package.json`) and fill it in:

```
DATABASE_URL="file:./dev.db"
SESSION_SECRET=your-long-random-string
```

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Never commit `.env`. It is already listed in `.gitignore`.

### 3. Set up the database

```bash
npx prisma migrate dev
npx prisma generate
```

This creates the local `dev.db` file and generates the Prisma client into `app/generated/prisma`.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You will be sent to the login page. Create an account at `/register` to get in.

## How Authentication Works

- `POST /api/auth/register`: creates a user (password hashed with bcrypt) and starts a session
- `POST /api/auth/login`: checks the credentials and starts a session
- `POST /api/auth/logout`: clears the session cookie
- `GET /api/auth/me`: returns the logged-in user (used by the navbar)
- Sessions are JWTs stored in an `httpOnly` cookie named `session` (7-day expiry)
- `proxy.ts` runs on every request. Anything except `/login`, `/register` and `/api/auth/*` requires a valid session. API routes return `401` JSON when not logged in

## Project Structure

```
app/
  api/auth/        login, register, logout, me routes
  lib/             db.ts (Prisma client), session.ts (JWT helpers), pantry-storage
  login/           login page
  register/        register page
  generated/       generated Prisma client (not committed)
Components/        NavBar, AuthForm, shared UI
prisma/            schema.prisma and migrations
proxy.ts           route protection (called middleware.ts before Next.js 16)
```

## Known Limitations

- The pantry is currently stored in the browser (`localStorage`), so it is not yet tied to a user account
- SQLite stores data in a local file, so it will not persist on serverless hosts such as Vercel. Switch to a hosted database (for example Postgres on Neon) before deploying

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Run the production build |
| `npx prisma migrate dev` | Apply database migrations |
| `npx prisma studio` | Browse the database in the browser |
