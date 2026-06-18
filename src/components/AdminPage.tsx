import { useState, useEffect, useMemo } from "react";
import type { AlbumEntry } from "../types";

const API = (import.meta.env.VITE_API_BASE ?? "http://localhost:3001") + "/api";

interface Review {
  id: number;
  album_id: number;
  rating: number;
  notes: string;
  album_title: string;
  artist_name: string;
}

function getToken(): string | null {
  return sessionStorage.getItem("admin_token");
}

function setToken(t: string) {
  sessionStorage.setItem("admin_token", t);
}

interface EditState {
  rating: number;
  notes: string;
  dirty: boolean;
  saving: boolean;
}

export default function AdminPage() {
  const [token, setTokenState] = useState(getToken() || "");
  const [authenticated, setAuthenticated] = useState(!!getToken());
  const [reviews, setReviews] = useState<Review[]>([]);
  const [albums, setAlbums] = useState<AlbumEntry[]>([]);
  const [editing, setEditing] = useState<Record<number, EditState>>({});
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  const doLogin = () => {
    if (!token.trim()) return;
    setToken(token.trim());
    setAuthenticated(true);
  };

  const doLogout = () => {
    sessionStorage.removeItem("admin_token");
    setTokenState("");
    setAuthenticated(false);
  };

  useEffect(() => {
    if (!authenticated) return;
    const tok = getToken();
    if (!tok) return;

    setLoading(true);
    Promise.all([
      fetch(API + "/reviews", { headers: { Authorization: `Bearer ${tok}` } }).then(r => {
        if (!r.ok) throw new Error("Unauthorized");
        return r.json();
      }),
      fetch(API + "/top-albums").then(r => r.json()),
    ])
      .then(([revs, albs]) => {
        const revMap: Record<number, { rating: number; notes: string }> = {};
        for (const r of revs) revMap[r.album_id] = { rating: r.rating, notes: r.notes };
        const init: Record<number, EditState> = {};
        for (const a of albs) {
          if (a.id) init[a.id] = { rating: revMap[a.id]?.rating ?? 0, notes: revMap[a.id]?.notes ?? "", dirty: false, saving: false };
        }
        setReviews(revs);
        setAlbums(albs);
        setEditing(init);
        setStatus("");
        setLoading(false);
      })
      .catch((e) => {
        if (e.message === "Unauthorized") doLogout();
        setStatus("Failed to load. Check your token.");
        setLoading(false);
      });
  }, [authenticated]);

  const updateField = (albumId: number, field: "rating" | "notes", value: number | string) => {
    setEditing(prev => ({
      ...prev,
      [albumId]: { ...prev[albumId], [field]: value, dirty: true },
    }));
  };

  const saveAlbum = async (albumId: number) => {
    const e = editing[albumId];
    if (!e?.dirty || e.saving) return;

    setEditing(prev => ({ ...prev, [albumId]: { ...prev[albumId], saving: true } }));
    const tok = getToken();

    try {
      await fetch(API + "/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${tok}` },
        body: JSON.stringify({ albumId, rating: e.rating, notes: e.notes }),
      });
      setEditing(prev => ({ ...prev, [albumId]: { ...prev[albumId], dirty: false, saving: false } }));
      setStatus("Saved!");
      setTimeout(() => setStatus(""), 2000);
    } catch {
      setEditing(prev => ({ ...prev, [albumId]: { ...prev[albumId], saving: false } }));
      setStatus("Save failed");
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return albums.filter(a => {
      if (!q) return true;
      return a.album.toLowerCase().includes(q) || a.artist.toLowerCase().includes(q);
    });
  }, [albums, search]);

  if (!authenticated) {
    return (
      <div style={{ minHeight: "100vh", background: "#080810", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ background: "#0e0e1e", borderRadius: 16, padding: 40, maxWidth: 400, width: "90%", border: "1px solid #1a1a32" }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: "#eaeaea", margin: "0 0 8px 0" }}>Admin</h1>
          <p style={{ color: "#666", fontSize: 14, marginBottom: 24 }}>Enter your admin token to manage album ratings.</p>
          <input
            type="password" value={token} onChange={e => setTokenState(e.target.value)}
            onKeyDown={e => e.key === "Enter" && doLogin()} placeholder="Admin token"
            style={{ width: "100%", background: "#14142a", border: "1px solid #2a2a44", borderRadius: 8, color: "#e4e4e7", padding: "10px 14px", fontSize: 14, marginBottom: 16, boxSizing: "border-box" }}
          />
          <button onClick={doLogin} style={{ width: "100%", background: "#e94560", color: "#fff", border: "none", borderRadius: 8, padding: "10px 0", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
            Enter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#080810" }}>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: "#eaeaea", margin: 0 }}>Album Reviews Admin</h1>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {status && <span style={{ fontSize: 13, color: status === "Saved!" ? "#22c55e" : "#f87171" }}>{status}</span>}
            <button onClick={doLogout} style={{ background: "#2a2a44", color: "#999", border: "none", borderRadius: 6, padding: "6px 14px", fontSize: 13, cursor: "pointer" }}>Logout</button>
          </div>
        </div>

        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search albums or artists…"
          style={{ width: "100%", background: "#0e0e1e", border: "1px solid #1a1a32", borderRadius: 8, color: "#e4e4e7", padding: "10px 14px", fontSize: 14, marginBottom: 20, boxSizing: "border-box" }}
        />

        {loading ? (
          <div style={{ color: "#666", fontSize: 14 }}>Loading…</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {filtered.map((album) => {
              const albumId = album.id;
              const ed = albumId ? editing[albumId] : undefined;
              const currentRating = ed?.rating ?? 0;
              const currentNotes = ed?.notes ?? "";

              return (
                <div key={`${album.artist}|${album.album}`} style={{ background: "#0e0e1e", borderRadius: 10, padding: "16px 20px", border: "1px solid #1a1a32", display: "flex", gap: 16, alignItems: "flex-start" }}>
                  <div style={{ width: 64, height: 64, borderRadius: 8, overflow: "hidden", flexShrink: 0, background: "#14142a" }}>
                    {album.img ? <img src={album.img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: 24, color: "#333" }}>🎵</div>}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#e4e4e7" }}>{album.album}</div>
                    <div style={{ fontSize: 12, color: "#71717a", marginBottom: 8 }}>{album.artist}</div>
                    {albumId ? (
                      <>
                        <div style={{ display: "flex", gap: 2, marginBottom: 6 }}>
                          {[1, 2, 3, 4, 5].map(i => (
                            <span key={i} onClick={() => updateField(albumId, "rating", i)} style={{ fontSize: 20, cursor: "pointer", userSelect: "none", opacity: i <= currentRating ? 1 : 0.3 }}>★</span>
                          ))}
                          {currentRating > 0 && <span onClick={() => updateField(albumId, "rating", 0)} style={{ fontSize: 12, color: "#666", cursor: "pointer", marginLeft: 6, lineHeight: "20px" }}>clear</span>}
                        </div>
                        <textarea value={currentNotes} onChange={e => updateField(albumId, "notes", e.target.value)} placeholder="Notes…"
                          rows={2} style={{ width: "100%", background: "#14142a", border: "1px solid #1e1e32", borderRadius: 6, color: "#e4e4e7", padding: "8px 10px", fontSize: 12, resize: "vertical", fontFamily: "inherit", boxSizing: "border-box" }} />
                        {ed?.dirty && (
                          <button onClick={() => saveAlbum(albumId)} disabled={ed.saving}
                            style={{ background: "#f43f5e", color: "#fff", border: "none", borderRadius: 6, padding: "5px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", marginTop: 6 }}>
                            {ed.saving ? "Saving…" : "Save"}
                          </button>
                        )}
                      </>
                    ) : (
                      <div style={{ fontSize: 12, color: "#52525b" }}>Album ID not available — cannot edit.</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
