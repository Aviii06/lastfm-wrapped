import express from "express";
import cors from "cors";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { existsSync } from "fs";
import { getDb, initDb } from "./db.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Ensure DB schema exists on startup
initDb();

const app = express();
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.path} ${res.statusCode} ${ms}ms`);
  });
  next();
});

const ADMIN_TOKEN = process.env.ADMIN_TOKEN;
const PORT = process.env.PORT || 3001;

function requireAdmin(req, res, next) {
  if (!ADMIN_TOKEN) return next();
  const auth = req.headers.authorization;
  if (!auth || auth !== `Bearer ${ADMIN_TOKEN}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

// ---- Aggregated data endpoints ----

app.get("/api/summary", (req, res) => {
  const db = getDb();
  const total = db.prepare("SELECT SUM(count) as total_plays FROM plays").get();
  const artists = db.prepare("SELECT COUNT(DISTINCT artist_id) as n FROM plays").get();
  const tracks = db.prepare("SELECT COUNT(DISTINCT track_id) as n FROM plays").get();
  const dates = db.prepare("SELECT MIN(date) as minD, MAX(date) as maxD FROM plays").get();
  res.json({
    totalPlays: total.total_plays || 0,
    uniqueArtists: artists.n || 0,
    uniqueTracks: tracks.n || 0,
    minDate: dates.minD || "",
    maxDate: dates.maxD || "",
  });
});

app.get("/api/top-tracks", (req, res) => {
  const db = getDb();
  const rows = db.prepare(`
    SELECT t.title as track, a.name as artist, SUM(p.count) as plays,
      (SELECT p2.image_url FROM plays p2 WHERE p2.track_id = t.id AND p2.image_url != '' LIMIT 1) as img
    FROM plays p
    JOIN tracks t ON t.id = p.track_id
    JOIN artists a ON a.id = p.artist_id
    GROUP BY t.id
    ORDER BY plays DESC
    LIMIT 200
  `).all();
  res.json(rows);
});

app.get("/api/top-artists", (req, res) => {
  const db = getDb();
  const rows = db.prepare(`
    SELECT a.name, SUM(p.count) as plays,
      COUNT(DISTINCT t.id) as tracks,
      a.image_url as img
    FROM plays p
    JOIN artists a ON a.id = p.artist_id
    JOIN tracks t ON t.id = p.track_id
    GROUP BY a.id
    ORDER BY plays DESC
    LIMIT 200
  `).all();
  res.json(rows);
});

app.get("/api/top-albums", (req, res) => {
  const db = getDb();
  const rows = db.prepare(`
    SELECT al.id, al.title as album, a.name as artist, SUM(p.count) as plays,
      COUNT(DISTINCT t.id) as trackCount,
      al.image_url as img
    FROM plays p
    JOIN artists a ON a.id = p.artist_id
    JOIN tracks t ON t.id = p.track_id
    LEFT JOIN albums al ON al.id = p.album_id
    GROUP BY al.id
    ORDER BY plays DESC
    LIMIT 100
  `).all();
  res.json(rows);
});

app.get("/api/play-counts", (req, res) => {
  const db = getDb();
  const rows = db.prepare(`
    SELECT p.date as d, a.name as a, t.title as t, p.count as n,
      p.duration_ms as ms, p.source as src,
      al.title as al, t.genre as g, t.year as y,
      p.image_url as img
    FROM plays p
    JOIN artists a ON a.id = p.artist_id
    JOIN tracks t ON t.id = p.track_id
    LEFT JOIN albums al ON al.id = p.album_id
    ORDER BY p.date, a.name, t.title
  `).all();
  res.json(rows);
});

app.get("/api/artist-images", (req, res) => {
  const db = getDb();
  const rows = db.prepare(`
    SELECT name, image_url FROM artists WHERE image_url != ''
  `).all();
  const map = {};
  for (const r of rows) map[r.name] = r.image_url;
  res.json(map);
});

app.get("/api/artist/:name/tracks", (req, res) => {
  const db = getDb();
  const rows = db.prepare(`
    SELECT t.title as track, SUM(p.count) as plays
    FROM plays p
    JOIN tracks t ON t.id = p.track_id
    JOIN artists a ON a.id = p.artist_id
    WHERE a.name = ?
    GROUP BY t.id
    ORDER BY plays DESC
  `).all(req.params.name);
  res.json(rows);
});

app.get("/api/album/:artist/:album/tracks", (req, res) => {
  const db = getDb();
  const rows = db.prepare(`
    SELECT t.title as track, SUM(p.count) as plays
    FROM plays p
    JOIN tracks t ON t.id = p.track_id
    JOIN artists a ON a.id = p.artist_id
    JOIN albums al ON al.id = p.album_id
    WHERE a.name = ? AND al.title = ?
    GROUP BY t.id
    ORDER BY plays DESC
  `).all(req.params.artist, req.params.album);
  res.json(rows);
});

// ---- Reviews & Ratings ----

app.get("/api/reviews", (req, res) => {
  const db = getDb();
  const rows = db.prepare(`
    SELECT r.*, al.title as album_title, a.name as artist_name
    FROM reviews r
    JOIN albums al ON al.id = r.album_id
    JOIN artists a ON a.id = al.artist_id
  `).all();
  res.json(rows);
});

app.post("/api/reviews", requireAdmin, (req, res) => {
  const db = getDb();
  const { albumId, rating, notes, artist, album } = req.body;
  let id = albumId;

  // Resolve by artist+album if no id provided
  if (!id && artist && album) {
    const row = db.prepare(`
      SELECT al.id FROM albums al
      JOIN artists a ON a.id = al.artist_id
      WHERE a.name = ? AND al.title = ?
    `).get(artist, album);
    if (row) id = row.id;
  }

  if (!id) return res.status(400).json({ error: "Album not found" });

  const existing = db.prepare("SELECT id FROM reviews WHERE album_id = ?").get(id);
  if (existing) {
    db.prepare("UPDATE reviews SET rating = ?, notes = ?, updated_at = datetime('now') WHERE id = ?")
      .run(rating ?? 0, notes ?? "", existing.id);
  } else {
    db.prepare("INSERT INTO reviews (album_id, rating, notes) VALUES (?, ?, ?)")
      .run(id, rating ?? 0, notes ?? "");
  }
  res.json({ ok: true });
});

app.delete("/api/reviews/:albumId", requireAdmin, (req, res) => {
  const db = getDb();
  db.prepare("DELETE FROM reviews WHERE album_id = ?").run(req.params.albumId);
  res.json({ ok: true });
});

app.get("/api/reviews/:artist/:album", (req, res) => {
  const db = getDb();
  const row = db.prepare(`
    SELECT r.* FROM reviews r
    JOIN albums al ON al.id = r.album_id
    JOIN artists a ON a.id = al.artist_id
    WHERE a.name = ? AND al.title = ?
  `).get(req.params.artist, req.params.album);
  res.json(row || { rating: 0, notes: "" });
});

// Serve built frontend if dist/ exists (production mode)
const distPath = join(__dirname, "..", "dist");
if (existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get("/{*splat}", (req, res) => {
    if (!req.path.startsWith("/api")) {
      res.sendFile(join(distPath, "index.html"));
    }
  });
}

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
