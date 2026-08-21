import React, { useEffect, useState } from "react";
import TeamCrest from "../components/TeamCrest.jsx";
import { getLegendaryTeams } from "../api.js";

function CompareCard({ team }) {
  const winPct = Math.round((team.stats.wins / team.stats.matchesPlayed) * 100);
  return (
    <div className="compare-card">
      <div className="head">
        <TeamCrest name={team.name} color={team.colorPrimary} size={40} />
        <div>
          <div className="name">{team.name}</div>
          <div className="season">{team.season}</div>
        </div>
      </div>
      <p className="desc">{team.description}</p>

      <div className="stat-row">
        <span className="label">Manager</span>
        <span className="value" style={{ fontWeight: 500 }}>
          {team.manager}
        </span>
      </div>
      <div className="stat-row">
        <span className="label">Record</span>
        <span className="value">
          {team.stats.wins}W {team.stats.draws}D {team.stats.losses}L
        </span>
      </div>
      <div className="stat-row">
        <span className="label">Win rate</span>
        <span className="value">{winPct}%</span>
      </div>
      <div className="stat-row">
        <span className="label">Goals</span>
        <span className="value">
          {team.stats.goalsFor} for / {team.stats.goalsAgainst} against
        </span>
      </div>
      <div className="stat-row">
        <span className="label">Goal difference</span>
        <span className="value">+{team.stats.goalsFor - team.stats.goalsAgainst}</span>
      </div>

      <div className="chip-row">
        {team.trophies.map((t) => (
          <span key={t} className="chip">
            {t}
          </span>
        ))}
      </div>
      <div className="chip-row">
        {team.keyPlayers.map((p) => (
          <span key={p} className="chip">
            {p}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function LegendaryTeamsPage() {
  const [teams, setTeams] = useState([]);
  const [slot1, setSlot1] = useState(null);
  const [slot2, setSlot2] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getLegendaryTeams()
      .then((data) => {
        setTeams(data.teams);
        setSlot1(data.teams[0]?.id ?? null);
        setSlot2(data.teams[1]?.id ?? null);
      })
      .catch(() => setError("Couldn't load the legendary teams dataset."))
      .finally(() => setLoading(false));
  }, []);

  const handlePick = (id) => {
    if (id === slot1) {
      setSlot1(null);
      return;
    }
    if (id === slot2) {
      setSlot2(null);
      return;
    }
    if (!slot1) setSlot1(id);
    else if (!slot2) setSlot2(id);
    else setSlot1(id);
  };

  const team1 = teams.find((t) => t.id === slot1);
  const team2 = teams.find((t) => t.id === slot2);

  return (
    <div>
      <div className="page-header">
        <p className="eyebrow">Curated dataset</p>
        <h1>
          Legendary <span>teams</span>
        </h1>
        <p>
          Pick two iconic sides from football history and compare their records side by side. Crests here are
          generated, not official club badges.
        </p>
      </div>

      {error && <div className="error-msg">{error}</div>}
      {loading && <div className="empty-state">Loading dataset…</div>}

      {!loading && (
        <>
          <div className="team-grid">
            {teams.map((t) => {
              const isSelected = t.id === slot1 || t.id === slot2;
              return (
                <button
                  key={t.id}
                  className={`team-tile ${isSelected ? "selected" : ""}`}
                  onClick={() => handlePick(t.id)}
                >
                  <TeamCrest name={t.name} color={t.colorPrimary} />
                  <div>
                    <div className="name">{t.name}</div>
                    <div className="season">{t.season}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {team1 && team2 ? (
            <div className="compare-grid">
              <CompareCard team={team1} />
              <CompareCard team={team2} />
            </div>
          ) : (
            <div className="empty-state">Pick two teams above to compare them.</div>
          )}
        </>
      )}
    </div>
  );
}
