# Football Hub

A three-page football app: live Premier League / La Liga standings with a
match predictor, a Legendary Teams comparator, and a World Cup facts
explorer.

![stack](https://img.shields.io/badge/backend-FastAPI-009688) ![stack](https://img.shields.io/badge/frontend-React%20%2B%20Vite-61DAFB) ![stack](https://img.shields.io/badge/data-football--data.org-2f9e57)

## Pages

- **Premier League** — live table and upcoming fixtures from football-data.org (also supports La Liga). Click a fixture to get a win/draw/loss prediction based on each team's current form (points-per-game and goal difference), with a fixed home-advantage bonus. It's a transparent heuristic, not a trained model — the exact formula is in `backend/main.py`.
- **Legendary Teams** — pick any two teams from a curated set of iconic club sides (Barça 08/09, Man Utd's treble side, etc.) and compare their records side by side.
- **World Cup Facts** — a filterable set of World Cup records, upsets, and trivia.

## Stack

- **Backend:** Python, FastAPI, `requests` (calls football-data.org directly, with response caching to stay under the free tier's rate limit)
- **Frontend:** React (Vite), React Router, Axios

## Setup

### 1. Get a free API key

Register at [football-data.org/client/register](https://www.football-data.org/client/register) — free, no card required. You'll get a token by email.

### 2. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate      # Windows
# source venv/bin/activate   # Mac/Linux
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and paste your token in:
```
FOOTBALL_DATA_API_KEY=your_real_token_here
```

Then run:
```bash
uvicorn main:app --reload
```

**Important:** `.env` is git-ignored on purpose — never commit your real API key to a public repo.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the printed `localhost` link.

## Project structure

```
backend/
  main.py                 FastAPI app: standings, matches, predict, curated data
  data/
    legendary_teams.json  curated club stats
    worldcup_facts.json   curated trivia
  .env.example
frontend/
  src/
    App.jsx               routes for the 3 pages
    api.js                 axios calls to the backend
    components/
      Nav.jsx
      TeamCrest.jsx        generated monogram badge (no real club logos)
      StandingsTable.jsx
      PredictorCard.jsx
    pages/
      PremierLeaguePage.jsx
      LegendaryTeamsPage.jsx
      WorldCupPage.jsx
```

## Notes

- Club crests are generated (colored circle + initials) rather than pulled from anywhere — real club badges are trademarked, so this avoids that entirely while still giving each team a visual identity.
- The free football-data.org tier is rate-limited to 10 requests/minute, so the backend caches each response for 2 minutes in memory.
