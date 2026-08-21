import React, { useEffect, useMemo, useState } from "react";
import { getWorldCupFacts } from "../api.js";

export default function WorldCupPage() {
  const [facts, setFacts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getWorldCupFacts()
      .then((data) => setFacts(data.facts))
      .catch(() => setError("Couldn't load World Cup facts."))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => ["All", ...new Set(facts.map((f) => f.category))], [facts]);

  const visible = activeCategory === "All" ? facts : facts.filter((f) => f.category === activeCategory);

  return (
    <div>
      <div className="page-header">
        <p className="eyebrow">Curated dataset</p>
        <h1>
          World Cup <span>facts</span>
        </h1>
        <p>Records, upsets, and trivia from World Cup history — plus a look ahead to 2026.</p>
      </div>

      {error && <div className="error-msg">{error}</div>}
      {loading && <div className="empty-state">Loading facts…</div>}

      {!loading && (
        <>
          <div className="fact-filters">
            {categories.map((c) => (
              <button key={c} className={activeCategory === c ? "active" : ""} onClick={() => setActiveCategory(c)}>
                {c}
              </button>
            ))}
          </div>

          <div className="fact-grid">
            {visible.map((f) => (
              <div key={f.id} className="fact-card">
                <div className="category">{f.category}</div>
                <div className="title">{f.title}</div>
                <div className="detail">{f.detail}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
