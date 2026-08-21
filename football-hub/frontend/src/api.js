import axios from "axios";

const client = axios.create({ baseURL: "/api" });

export const getStandings = (competition) =>
  client.get("/standings", { params: { competition } }).then((r) => r.data);

export const getMatches = (competition, status = "SCHEDULED") =>
  client.get("/matches", { params: { competition, status } }).then((r) => r.data);

export const getPrediction = (homeTeamId, awayTeamId, competition) =>
  client
    .get("/predict", { params: { home_team_id: homeTeamId, away_team_id: awayTeamId, competition } })
    .then((r) => r.data);

export const getLegendaryTeams = () => client.get("/legendary-teams").then((r) => r.data);

export const getWorldCupFacts = () => client.get("/worldcup-facts").then((r) => r.data);
