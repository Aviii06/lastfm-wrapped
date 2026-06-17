import { readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { initDb, getDb } from "./db.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "data");
const EXPORT_DIR = join(DATA_DIR, "export");

function migrate() {
  console.log("Initializing database...");
  const db = initDb();

  // Check if already migrated
  const count = db.prepare("SELECT COUNT(*) as c FROM plays").get();
  if (count.c > 0) {
    console.log(`Database already has ${count.c} plays. Skipping migration.`);
    console.log("Drop data/music.db to re-migrate.");
    return;
  }

  // Load daily-play-counts.json
  const playsPath = join(EXPORT_DIR, "daily-play-counts.json");
  if (!existsSync(playsPath)) {
    console.log("No daily-play-counts.json found. Import CSV first.");
    return;
  }
  const plays = JSON.parse(readFileSync(playsPath, "utf-8"));
  console.log(`Loading ${plays.length} play entries...`);

  const insertArtist = db.prepare("INSERT OR IGNORE INTO artists (name, image_url) VALUES (?, ?)");
  const insertAlbum = db.prepare("INSERT OR IGNORE INTO albums (title, artist_id, image_url) VALUES (?, ?, ?)");
  const insertTrack = db.prepare("INSERT OR IGNORE INTO tracks (title, artist_id, album_id, genre, year) VALUES (?, ?, ?, ?, ?)");
  const insertPlay = db.prepare("INSERT INTO plays (date, artist_id, track_id, album_id, count, duration_ms, source, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");

  const getArtist = db.prepare("SELECT id FROM artists WHERE name = ?");
  const getAlbum = db.prepare("SELECT id FROM albums WHERE title = ? AND artist_id = ?");
  const getTrack = db.prepare("SELECT id FROM tracks WHERE title = ? AND artist_id = ? AND COALESCE(album_id, -1) = ?");

  let inserted = 0;
  const tx = db.transaction(() => {
    for (const p of plays) {
      // Artist
      insertArtist.run(p.a, "");
      const artistId = getArtist.get(p.a).id;

      // Album
      let albumId = null;
      if (p.al) {
        insertAlbum.run(p.al, artistId, "");
        albumId = getAlbum.get(p.al, artistId).id;
      }

      // Track
      const genre = p.g || "";
      const year = p.y || "";
      insertTrack.run(p.t, artistId, albumId, genre, year);
      const trackId = getTrack.get(p.t, artistId, albumId ?? -1).id;

      // Play
      insertPlay.run(p.d, artistId, trackId, albumId, p.n, p.ms || 0, p.src || "apple_music", p.img || "");
      inserted++;
      if (inserted % 10000 === 0) console.log(`  ${inserted.toLocaleString()} entries...`);
    }
  });
  tx();
  console.log(`Migrated ${inserted.toLocaleString()} play entries.`);
}

// Also update artist images from artist-images.json
function migrateImages() {
  const db = getDb();
  const path = join(EXPORT_DIR, "artist-images.json");
  if (!existsSync(path)) return;
  const images = JSON.parse(readFileSync(path, "utf-8"));
  const update = db.prepare("UPDATE artists SET image_url = ? WHERE name = ?");
  let count = 0;
  for (const [name, url] of Object.entries(images)) {
    update.run(url, name);
    count++;
  }
  console.log(`Updated ${count} artist images.`);
}

function migrateAlbums() {
  const db = getDb();
  const path = join(EXPORT_DIR, "top-albums.json");
  if (!existsSync(path)) return;
  const albums = JSON.parse(readFileSync(path, "utf-8"));
  const update = db.prepare("UPDATE albums SET image_url = ? WHERE title = ? AND artist_id = (SELECT id FROM artists WHERE name = ?)");
  let count = 0;
  for (const a of albums) {
    if (!a.img) continue;
    const r = update.run(a.img, a.album, a.artist);
    count += r.changes;
  }
  console.log(`Updated ${count} album images.`);
}

migrate();
migrateImages();
migrateAlbums();
console.log("Migration complete.");
