import React from "react";
import { Routes, Route } from "react-router-dom";
import Nav from "./components/Nav.jsx";
import PremierLeaguePage from "./pages/PremierLeaguePage.jsx";
import LegendaryTeamsPage from "./pages/LegendaryTeamsPage.jsx";
import WorldCupPage from "./pages/WorldCupPage.jsx";

export default function App() {
  return (
    <div className="app-shell">
      <Nav />
      <Routes>
        <Route path="/" element={<PremierLeaguePage />} />
        <Route path="/legends" element={<LegendaryTeamsPage />} />
        <Route path="/world-cup" element={<WorldCupPage />} />
      </Routes>
    </div>
  );
}
