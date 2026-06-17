import { useState, useMemo } from "react";

export interface SortableItem {
  id: string;
  name: string;           // album name or artist name
  subtitle: string;       // artist name (for albums) or track count (for artists)
  img?: string;
  plays: number;
  tracks?: number;        // for artists: unique tracks; for albums: trackCount
  rank: number;
}

interface Props {
  items: SortableItem[];
  sortOptions: { key: string; label: string }[];
  defaultSort: string;
  placeholder: string;
  imgShape?: "square" | "circle";
  imgFallback: string;
  onItemClick: (item: SortableItem) => void;
}

export default function SortableList({
  items, sortOptions, defaultSort, placeholder, imgShape = "square",
  imgFallback, onItemClick,
}: Props) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState(defaultSort);

  const filtered = useMemo(() => {
    let result = items;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(i =>
        i.name.toLowerCase().includes(q) ||
        i.subtitle.toLowerCase().includes(q)
      );
    }
    const key = sort;
    result.sort((a, b) => {
      if (key === "plays") return b.plays - a.plays;
      if (key === "name") return a.name.localeCompare(b.name);
      if (key === "tracks") return (b.tracks || 0) - (a.tracks || 0);
      return b.plays - a.plays;
    });
    return result.map((item, i) => ({ ...item, rank: i + 1 }));
  }, [items, search, sort]);

  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap", alignItems: "center" }}>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={placeholder}
          style={{
            flex: 1, minWidth: 200, padding: "8px 14px", borderRadius: 8,
            background: "#14142a", border: "1px solid #2a2a44", color: "#e4e4e7",
            fontSize: 13, fontFamily: "inherit",
          }}
        />
        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          style={{
            padding: "8px 12px", borderRadius: 8, cursor: "pointer",
            background: "#14142a", border: "1px solid #2a2a44", color: "#e4e4e7",
            fontSize: 13, fontFamily: "inherit",
          }}
        >
          {sortOptions.map(o => (
            <option key={o.key} value={o.key}>{o.label}</option>
          ))}
        </select>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #1e1e32" }}>
              <th style={{ width: 64 }}></th>
              <th style={thStyle}>#</th>
              <th style={thStyle}>Name</th>
              <th style={{ ...thStyle, textAlign: "right" }}>Plays</th>
              {items[0]?.tracks !== undefined && (
                <th style={{ ...thStyle, textAlign: "right" }}>Tracks</th>
              )}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: 32, textAlign: "center", color: "#52525b", fontSize: 13 }}>
                  No results found.
                </td>
              </tr>
            ) : (
              filtered.map(item => (
                <tr
                  key={item.id}
                  onClick={() => onItemClick(item)}
                  style={{ borderBottom: "1px solid #121224", cursor: "pointer" }}
                >
                  <td style={{ padding: "6px 8px" }}>
                    {item.img ? (
                      <img src={item.img} alt="" style={{
                        width: 36, height: 36,
                        borderRadius: imgShape === "circle" ? "50%" : 6,
                        objectFit: "cover",
                      }} loading="lazy" />
                    ) : (
                      <div style={{
                        width: 36, height: 36,
                        borderRadius: imgShape === "circle" ? "50%" : 6,
                        background: "#14142a", display: "flex", alignItems: "center",
                        justifyContent: "center", fontSize: 16, color: "#333",
                      }}>{imgFallback}</div>
                    )}
                  </td>
                  <td style={{ padding: "8px 4px", color: "#52525b", fontSize: 12, fontWeight: 600, width: 36, textAlign: "center" }}>
                    {item.rank}
                  </td>
                  <td style={{ padding: "8px 12px" }}>
                    <div style={{ fontSize: 14, fontWeight: 500, color: "#e4e4e7" }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: "#71717a" }}>{item.subtitle}</div>
                  </td>
                  <td style={{ padding: "8px 12px", textAlign: "right", fontSize: 14, fontWeight: 600, color: "#f43f5e" }}>
                    {item.plays.toLocaleString()}
                  </td>
                  {item.tracks !== undefined && (
                    <td style={{ padding: "8px 12px", textAlign: "right", color: "#a1a1aa", fontSize: 13 }}>
                      {item.tracks}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  textAlign: "left", padding: "10px 12px", color: "#71717a",
  fontSize: 13, fontWeight: 500,
};
