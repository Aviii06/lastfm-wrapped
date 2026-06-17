import type { PlayCount } from "../types";

interface Props {
  artist: { name: string; plays: number; tracks: number; img?: string } | null;
  playCounts: PlayCount[];
  onClose: () => void;
}

export default function ArtistDetail({ artist, playCounts, onClose }: Props) {
  if (!artist) return null;

  const trackPlays = new Map<string, number>();
  for (const p of playCounts) {
    if (p.a === artist.name) {
      trackPlays.set(p.t, (trackPlays.get(p.t) || 0) + p.n);
    }
  }
  const tracks = [...trackPlays.entries()]
    .sort((a, b) => b[1] - a[1]);

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 100,
      display: "flex", alignItems: "center", justifyContent: "center",
    }} onClick={onClose}>
      <div style={{
        background: "#0e0e1e", borderRadius: 16, padding: 32, maxWidth: 560, width: "90%",
        maxHeight: "85vh", overflow: "auto", border: "1px solid #1a1a32",
      }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{ float: "right", background: "none", border: "none", color: "#666", fontSize: 20, cursor: "pointer" }}>✕</button>

        <div style={{ display: "flex", gap: 20, marginBottom: 24 }}>
          <div style={{ width: 120, height: 120, borderRadius: "50%", overflow: "hidden", flexShrink: 0, background: "#14142a" }}>
            {artist.img ? (
              <img src={artist.img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: 36, color: "#333" }}>🎤</div>
            )}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ margin: "0 0 4px 0", fontSize: 22, fontWeight: 700, color: "#eaeaea" }}>{artist.name}</h2>
            <div style={{ display: "flex", gap: 16, fontSize: 13, color: "#71717a", marginTop: 8 }}>
              <span>{artist.plays} plays</span>
              <span>{artist.tracks} unique tracks</span>
            </div>
          </div>
        </div>

        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#eaeaea", marginBottom: 12 }}>Top Tracks</div>
          {tracks.length === 0 ? (
            <div style={{ color: "#52525b", fontSize: 13 }}>No track data available.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {tracks.map(([track, plays], i) => (
                <div key={track} style={{ display: "flex", gap: 12, alignItems: "center", padding: "8px 0", borderBottom: "1px solid #121224" }}>
                  <span style={{ color: "#52525b", fontSize: 12, fontWeight: 600, width: 24, textAlign: "right" }}>{i + 1}</span>
                  <span style={{ flex: 1, fontSize: 13, color: "#d4d4d8" }}>{track}</span>
                  <span style={{ fontSize: 13, color: "#71717a" }}>{plays}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
