import { useState, useMemo } from "react";
import { useFilteredData, type Source } from "./hooks/useFilteredData";
import Overview from "./components/Overview";
import TopTracks from "./components/TopTracks";
import TopArtists from "./components/TopArtists";
import TopAlbums from "./components/TopAlbums";
import AlbumDetail from "./components/AlbumDetail";
import ArtistDetail from "./components/ArtistDetail";
import Timeline from "./components/Timeline";
import Trends from "./components/Trends";
import AdminPage from "./components/AdminPage";
import type { AlbumEntry } from "./types";

const isAdminRoute = () => window.location.pathname === "/admin-lol";

type Tab = "overview" | "tracks" | "artists" | "albums" | "timeline" | "trends";

const TABS: { key: Tab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "tracks", label: "Top Tracks" },
  { key: "artists", label: "Top Artists" },
  { key: "albums", label: "Top Albums" },
  { key: "timeline", label: "Timeline" },
  { key: "trends", label: "Trends" },
];

export default function App() {
  if (isAdminRoute()) return <AdminPage />;

  const [tab, setTab] = useState<Tab>("overview");
  const [startDate, setStartDate] = useState("2000-01-01");
  const [endDate, setEndDate] = useState("2030-12-31");
  const [source, setSource] = useState<Source>("all");
  const [selectedAlbum, setSelectedAlbum] = useState<AlbumEntry | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<{ name: string; plays: number; tracks: number; img?: string } | null>(null);

  const { data, loading, error } = useFilteredData(startDate, endDate, source);

  return (
    <div style={{ minHeight: "100vh", background: "#080810" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 20px" }}>
        <Header
          source={source}
          onChangeSource={setSource}
          startDate={startDate}
          endDate={endDate}
          minDate={data?.minDate ?? "2000-01-01"}
          maxDate={data?.maxDate ?? "2030-12-31"}
          onChangeStart={setStartDate}
          onChangeEnd={setEndDate}
        />

        <Nav tabs={TABS} active={tab} onChange={setTab} />

        {loading && <div className="loading">Loading your music data…</div>}
        {error && <div className="error">Error: {error}</div>}
        {data && (
          <>
            {tab === "overview" && <Overview data={data} />}
            {tab === "tracks" && <TopTracks data={data.topTracks} playCounts={data.filteredPlayCounts} />}
            {tab === "artists" && <TopArtists data={data.topArtists} onArtistClick={setSelectedArtist} />}
            {tab === "albums" && <TopAlbums data={data.topAlbums} playCounts={data.filteredPlayCounts} onAlbumClick={setSelectedAlbum} />}
            {tab === "timeline" && <Timeline data={data.filteredPlayCounts} />}
            {tab === "trends" && <Trends data={data} />}
            <AlbumDetail album={selectedAlbum} playCounts={data.filteredPlayCounts} onClose={() => setSelectedAlbum(null)} />
            <ArtistDetail artist={selectedArtist} playCounts={data.filteredPlayCounts} onClose={() => setSelectedArtist(null)} />
          </>
        )}
      </div>
    </div>
  );
}

function Header({ source, onChangeSource, startDate, endDate, minDate, maxDate, onChangeStart, onChangeEnd }: any) {
  return (
    <header style={{ marginBottom: 28 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, margin: 0, letterSpacing: "-0.5px" }}>
            Music Recap
          </h1>
          <p style={{ color: "#666", marginTop: 4, fontSize: 14 }}>
            Your listening history across Apple Music & Last.fm
          </p>
        </div>

        <div style={{ display: "flex", gap: 12, alignItems: "end", flexWrap: "wrap" }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#888" }}>
            From
            <input type="date" value={startDate} min={minDate} max={endDate}
              onChange={e => onChangeStart(e.target.value)}
              style={inputStyle} />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#888" }}>
            To
            <input type="date" value={endDate} min={startDate} max={maxDate}
              onChange={e => onChangeEnd(e.target.value)}
              style={inputStyle} />
          </label>
          <select value={source} onChange={e => onChangeSource(e.target.value)}
            style={{ ...inputStyle, cursor: "pointer" }}>
            <option value="all">All Sources</option>
            <option value="apple_music">Apple Music</option>
            <option value="lastfm">Last.fm</option>
          </select>
        </div>
      </div>
    </header>
  );
}

function Nav({ tabs, active, onChange }: { tabs: typeof TABS; active: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav style={{ display: "flex", gap: 4, marginBottom: 32, borderBottom: "1px solid #1e1e32", paddingBottom: 0 }}>
      {tabs.map(t => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          style={{
            padding: "10px 20px",
            background: active === t.key ? "#1e1e32" : "transparent",
            color: active === t.key ? "#e94560" : "#777",
            border: "none",
            borderRadius: "8px 8px 0 0",
            cursor: "pointer",
            fontSize: 14,
            fontWeight: active === t.key ? 600 : 400,
            borderBottom: active === t.key ? "2px solid #e94560" : "2px solid transparent",
            transition: "all 0.15s",
          }}
        >
          {t.label}
        </button>
      ))}
    </nav>
  );
}

const inputStyle = {
  padding: "6px 10px",
  borderRadius: 6,
  background: "#14142a",
  color: "#ccc",
  border: "1px solid #2a2a44",
  fontSize: 13,
} as React.CSSProperties;
