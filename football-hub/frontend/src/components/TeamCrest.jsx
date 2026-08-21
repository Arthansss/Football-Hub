import React from "react";

function initialsOf(name) {
  const words = name.replace(/^(FC|AC|CF)\s+/i, "").split(" ").filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/**
 * A small generated crest — a colored circle with the team's initials.
 * Real club badges are trademarked, so this stands in as a lightweight,
 * consistent visual identity for each team instead.
 */
export default function TeamCrest({ name, color = "#2f9e57", size = 26 }) {
  return (
    <span
      className="crest"
      style={{
        width: size,
        height: size,
        background: color,
        fontSize: size * 0.4,
      }}
      title={name}
    >
      {initialsOf(name)}
    </span>
  );
}
