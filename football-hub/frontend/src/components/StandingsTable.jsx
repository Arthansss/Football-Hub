import React from "react";
import TeamCrest from "./TeamCrest.jsx";
import { colorForTeam } from "./teamColor.js";

export default function StandingsTable({ table }) {
  return (
    <table className="standings-table">
      <thead>
        <tr>
          <th></th>
          <th>Team</th>
          <th style={{ textAlign: "center" }}>P</th>
          <th style={{ textAlign: "center" }}>W</th>
          <th style={{ textAlign: "center" }}>D</th>
          <th style={{ textAlign: "center" }}>L</th>
          <th style={{ textAlign: "center" }}>GD</th>
          <th style={{ textAlign: "center" }}>Pts</th>
        </tr>
      </thead>
      <tbody>
        {table.map((row) => (
          <tr key={row.teamId}>
            <td>
              <span className="pos-badge">{row.position}</span>
            </td>
            <td>
              <div className="team-cell">
                <TeamCrest name={row.teamName} color={colorForTeam(row.teamName)} />
                {row.shortName}
              </div>
            </td>
            <td className="num">{row.playedGames}</td>
            <td className="num">{row.won}</td>
            <td className="num">{row.draw}</td>
            <td className="num">{row.lost}</td>
            <td className="num">{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</td>
            <td className="pts">{row.points}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
