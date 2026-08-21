import React from "react";
import { NavLink } from "react-router-dom";

export default function Nav() {
  return (
    <nav className="topnav">
      <div className="brand">
        <span className="brand-mark">
          Football <span>Hub</span>
        </span>
      </div>
      <div className="links">
        <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
          Premier League
        </NavLink>
        <NavLink to="/legends" className={({ isActive }) => (isActive ? "active" : "")}>
          Legendary Teams
        </NavLink>
        <NavLink to="/world-cup" className={({ isActive }) => (isActive ? "active" : "")}>
          World Cup Facts
        </NavLink>
      </div>
    </nav>
  );
}
