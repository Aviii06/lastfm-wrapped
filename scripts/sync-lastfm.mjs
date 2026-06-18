import { dirname, join } from "path";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { initDb, getDb } from "../server/db.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

function loadEnv() {
  const env = { ...process.env };
  try {
    const raw = readFileSync(join(__dirname, "..", ".env"), "utf-8");
    for (const line of raw.split("\n")) {
      const [k, ...rest] = line.split("=");
      if (k && rest.length) env[k.trim()] = rest.join("=").trim();
    }
  } catch {
    // .env file optional when env vars are set in container
  }
  return env;
}

const env = loadEnv();
const API_KEY = env.LASTFM_API_KEY;
const USERNAME = env.LASTFM_USERNAME;
const SK = env.LASTFM_SESSION_KEY;
const BASE = "https://ws.audioscrobbler.com/2.0/";

if (!API_KEY || !USERNAME || !SK) {
  console.error("Missing Last.fm credentials in .env");
  process.exit(1);
}

async function lastfmCall(params) {
  const url = BASE + "?" + new URLSearchParams({ ...params, api_key: API_KEY, format: "json", sk: SK });
  const res = await fetch(url);
  return res.json();
}

const MONTHS = {
  Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
  Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12",
};

function parseLastfmDate(dateStr) {
  const parts = dateStr.split(",")[0].trim().split(" ");
  if (parts.length !== 3) return dateStr.split(",")[0].trim();
  const [day, mon, year] = parts;
  return `${year}-${MONTHS[mon]}-${String(day).padStart(2, "0")}`;
}

async function main() {
  const db = getDb();
  initDb();

  // Find last synced uts from DB
  const lastSync = db.prepare("SELECT last_uts, total FROM sync_state WHERE source = 'lastfm'").get()
    || { last_uts: 0, total: 0 };

  console.log(`Last sync: uts ${lastSync.last_uts} (${new Date(lastSync.last_uts * 1000).toISOString()})`);
  console.log(`Previously synced: ${lastSync.total} scrobbles\n`);

  const insArt = db.prepare("INSERT OR IGNORE INTO artists (name) VALUES (?)");
  const insAlbum = db.prepare("INSERT OR IGNORE INTO albums (title, artist_id, image_url) VALUES (?, ?, ?)");
  const insTrack = db.prepare("INSERT OR IGNORE INTO tracks (title, artist_id, album_id) VALUES (?, ?, ?)");
  const insPlay = db.prepare("INSERT OR IGNORE INTO plays (date, artist_id, track_id, album_id, count, duration_ms, source, image_url) VALUES (?, ?, ?, ?, 1, 0, 'lastfm', ?)");
  const getArt = db.prepare("SELECT id FROM artists WHERE name = ?");
  const getAl = db.prepare("SELECT id FROM albums WHERE title = ? AND artist_id = ?");
  const getTr = db.prepare("SELECT id FROM tracks WHERE title = ? AND artist_id = ? AND COALESCE(album_id, -1) = ?");

  let page = 1;
  let newCount = 0;
  let maxUts = lastSync.last_uts;
  let done = false;

  while (!done) {
    const res = await lastfmCall({ method: "user.getrecenttracks", user: USERNAME, page, limit: 200, extended: 1 });
    if (res.error) {
      console.error(`API Error (page ${page}): ${res.message}`);
      break;
    }

    const tracks = res.recenttracks?.track || [];
    if (tracks.length === 0) break;

    let added = 0;
    for (const t of tracks) {
      if (t["@attr"]?.nowplaying) continue;
      if (!t.date?.uts) continue;

      const uts = parseInt(t.date.uts, 10);
      if (uts <= lastSync.last_uts) {
        done = true;
        break;
      }

      const artist = t.artist.name || t.artist["#text"] || "Unknown";
      const track = t.name;
      const album = t.album?.["#text"] || "";
      const img = t.image?.slice(-1)[0]?.["#text"] || "";
      const date = parseLastfmDate(t.date["#text"]);

      // Upsert artist
      insArt.run(artist);
      const artId = getArt.get(artist).id;

      // Upsert album
      let albId = null;
      if (album) {
        insAlbum.run(album, artId, img);
        albId = getAl.get(album, artId).id;
      }

      // Upsert track
      insTrack.run(track, artId, albId);
      const trId = getTr.get(track, artId, albId ?? -1).id;

      // Insert play
      insPlay.run(date, artId, trId, albId, img);
      added++;
      newCount++;
      if (uts > maxUts) maxUts = uts;
    }

    console.log(`  Page ${page}: ${tracks.length} tracks, ${added} new`);

    if (tracks.length < 200) done = true;
    else page++;

    await new Promise((r) => setTimeout(r, 300));
  }

  // Update sync state
  db.prepare("INSERT OR REPLACE INTO sync_state (source, last_uts, total) VALUES ('lastfm', ?, ?)")
    .run(maxUts, lastSync.total + newCount);

  console.log(`\nDone! ${newCount} new scrobbles. Total: ${lastSync.total + newCount}`);
}

main().catch((e) => { console.error("Fatal:", e); process.exit(1); });
