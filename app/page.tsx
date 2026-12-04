 "use client";

import { useEffect, useMemo, useState } from "react";

type Location = {
  id: number; name: string; category: string; address: string;
  wait_minutes: number | null; reports: number; last_report_at: string | null;
};

const categories = ["All", "Cafe", "Cafeteria", "Commons"];

function waitLabel(value: number | null) {
  if (value === null) return "No recent reports";
  if (value <= 5) return "Low wait";
  if (value <= 15) return "Moderate";
  return "Busy";
}

export default function Home() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("shortest");
  const [selected, setSelected] = useState<number | null>(null);
  const [minutes, setMinutes] = useState("5");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [adminSecret, setAdminSecret] = useState("");
  const [adminMessage, setAdminMessage] = useState("");
  const [showAdmin, setShowAdmin] = useState(false);

  async function loadLocations() {
    setRefreshing(true);
    try {
      const response = await fetch("/api/locations", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load locations.");
      setLocations(data.locations);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { loadLocations(); }, []);

  const visible = useMemo(() => {
    const rows = locations.filter(x => category === "All" || x.category === category);
    return rows.sort((a, b) => {
      const av = a.wait_minutes ?? 999;
      const bv = b.wait_minutes ?? 999;
      return sort === "shortest" ? av - bv : bv - av;
    });
  }, [locations, category, sort]);

  async function resetWaits() {
    setAdminMessage("");
    try {
      const response = await fetch("/api/admin/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: adminSecret })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Reset failed.");
      setAdminMessage(data.message || "Reset successful.");
      setAdminSecret("");
      await loadLocations();
    } catch (error) {
      setAdminMessage(error instanceof Error ? error.message : "Could not reset.");
    }
  }

  async function submitReport(event: React.FormEvent) {
    event.preventDefault();
    if (selected === null) return;
    setMessage("");
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locationId: selected, waitMinutes: Number(minutes) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Report failed.");
      setMessage("Thanks — your wait-time report was added.");
      setSelected(null);
      await loadLocations();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not submit report.");
    }
  }

  return (
    <main className="shell">
      <nav className="nav">
        <a className="brand" href="#"><span className="brand-mark">Q</span> QueueLess</a>
        <span className="nav-note"><span className="live-dot" /> Community-powered estimates</span>
      </nav>

      <section className="hero">
        <div className="eyebrow">YOUR TIME IS VALUABLE</div>
        <h1>Know before<br/><span>you go.</span></h1>
        <p className="hero-copy">See how busy everyday places are before you head out. Check recent wait reports and help others plan smarter.</p>
        <div className="hero-stats">
          <div><strong>{locations.length}</strong><span>places tracked</span></div>
          <div><strong>{locations.reduce((n, x) => n + x.reports, 0)}</strong><span>recent reports</span></div>
          <div><strong>Live</strong><span>community updates</span></div>
        </div>
      </section>

      <section className="content">
        <div className="section-head">
          <div><div className="eyebrow">THE LOCAL PULSE</div><h2>Nearby places</h2></div>
          <button className="refresh" onClick={loadLocations} disabled={refreshing}>{refreshing ? "Updating…" : "↻ Refresh"}</button>
        </div>

        <div className="toolbar">
          <div className="filters">
            {categories.map(c => <button key={c} onClick={() => setCategory(c)} className={category === c ? "filter active" : "filter"}>{c}</button>)}
          </div>
          <select aria-label="Sort locations" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="shortest">Shortest wait</option><option value="longest">Longest wait</option>
          </select>
        </div>

        {message && <div className="notice" role="status">{message}</div>}
        {loading ? <div className="empty">Loading live reports…</div> :
          visible.length === 0 ? <div className="empty">No places in this category yet.</div> :
          <div className="cards">
            {visible.map(place => {
              const level = place.wait_minutes === null ? "unknown" : place.wait_minutes <= 5 ? "low" : place.wait_minutes <= 15 ? "medium" : "high";
              return <article className="place-card" key={place.id}>
                <div className="card-top"><span className="category-tag">{place.category}</span><span className={`status ${level}`}>{waitLabel(place.wait_minutes)}</span></div>
                <h3>{place.name}</h3><p className="address">⌖ {place.address}</p>
                <div className="wait-row"><div><strong>{place.wait_minutes === null ? "—" : `${place.wait_minutes} min`}</strong><span>estimated wait</span></div><div className="report-count">{place.reports} {place.reports === 1 ? "report" : "reports"}</div></div>
                <div className="card-bottom"><span>{place.last_report_at ? `Updated ${new Date(place.last_report_at).toLocaleTimeString([], {hour: "numeric", minute: "2-digit"})}` : "Waiting for first report"}</span><button onClick={() => {setSelected(place.id); setMinutes("5");}}>Report wait time <span>↗</span></button></div>
              </article>;
            })}
          </div>
        }
      </section>

      <section className="how">
        <div><div className="eyebrow">BETTER TOGETHER</div><h2>One quick update.<br/>A better trip for everyone.</h2></div>
        <p>QueueLess gets smarter as people share what they see. Reports are time-limited, so old information doesn't pretend to be current. Estimates automatically ignore reports older than 30 minutes.</p>
      </section>

      <section style={{ padding: "20px 0", borderTop: "1px solid var(--line)", textAlign: "center" }}>
        <button className="filter" onClick={() => setShowAdmin(!showAdmin)} style={{ marginBottom: "12px" }}>
          {showAdmin ? "Hide admin" : "Admin controls"}
        </button>
        {showAdmin && (
          <div style={{ maxWidth: "320px", margin: "0 auto", textAlign: "left" }}>
            <label htmlFor="admin-secret" style={{ display: "block", marginBottom: "8px", fontSize: "12px", color: "var(--muted)" }}>Admin secret</label>
            <input
              id="admin-secret"
              type="password"
              value={adminSecret}
              onChange={e => setAdminSecret(e.target.value)}
              placeholder="Enter secret"
              style={{ width: "100%", marginBottom: "10px", padding: "10px", borderRadius: "8px", border: "1px solid var(--line)", background: "#0d1727", color: "white" }}
            />
            <button className="primary" onClick={resetWaits} style={{ width: "100%" }}>Reset all wait times to zero</button>
            {adminMessage && <div className="notice" style={{ marginTop: "12px" }}>{adminMessage}</div>}
          </div>
        )}
      </section>

      <footer><a className="brand" href="#"><span className="brand-mark">Q</span> QueueLess</a><span>Plan less waiting. Live a little more.</span></footer>

      {selected !== null && <div className="modal-backdrop" onClick={() => setSelected(null)}>
        <form className="modal" onSubmit={submitReport} onClick={e => e.stopPropagation()}>
          <button type="button" className="close" onClick={() => setSelected(null)}>×</button>
          <div className="eyebrow">COMMUNITY REPORT</div><h2>How long is the wait?</h2>
          <p>Your report helps the next person decide when to visit.</p>
          <label htmlFor="minutes">Current estimated wait (minutes)</label>
          <input id="minutes" type="number" min="0" max="240" value={minutes} onChange={e => setMinutes(e.target.value)} required />
          <button className="primary" type="submit">Submit report</button>
        </form>
      </div>}
    </main>
  );
}
