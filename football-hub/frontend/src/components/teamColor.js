// The live standings API doesn't give us team colors, so we derive a
// stable one from the team name — same team always gets the same color
// across the whole app, without needing a lookup table for 20+ clubs.
const PALETTE = [
  "#2f9e57",
  "#e6b84a",
  "#3d8fd6",
  "#c85a3d",
  "#9b6bd1",
  "#4bb3a3",
  "#d1567a",
  "#8fae3d",
];

export function colorForTeam(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
}
