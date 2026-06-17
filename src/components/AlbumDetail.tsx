import { useState, useEffect } from "react";
import type { AlbumEntry, PlayCount } from "../types";

const API = "http://localhost:3001/api";

interface Props {
  album: AlbumEntry | null;
  playCounts: PlayCount[];
  onClose: () => void;
}

export default function AlbumDetail({ album, playCounts, onClose }: Props) {
  const [review, setReview] = useState({ rating: 0, notes: "" });
  const [savedReview, setSavedReview] = useState({ rating: 0, notes: "" });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!album) return;
    fetch(`${API}/reviews/${encodeURIComponent(album.artist)}/${encodeURIComponent(album.album)}`)
      .then(r => r.json())
      .then(r => {
        const d = { rating: r.rating || 0, notes: r.notes || "" };
        setReview(d);
        setSavedReview(d);
        setDirty(false);
      })
      .catch(() => {});
  }, [album]);

  if (!album) return null;

  const trackPlays = new Map<string, number>();
  for (const p of playCounts) {
    if (p.a === album.artist && p.al === album.album) {
      trackPlays.set(p.t, (trackPlays.get(p.t) || 0) + p.n);
    }
  }
  const tracks = [...trackPlays.entries()].sort((a, b) => b[1] - a[1]);

  const doSave = async () => {
    setSaving(true);
    await fetch(`${API}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        artist: album.artist,
        album: album.album,
        rating: review.rating,
        notes: review.notes,
      }),
    });
    setSavedReview({ rating: review.rating, notes: review.notes });
    setDirty(false);
    setSaving(false);
  };

  const setRating = (r: number) => {
    setReview(prev => ({ ...prev, rating: r }));
    setDirty(true);
  };
  const setNotes = (text: string) => {
    setReview(prev => ({ ...prev, notes: text }));
    setDirty(true);
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 100,
      display: "flex", alignItems: "center", justifyContent: "center",
    }} onClick={onClose}>
      <div style={{
        background: "#0e0e1e", borderRadius: 16, padding: 32, maxWidth: 600, width: "90%",
        maxHeight: "85vh", overflow: "auto", border: "1px solid #1a1a32",
      }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{ float: "right", background: "none", border: "none", color: "#666", fontSize: 20, cursor: "pointer" }}>✕</button>

        <div style={{ display: "flex", gap: 20, marginBottom: 24 }}>
          <div style={{ width: 140, height: 140, borderRadius: 12, overflow: "hidden", flexShrink: 0, background: "#14142a" }}>
            {album.img ? (
              <img src={album.img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: 40, color: "#333" }}>🎵</div>
            )}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ margin: "0 0 4px 0", fontSize: 22, fontWeight: 700, color: "#eaeaea" }}>{album.album}</h2>
            <p style={{ margin: 0, color: "#a1a1aa", fontSize: 14 }}>{album.artist}</p>
            <div style={{ marginTop: 12, display: "flex", gap: 16, fontSize: 13, color: "#71717a" }}>
              <span>{album.plays} plays</span>
              <span>{album.trackCount} unique tracks</span>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, color: "#666", marginBottom: 8 }}>Your Rating</div>
          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            {[1,2,3,4,5].map(i => (
              <span key={i} onClick={() => setRating(i)}
                style={{ fontSize: 28, cursor: "pointer", userSelect: "none", opacity: i <= review.rating ? 1 : 0.25 }}>
                ★
              </span>
            ))}
            {review.rating > 0 && (
              <span onClick={() => setRating(0)} style={{ fontSize: 14, color: "#666", cursor: "pointer", marginLeft: 8 }}>clear</span>
            )}
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 12, color: "#666", marginBottom: 8 }}>Notes</div>
          <textarea value={review.notes} onChange={e => setNotes(e.target.value)}
            placeholder="Write your thoughts about this album..."
            rows={3}
            style={{
              width: "100%", background: "#14142a", border: "1px solid #1e1e32", borderRadius: 8,
              color: "#e4e4e7", padding: 12, fontSize: 13, resize: "vertical", fontFamily: "inherit",
            }}
          />
        </div>

        <div style={{ marginBottom: 24 }}>
          <button
            onClick={doSave}
            disabled={!dirty || saving}
            style={{
              background: dirty ? "#f43f5e" : "#2a2a44",
              color: dirty ? "#fff" : "#666",
              border: "none",
              borderRadius: 8,
              padding: "8px 20px",
              fontSize: 13,
              fontWeight: 600,
              cursor: dirty ? "pointer" : "default",
              fontFamily: "inherit",
            }}
          >
            {saving ? "Saving…" : dirty ? "Save Review" : "Saved ✓"}
          </button>
        </div>

        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#eaeaea", marginBottom: 12 }}>Tracks</div>
          {tracks.length === 0 ? (
            <div style={{ color: "#52525b", fontSize: 13 }}>No track data available.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {tracks.map(([track, plays]) => (
                <div key={track} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "1px solid #121224" }}>
                  <span style={{ fontSize: 13, color: "#d4d4d8" }}>{track}</span>
                  <span style={{ fontSize: 13, color: "#71717a" }}>{plays} plays</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
