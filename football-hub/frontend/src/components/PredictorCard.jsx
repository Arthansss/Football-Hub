import React from "react";
import TeamCrest from "./TeamCrest.jsx";
import { colorForTeam } from "./teamColor.js";

export default function PredictorCard({ prediction }) {
  if (!prediction) return null;

  const homePct = Math.round(prediction.homeWinProbability * 100);
  const drawPct = Math.round(prediction.drawProbability * 100);
  const awayPct = 100 - homePct - drawPct;

  return (
    <div className="panel predict-card">
      <p className="panel-title">Prediction</p>

      <div className="predict-teams">
        <div className="team">
          <TeamCrest name={prediction.homeTeam} color={colorForTeam(prediction.homeTeam)} size={30} />
          {prediction.homeTeam}
        </div>
        <span className="versus">vs</span>
        <div className="team">
          {prediction.awayTeam}
          <TeamCrest name={prediction.awayTeam} color={colorForTeam(prediction.awayTeam)} size={30} />
        </div>
      </div>

      <div className="prob-bar">
        <div className="seg home" style={{ width: `${homePct}%` }}>
          {homePct >= 8 ? `${homePct}%` : ""}
        </div>
        <div className="seg draw" style={{ width: `${drawPct}%` }}>
          {drawPct >= 8 ? `${drawPct}%` : ""}
        </div>
        <div className="seg away" style={{ width: `${awayPct}%` }}>
          {awayPct >= 8 ? `${awayPct}%` : ""}
        </div>
      </div>
      <div className="prob-legend">
        <span>Home win</span>
        <span>Draw</span>
        <span>Away win</span>
      </div>

      <p className="predict-note">{prediction.explanation}</p>
    </div>
  );
}
