import Database from "better-sqlite3";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, "..", "data", "music.db");

let db;

export function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
  }
  return db;
}

export function initDb() {
  const d = getDb();
  d.exec(`
    CREATE TABLE IF NOT EXISTS artists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      image_url TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS albums (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      artist_id INTEGER NOT NULL REFERENCES artists(id),
      image_url TEXT DEFAULT '',
      UNIQUE(title, artist_id)
    );

    CREATE TABLE IF NOT EXISTS tracks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      artist_id INTEGER NOT NULL REFERENCES artists(id),
      album_id INTEGER REFERENCES albums(id),
      genre TEXT DEFAULT '',
      year TEXT DEFAULT '',
      UNIQUE(title, artist_id, album_id)
    );

    CREATE TABLE IF NOT EXISTS plays (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      artist_id INTEGER NOT NULL REFERENCES artists(id),
      track_id INTEGER NOT NULL REFERENCES tracks(id),
      album_id INTEGER REFERENCES albums(id),
      count INTEGER DEFAULT 1,
      duration_ms INTEGER DEFAULT 0,
      source TEXT DEFAULT 'apple_music',
      image_url TEXT DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_plays_date ON plays(date);
    CREATE INDEX IF NOT EXISTS idx_plays_artist ON plays(artist_id);
    CREATE INDEX IF NOT EXISTS idx_plays_track ON plays(track_id);

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      album_id INTEGER NOT NULL REFERENCES albums(id),
      rating INTEGER DEFAULT 0 CHECK(rating >= 0 AND rating <= 5),
      notes TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      UNIQUE(album_id)
    );

    CREATE TABLE IF NOT EXISTS sync_state (
      source TEXT PRIMARY KEY,
      last_uts INTEGER DEFAULT 0,
      total INTEGER DEFAULT 0
    );
  `);
  return d;
}
