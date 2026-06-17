import type { AlbumEntry, PlayCount } from "../types";
import SortableList, { type SortableItem } from "./SortableList";

interface Props {
  data: AlbumEntry[];
  playCounts: PlayCount[];
  onAlbumClick: (album: AlbumEntry) => void;
}

export default function TopAlbums({ data, playCounts, onAlbumClick }: Props) {
  const top25 = data.slice(0, 25);

  const items: SortableItem[] = data.map((a, i) => ({
    id: `${a.artist}|${a.album}`,
    name: a.album,
    subtitle: a.artist,
    img: a.img,
    plays: a.plays,
    tracks: a.trackCount,
    rank: i + 1,
  }));

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16, marginBottom: 32 }}>
        {top25.map((a, i) => (
          <div
            key={`${a.artist}|${a.album}`}
            onClick={() => onAlbumClick(a)}
            style={{
              background: "#0e0e1e", borderRadius: 14, padding: 0, border: "1px solid #1a1a32",
              overflow: "hidden", cursor: "pointer", transition: "border-color 0.2s",
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = "#f43f5e")}
            onMouseLeave={e => (e.currentTarget.style.borderColor = "#1a1a32")}
          >
            <div style={{ aspectRatio: "1", background: "#14142a", overflow: "hidden", position: "relative" }}>
              {a.img ? (
                <img src={a.img} alt={a.album} style={{ width: "100%", height: "100%", objectFit: "cover" }} loading="lazy" />
              ) : (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "#333", fontSize: 40 }}>🎵</div>
              )}
              <div style={{ position: "absolute", top: 8, left: 8, background: "rgba(0,0,0,0.7)", color: "#f43f5e", borderRadius: 6, padding: "2px 8px", fontSize: 12, fontWeight: 700 }}>#{i + 1}</div>
            </div>
            <div style={{ padding: 14 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#e4e4e7", lineHeight: 1.3, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.album}</div>
              <div style={{ fontSize: 12, color: "#a1a1aa", marginBottom: 4 }}>{a.artist}</div>
              <div style={{ display: "flex", gap: 12, fontSize: 12, color: "#71717a" }}>
                <span>{a.plays} plays</span>
                <span>{a.trackCount} tracks</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: "#0e0e1e", borderRadius: 14, padding: 24, border: "1px solid #1a1a32" }}>
        <h3 style={{ margin: "0 0 16px 0", fontSize: 16, fontWeight: 600, color: "#eaeaea" }}>All Albums</h3>
        <SortableList
          items={items}
          sortOptions={[
            { key: "plays", label: "Most Played" },
            { key: "name", label: "Name A-Z" },
            { key: "tracks", label: "Most Tracks" },
          ]}
          defaultSort="plays"
          placeholder="Search albums or artists..."
          imgShape="square"
          imgFallback="🎵"
          onItemClick={(item) => {
            const a = data.find(d => d.artist === item.subtitle && d.album === item.name);
            if (a) onAlbumClick(a);
          }}
        />
      </div>
    </div>
  );
}
