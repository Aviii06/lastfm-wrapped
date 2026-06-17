import type { FilteredData } from "../types";

export default function Overview({ data }: { data: FilteredData }) {
  const totalHours = (data.totalMs / 3600000).toFixed(0);

  const top10Artists = [...data.topArtists].slice(0, 10).map(a => ({
    name: a.name,
    plays: a.plays,
  }));

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
        <Card label="Plays" value={data.totalPlays.toLocaleString()} color="#f43f5e" />
        <Card label="Artists" value={data.uniqueArtists.toLocaleString()} color="#0ea5e9" />
        <Card label="Tracks" value={data.uniqueTracks.toLocaleString()} color="#8b5cf6" />
        <Card label="Hours" value={totalHours} color="#10b981" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <Section title="Top 10 Artists">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {top10Artists.map((a, i) => {
              const img = data.artistImages[a.name];
              const width = (a.plays / (top10Artists[0]?.plays || 1)) * 100;
              const colors = ["#f43f5e", "#0ea5e9", "#8b5cf6", "#10b981", "#f59e0b", "#e11d48", "#0284c7", "#7c3aed", "#059669", "#d97706"];
              return (
                <div key={a.name} style={{ display: "flex", alignItems: "center", gap: 12, height: 50 }}>
                  <div style={{ width: 24, textAlign: "right", color: "#52525b", fontSize: 12, fontWeight: 600 }}>{i + 1}</div>
                  <div style={{ width: 38, height: 38, borderRadius: "50%", overflow: "hidden", flexShrink: 0, background: "#14142a" }}>
                    {img ? <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} loading="lazy" /> :
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: 16, color: "#333" }}>🎤</div>}
                  </div>
                  <div style={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 600, color: "#e4e4e7", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</div>
                  <div style={{ flex: 1, height: 8, background: "#121224", borderRadius: 4, overflow: "hidden", minWidth: 60 }}>
                    <div style={{ height: "100%", width: `${Math.max(width, 0.5)}%`, background: colors[i], borderRadius: 4 }} />
                  </div>
                  <div style={{ width: 52, textAlign: "right", fontSize: 13, fontWeight: 700, color: colors[i] }}>{a.plays.toLocaleString()}</div>
                </div>
              );
            })}
          </div>
        </Section>

        <Section title="Details">
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <div style={{ color: "#71717a", fontSize: 12, marginBottom: 4 }}>Date Range</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: "#e4e4e7" }}>{data.minDate} → {data.maxDate}</div>
            </div>
            <div>
              <div style={{ color: "#71717a", fontSize: 12, marginBottom: 4 }}>Longest Track</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: "#e4e4e7" }}>
                {(Math.max(...data.filteredPlayCounts.map(e => e.ms), 0) / 60000).toFixed(1)} min
              </div>
            </div>
            <div>
              <div style={{ color: "#71717a", fontSize: 12, marginBottom: 4 }}>Avg Plays per Artist</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: "#e4e4e7" }}>
                {(data.totalPlays / (data.uniqueArtists || 1)).toFixed(1)}
              </div>
            </div>
            <div>
              <div style={{ color: "#71717a", fontSize: 12, marginBottom: 4 }}>Avg Plays per Track</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: "#e4e4e7" }}>
                {(data.totalPlays / (data.uniqueTracks || 1)).toFixed(1)}
              </div>
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
}

function Card({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ background: "#0e0e1e", borderRadius: 14, padding: 24, border: "1px solid #1a1a32", textAlign: "center" }}>
      <div style={{ fontSize: 36, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 13, color: "#71717a", marginTop: 6 }}>{label}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "#0e0e1e", borderRadius: 14, padding: 24, border: "1px solid #1a1a32" }}>
      <h3 style={{ margin: "0 0 16px 0", fontSize: 16, fontWeight: 600, color: "#eaeaea" }}>{title}</h3>
      {children}
    </div>
  );
}
