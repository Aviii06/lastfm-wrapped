import SortableList, { type SortableItem } from "./SortableList";

interface Props {
  data: { name: string; plays: number; tracks: number; img?: string }[];
  onArtistClick: (artist: Props["data"][0]) => void;
}

export default function TopArtists({ data, onArtistClick }: Props) {
  const top25 = data.slice(0, 25);
  const maxPlays = top25[0]?.plays ?? 1;
  const colors = ["#f43f5e", "#0ea5e9", "#8b5cf6", "#10b981", "#f59e0b"];

  const items: SortableItem[] = data.map((a, i) => ({
    id: a.name,
    name: a.name,
    subtitle: `${a.tracks} unique tracks`,
    img: a.img,
    plays: a.plays,
    tracks: a.tracks,
    rank: i + 1,
  }));

  return (
    <div>
      <div style={{ background: "#0e0e1e", borderRadius: 14, padding: 24, border: "1px solid #1a1a32", marginBottom: 24 }}>
        <h3 style={{ margin: "0 0 20px 0", fontSize: 16, fontWeight: 600, color: "#eaeaea" }}>Top Artists</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {top25.map((a, i) => {
            const width = (a.plays / maxPlays) * 100;
            const color = colors[i % colors.length];
            return (
              <div key={a.name} onClick={() => onArtistClick(a)}
                style={{ display: "flex", alignItems: "center", gap: 12, height: 56, cursor: "pointer", borderRadius: 8, padding: "0 4px" }}>
                <div style={{ width: 28, textAlign: "right", color: "#52525b", fontSize: 13, fontWeight: 600, flexShrink: 0 }}>{i + 1}</div>
                <div style={{ width: 44, height: 44, borderRadius: "50%", overflow: "hidden", flexShrink: 0, background: "#14142a" }}>
                  {a.img ? (
                    <img src={a.img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} loading="lazy" />
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: 20, color: "#333" }}>🎤</div>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#e4e4e7", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</div>
                  <div style={{ fontSize: 11, color: "#52525b" }}>{a.tracks} tracks</div>
                </div>
                <div style={{ flex: 1, height: 10, background: "#121224", borderRadius: 5, overflow: "hidden", minWidth: 80 }}>
                  <div style={{ height: "100%", width: `${Math.max(width, 0.5)}%`, background: color, borderRadius: 5, transition: "width 0.5s" }} />
                </div>
                <div style={{ width: 56, textAlign: "right", fontSize: 14, fontWeight: 700, color, flexShrink: 0 }}>{a.plays.toLocaleString()}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ background: "#0e0e1e", borderRadius: 14, padding: 24, border: "1px solid #1a1a32" }}>
        <h3 style={{ margin: "0 0 16px 0", fontSize: 16, fontWeight: 600, color: "#eaeaea" }}>All Artists</h3>
        <SortableList
          items={items}
          sortOptions={[
            { key: "plays", label: "Most Played" },
            { key: "name", label: "Name A-Z" },
            { key: "tracks", label: "Most Tracks" },
          ]}
          defaultSort="plays"
          placeholder="Search artists..."
          imgShape="circle"
          imgFallback="🎤"
          onItemClick={(item) => {
            const a = data.find(d => d.name === item.id);
            if (a) onArtistClick(a);
          }}
        />
      </div>
    </div>
  );
}
