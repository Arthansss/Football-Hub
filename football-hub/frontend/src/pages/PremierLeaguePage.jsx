import React, { useEffect, useState } from "react";
import StandingsTable from "../components/StandingsTable.jsx";
import PredictorCard from "../components/PredictorCard.jsx";
import { getStandings, getMatches, getPrediction } from "../api.js";

const LEAGUES = [
  { code: "PL", label: "Premier League" },
  { code: "PD", label: "La Liga" },
];

export default function PremierLeaguePage() {
  const [league, setLeague] = useState("PL");
  const [standings, setStandings] = useState(null);
  const [fixtures, setFixtures] = useState([]);
  const [selectedFixture, setSelectedFixture] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSelectedFixture(null);
    setPrediction(null);

    Promise.all([getStandings(league), getMatches(league, "SCHEDULED")])
      .then(([standingsData, matchesData]) => {
        if (cancelled) return;
        setStandings(standingsData);
        setFixtures(matchesData.matches.slice(0, 10));
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.response?.data?.detail || "Couldn't load league data. Check your API key / connection.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [league]);

  const handleSelectFixture = async (fixture) => {
    setSelectedFixture(fixture);
    setPrediction(null);
    setPredicting(true);
    setError(null);
    try {
      const data = await getPrediction(fixture.homeTeam.id, fixture.awayTeam.id, league);
      setPrediction(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Couldn't generate a prediction for that fixture.");
    } finally {
      setPredicting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <p className="eyebrow">Live league data</p>
        <h1>
          Table <span>&amp; fixtures</span>
        </h1>
        <p>
          Current standings and upcoming fixtures, pulled live from football-data.org. Click any fixture to see a
          form-based prediction.
        </p>
      </div>

      <div className="league-tabs">
        {LEAGUES.map((l) => (
          <button key={l.code} className={league === l.code ? "active" : ""} onClick={() => setLeague(l.code)}>
            {l.label}
          </button>
        ))}
      </div>

      {error && <div className="error-msg">{error}</div>}

      {loading && <div className="empty-state">Loading {LEAGUES.find((l) => l.code === league)?.label}…</div>}

      {!loading && standings && (
        <div className="panel">
          <p className="panel-title">{standings.competition} table</p>
          <StandingsTable table={standings.table} />
        </div>
      )}

      {!loading && fixtures.length > 0 && (
        <div className="panel">
          <p className="panel-title">Upcoming fixtures — click one to predict</p>
          <div className="fixture-list">
            {fixtures.map((f) => (
              <div
                key={f.id}
                className={`fixture-row ${selectedFixture?.id === f.id ? "selected" : ""}`}
                onClick={() => handleSelectFixture(f)}
              >
                <span className="side home">{f.homeTeam.name}</span>
                <span className="vs">
                  {new Date(f.utcDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                </span>
                <span className="side away">{f.awayTeam.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && fixtures.length === 0 && !error && (
        <div className="empty-state">No scheduled fixtures returned for this competition right now.</div>
      )}

      {predicting && <div className="empty-state">Crunching form guide…</div>}

      {prediction && !predicting && <PredictorCard prediction={prediction} />}

      <p className="footer-note">Data: football-data.org · Free tier, cached for a few minutes per request</p>
    </div>
  );
}
