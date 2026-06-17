import type { PlayCount } from "../types";

interface Props {
  data: { artist: string; track: string; plays: number; img?: string }[];
  playCounts: PlayCount[];
}

export default function TopTracks({ data, playCounts }: Props) {
  const top25 = data.slice(0, 25);
  const maxPlays = top25[0]?.plays ?? 1;

  function getImage(artist: string, track: string) {
    // Search playCounts for img
    const match = playCounts.find(p => p.a === artist && p.t === track && p.img);
    return match?.img || "";
  }

  return (
    <div>
      <div style={{ background: "#0e0e1e", borderRadius: 14, padding: 24, border: "1px solid #1a1a32", marginBottom: 24 }}>
        <h3 style={{ margin: "0 0 20px 0", fontSize: 16, fontWeight: 600, color: "#eaeaea" }}>Top Tracks</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {top25.map((t, i) => {
            const img = t.img || getImage(t.artist, t.track);
            const width = (t.plays / maxPlays) * 100;
            const colors = ["#f43f5e", "#0ea5e9", "#8b5cf6", "#10b981", "#f59e0b"];
            const color = colors[i % colors.length];

            return (
              <div key={`${t.artist}|${t.track}`} style={{ display: "flex", alignItems: "center", gap: 12, height: 52 }}>
                <div style={{ width: 28, textAlign: "right", color: "#52525b", fontSize: 13, fontWeight: 600, flexShrink: 0 }}>
                  {i + 1}
                </div>
                <div style={{ width: 40, height: 40, borderRadius: 6, overflow: "hidden", flexShrink: 0, background: "#14142a" }}>
                  {img ? (
                    <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} loading="lazy" />
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: 18, color: "#333" }}>🎵</div>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#e4e4e7", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {t.track}
                  </div>
                  <div style={{ fontSize: 11, color: "#71717a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {t.artist}
                  </div>
                </div>
                <div style={{ flex: 1, height: 8, background: "#121224", borderRadius: 4, overflow: "hidden", minWidth: 80 }}>
                  <div style={{ height: "100%", width: `${Math.max(width, 0.5)}%`, background: color, borderRadius: 4, transition: "width 0.5s" }} />
                </div>
                <div style={{ width: 56, textAlign: "right", fontSize: 13, fontWeight: 700, color, flexShrink: 0 }}>
                  {t.plays.toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ background: "#0e0e1e", borderRadius: 14, padding: 24, border: "1px solid #1a1a32" }}>
        <h3 style={{ margin: "0 0 16px 0", fontSize: 16, fontWeight: 600, color: "#eaeaea" }}>All Tracks</h3>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #1e1e32" }}>
                <th style={{ width: 64 }}></th>
                <th className="th">Track</th>
                <th className="th">Artist</th>
                <th className="th" style={{ textAlign: "right" }}>Plays</th>
              </tr>
            </thead>
            <tbody>
              {data.slice(0, 100).map((t, i) => (
                <tr key={`${t.artist}|${t.track}`} style={{ borderBottom: "1px solid #121224" }}>
                  <td style={{ padding: "6px 8px" }}>
                    {t.img ? (
                      <img src={t.img} alt="" style={{ width: 32, height: 32, borderRadius: 4, objectFit: "cover" }} loading="lazy" />
                    ) : (
                      <div style={{ width: 32, height: 32, borderRadius: 4, background: "#14142a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: "#333" }}>🎵</div>
                    )}
                  </td>
                  <td style={{ padding: "8px 12px", fontSize: 14, fontWeight: 500, color: "#e4e4e7" }}>{t.track}</td>
                  <td style={{ padding: "8px 12px", color: "#a1a1aa", fontSize: 13 }}>{t.artist}</td>
                  <td style={{ padding: "8px 12px", textAlign: "right", fontSize: 14, fontWeight: 600, color: "#f43f5e" }}>{t.plays}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <style>{`.th { text-align: left; padding: 10px 12px; color: #71717a; font-size: 13px; font-weight: 500; } .th:first-child { width: 60px; }`}</style>
    </div>
  );
}
