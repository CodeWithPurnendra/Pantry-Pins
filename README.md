# 📌 Pantry Pins

A full-stack recipe discovery, pantry inventory, and meal-planning web application built with **Next.js (App Router)**, **TypeScript**, and **Prisma**. Organize recipes into custom boards, track ingredients in your pantry, and instantly discover what meals you can cook with what you already have on hand.

![Next.js](https://img.shields.io/badge/Next.js-App%20Router-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?style=flat-square&logo=sqlite)

---

## ✨ Features

- **Pantry Inventory Management (`/pantry`)**: Track available ingredients and manage your kitchen stock with dedicated storage utilities and sidebar navigation.
- **"Can Cook" Meal Matcher (`/can-cook`)**: Surface recipes you can prepare immediately based on your current pantry items.
- **Recipe Boards (`/boards`)**: Save, categorize, and organize favorite recipes into curated collections.
- **Smart Recipe Querying & Caching**: Custom `useRecipeQuery` hook paired with a server/client recipe cache (`recipe-cache.ts`) for fast, responsive browsing.
- **Authentication & Session Handling (`/login`, `/register`)**: Complete user registration, login, and session persistence backed by custom API routes and Prisma.
- **Responsive App Shell**: Persistent `NavBar`, `PantrySidebar`, and `PageShell` layout components for seamless navigation across views.

---

## 🛠️ Tech Stack

- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Database & ORM**: Prisma ORM with SQLite (`dev.db`)
- **Styling**: CSS (`globals.css`)
- **Tooling**: ESLint (`eslint.config.mjs`), PostCSS/Next Config

---

## 📁 Project Structure

```text
PANTRY-PINS/
└── pantry-pins/
    ├── app/
    │   ├── api/
    │   │   ├── auth/
    │   │   │   ├── me/                # Current authenticated user endpoint
    │   │   │   └── register/
    │   │   │       └── route.ts       # User registration API route
    │   │   └── recipes/
    │   │       └── route.ts           # Recipe fetching & query API route
    │   ├── boards/
    │   │   └── page.tsx               # Saved recipe boards page
    │   ├── can-cook/
    │   │   └── page.tsx               # Ingredients-to-recipe matcher page
    │   ├── Components/
    │   │   └── AuthForm.tsx           # Reusable login & registration form
    │   ├── generated/                 # Generated Prisma client output
    │   ├── hooks/
    │   │   └── useRecipeQuery.ts      # Custom hook for querying recipes
    │   ├── lib/
    │   │   ├── boards-storage.ts      # Board persistence & helper logic
    │   │   ├── db.ts                  # Prisma database client instance
    │   │   ├── pantry-storage.ts      # Pantry state & storage helpers
    │   │   ├── recipe-cache.ts        # Recipe caching layer
    │   │   └── session.ts             # Session & auth token utilities
    │   ├── login/
    │   │   └── page.tsx               # Login page
    │   ├── pantry/
    │   │   └── page.tsx               # Pantry inventory page
    │   ├── register/
    │   │   └── page.tsx               # Registration page
    │   ├── favicon.ico
    │   ├── globals.css                # Global styles
    │   ├── icon.svg
    │   ├── layout.tsx                 # Root application layout
    │   └── page.tsx                   # Home / landing feed
    ├── Components/
    │   ├── NavBar.tsx                 # Top navigation bar
    │   ├── PageShell.tsx              # Main layout wrapper
    │   └── PantrySidebar.tsx          # Pantry quick-access sidebar
    ├── prisma/
    │   ├── migrations/                # Database migration history
    │   └── schema.prisma              # Prisma database schema
    ├── public/
    │   └── auth-bg.jpg                # Authentication background asset
    ├── .env                           # Environment variables
    ├── .gitignore
    ├── dev.db                         # Local SQLite database
    ├── eslint.config.mjs              # ESLint configuration
    ├── next.config.ts                 # Next.js configuration
    ├── package.json
    ├── prisma.config.ts               # Prisma configuration
    ├── proxy.ts                       # Request proxy / middleware helper
    └── tsconfig.json                  # TypeScript configuration
```

---

## 🔌 API Routes

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Creates a new user account and initializes session credentials. |
| `GET` | `/api/auth/me` | Retrieves the currently authenticated user's session profile. |
| `GET` | `/api/recipes` | Fetches and filters recipes with caching support. |

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone [https://github.com/](https://github.com/)<your-username>/pantry-pins.git
cd pantry-pins/pantry-pins
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `pantry-pins/` directory and configure your database connection and session secret:

```env
DATABASE_URL="file:./dev.db"
SESSION_SECRET="your-secret-key"
```

### 4. Initialize the Database

Generate the Prisma client and apply existing migrations:

```bash
npx prisma generate
npx prisma migrate dev
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server on `localhost:3000`. |
| `npm run build` | Creates an optimized production build. |
| `npm run start` | Runs the compiled production server. |
| `npm run lint` | Lints the codebase using ESLint. |
| `npx prisma studio` | Opens Prisma Studio to inspect and edit `dev.db` records visually. |

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
