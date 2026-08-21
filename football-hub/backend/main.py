"""
Football Hub — backend

Three data sources power this app:
1. Live competition data (standings, fixtures, results) from football-data.org
   — a free, real API, rate-limited to 10 requests/minute on the free tier.
   We cache every response in memory for a few minutes so the UI can be used
   freely without blowing through that limit.
2. A hand-curated set of "legendary teams" (backend/data/legendary_teams.json)
   — real club badges/crests are trademarked, so instead of scraping logos we
   generate simple monogram crests client-side from each team's colors.
3. A hand-curated set of World Cup facts (backend/data/worldcup_facts.json).

Run:
    pip install -r requirements.txt
    uvicorn main:app --reload
"""

import json
import os
import time
from pathlib import Path

import requests
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

API_KEY = os.getenv("FOOTBALL_DATA_API_KEY")
BASE_URL = "https://api.football-data.org/v4"
DATA_DIR = Path(__file__).parent / "data"

app = FastAPI(title="Football Hub API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Tiny in-memory cache so we stay well under the free tier's 10 req/min limit.
# Each entry: key -> (timestamp, data)
# ---------------------------------------------------------------------------
_cache: dict = {}
CACHE_TTL_SECONDS = 120


def _cached_get(path: str, params: dict | None = None):
    if not API_KEY:
        raise HTTPException(
            status_code=500,
            detail="Missing FOOTBALL_DATA_API_KEY. Add it to backend/.env (see .env.example).",
        )

    cache_key = f"{path}?{params}"
    now = time.time()
    if cache_key in _cache:
        ts, data = _cache[cache_key]
        if now - ts < CACHE_TTL_SECONDS:
            return data

    resp = requests.get(
        f"{BASE_URL}{path}",
        headers={"X-Auth-Token": API_KEY},
        params=params or {},
        timeout=15,
    )
    if resp.status_code == 429:
        raise HTTPException(status_code=429, detail="Rate limit hit — wait a minute and try again.")
    if not resp.ok:
        raise HTTPException(status_code=resp.status_code, detail=f"football-data.org error: {resp.text[:200]}")

    data = resp.json()
    _cache[cache_key] = (now, data)
    return data


def _load_json(filename: str):
    with open(DATA_DIR / filename, encoding="utf-8") as f:
        return json.load(f)


@app.get("/api/health")
def health():
    return {"status": "ok", "api_key_configured": bool(API_KEY)}


# ---------------------------------------------------------------------------
# Live competition data
# ---------------------------------------------------------------------------

@app.get("/api/standings")
def standings(competition: str = "PL"):
    """League table for a competition (PL = Premier League, PD = La Liga, etc.)."""
    data = _cached_get(f"/competitions/{competition}/standings")
    table = data["standings"][0]["table"] if data.get("standings") else []
    return {
        "competition": data.get("competition", {}).get("name", competition),
        "season": data.get("season", {}),
        "table": [
            {
                "position": row["position"],
                "teamId": row["team"]["id"],
                "teamName": row["team"]["name"],
                "shortName": row["team"].get("shortName") or row["team"]["name"],
                "crest": row["team"].get("crest"),
                "playedGames": row["playedGames"],
                "won": row["won"],
                "draw": row["draw"],
                "lost": row["lost"],
                "points": row["points"],
                "goalsFor": row["goalsFor"],
                "goalsAgainst": row["goalsAgainst"],
                "goalDifference": row["goalDifference"],
                "form": row.get("form"),
            }
            for row in table
        ],
    }


@app.get("/api/matches")
def matches(competition: str = "PL", status: str = "SCHEDULED"):
    """Upcoming or recent matches for a competition."""
    data = _cached_get(f"/competitions/{competition}/matches", params={"status": status})
    return {
        "matches": [
            {
                "id": m["id"],
                "utcDate": m["utcDate"],
                "status": m["status"],
                "matchday": m.get("matchday"),
                "homeTeam": {"id": m["homeTeam"]["id"], "name": m["homeTeam"].get("shortName") or m["homeTeam"]["name"]},
                "awayTeam": {"id": m["awayTeam"]["id"], "name": m["awayTeam"].get("shortName") or m["awayTeam"]["name"]},
                "score": m.get("score", {}).get("fullTime", {}),
            }
            for m in data.get("matches", [])
        ]
    }


FORM_GAMES_THRESHOLD = 5  # below this many games played, fall back to last season's form


def _team_row(table, team_id):
    return next((row for row in table if row["team"]["id"] == team_id), None)


@app.get("/api/predict")
def predict(home_team_id: int, away_team_id: int, competition: str = "PL"):
    """
    A simple, explainable predictor — not a trained model.

    For each team we build a 'strength score':
        strength = points_per_game + 0.5 * (goal_difference / games_played)
    using THIS season's table. But early in a season (or in preseason,
    before anyone's played a game), that number is meaningless — 0 games
    played means 0 points and 0 goal difference, regardless of how good
    the team actually is. So: any team with fewer than FORM_GAMES_THRESHOLD
    games played this season has their strength calculated from LAST
    season's final table instead. Once they've played enough games this
    season, it switches back to current form automatically.

    Home team also gets a fixed home-advantage bonus. The gap between the
    two strengths is squashed into win / draw / loss probabilities.
    """
    data = _cached_get(f"/competitions/{competition}/standings")
    table = data["standings"][0]["table"] if data.get("standings") else []

    home = _team_row(table, home_team_id)
    away = _team_row(table, away_team_id)
    if not home or not away:
        raise HTTPException(status_code=404, detail="One or both teams not found in current standings.")

    season_start = data.get("season", {}).get("startDate", "")
    season_year = int(season_start[:4]) if season_start else None

    used_last_season = {"home": False, "away": False}

    def resolve_form(row, side):
        """Return the row to actually calculate strength from — current
        season if there's enough data, otherwise last season's final table."""
        if row["playedGames"] >= FORM_GAMES_THRESHOLD or not season_year:
            return row
        try:
            prev = _cached_get(f"/competitions/{competition}/standings", params={"season": season_year - 1})
            prev_table = prev["standings"][0]["table"] if prev.get("standings") else []
            prev_row = _team_row(prev_table, row["team"]["id"])
            if prev_row and prev_row["playedGames"] > 0:
                used_last_season[side] = True
                return prev_row
        except HTTPException:
            pass
        return row  # no usable last-season data either — fall back to whatever we have

    home_form = resolve_form(home, "home")
    away_form = resolve_form(away, "away")

    def strength(row):
        played = max(row["playedGames"], 1)
        ppg = row["points"] / played
        gd_per_game = row["goalDifference"] / played
        return ppg + 0.5 * gd_per_game

    HOME_ADVANTAGE = 0.35
    home_strength = strength(home_form) + HOME_ADVANTAGE
    away_strength = strength(away_form)
    gap = home_strength - away_strength

    # Squash the strength gap into a win probability with a logistic curve,
    # then carve out a draw slice that shrinks as the gap grows (blowouts
    # are less likely to end level).
    import math

    home_win_raw = 1 / (1 + math.exp(-1.1 * gap))
    draw_base = 0.30 - min(abs(gap) * 0.05, 0.15)
    draw_prob = max(draw_base, 0.12)
    remaining = 1 - draw_prob
    home_prob = remaining * home_win_raw
    away_prob = remaining * (1 - home_win_raw)

    total = home_prob + draw_prob + away_prob  # normalize for rounding safety

    def note_for(side, name):
        if used_last_season[side]:
            return f"{name}'s form is based on last season's final table ({FORM_GAMES_THRESHOLD}+ games not yet played this season)."
        return f"{name}'s form is based on this season's table so far."

    explanation = (
        "Based on points-per-game and goal difference per game, plus a fixed home-advantage bonus. "
        "Not a trained model — a transparent heuristic. "
        + note_for("home", home["team"]["name"]) + " "
        + note_for("away", away["team"]["name"])
    )

    return {
        "homeTeam": home["team"]["name"],
        "awayTeam": away["team"]["name"],
        "homeWinProbability": round(home_prob / total, 3),
        "drawProbability": round(draw_prob / total, 3),
        "awayWinProbability": round(away_prob / total, 3),
        "homeStrength": round(home_strength, 2),
        "awayStrength": round(away_strength, 2),
        "usedLastSeasonForm": used_last_season,
        "explanation": explanation,
    }


# ---------------------------------------------------------------------------
# Curated data (no live API calls)
# ---------------------------------------------------------------------------

@app.get("/api/legendary-teams")
def legendary_teams():
    return _load_json("legendary_teams.json")


@app.get("/api/legendary-teams/{team_id}")
def legendary_team_detail(team_id: str):
    teams = _load_json("legendary_teams.json")["teams"]
    team = next((t for t in teams if t["id"] == team_id), None)
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    return team


@app.get("/api/worldcup-facts")
def worldcup_facts():
    return _load_json("worldcup_facts.json")