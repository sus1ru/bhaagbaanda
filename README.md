# Bhaagbaanda

Bhaagbaanda is a minimal roommate expense splitter for shared living costs in NPR.

Add roommates, record who paid for an expense, choose which roommates were involved, and the app calculates equal splits plus the simplest settle-up transfers.

## Features

- Track expenses in NPR.
- Start from an empty state with no sample data.
- Add and remove roommates.
- Add expenses with payer, amount, and description.
- Split each expense equally between selected roommates only.
- Exclude uninvolved roommates from a specific expense.
- See per-roommate balances and settlement suggestions.
- Minimal dark interface with lightweight motion.

## How Splitting Works

Each expense is split equally between the selected participants for that expense.

Example:

- Roommates: A, B, C
- Expense: NPR 1,000 paid by A
- Participants: A and B only

Result:

- A paid NPR 1,000 and owes NPR 500, so A is owed NPR 500.
- B owes NPR 500.
- C is not involved in that expense.

## Tech Stack

- React
- Vite
- ESLint
- Docker Compose for development

## Requirements

For local development without Docker, use Node.js `20.19+` or `22.12+`.

The Docker development image uses Node 22.

## Run Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

## Run With Docker

```bash
docker compose up --build
```

Open:

```text
http://localhost:5173
```

## Scripts

```bash
npm run dev
```

Starts the Vite development server.

```bash
npm run build
```

Creates a production build.

```bash
npm run lint
```

Runs ESLint.

```bash
npm run preview
```

Serves the production build locally.

## Project Structure

```text
.
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── public/
├── docker-compose.yml
├── Dockerfile.dev
├── package.json
└── vite.config.js
```
