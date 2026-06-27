# Music Recap

Personal listening stats dashboard — pulls scrobbles from Last.fm and surfaces top
tracks, artists, albums, play counts over time, and reviews.

## Development

```sh
npm install
cp .env.example .env     # fill in your Last.fm creds
npm run migrate          # create the SQLite schema
npm run sync-lastfm      # pull your scrobble history
npm run build-data       # build aggregated data
npm run dev:server       # API server on :3001
npm run dev              # Vite dev server (separate terminal)
```

## Production — run directly on a Linux VM (no Docker)

If your VM is memory-constrained, run the server directly with Node +
systemd instead of Docker.

### 1. Deploy

```sh
git clone <your-repo-url> /opt/music-recap
cd /opt/music-recap
cp .env.example .env    # edit with real secrets
npm install --production
npm run migrate
npm run sync-lastfm     # initial sync
npm run build           # builds the Vite frontend into dist/
```

### 2. systemd service (API server)

```sh
sudo cp systemd/music-recap.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now music-recap
```

Check status: `systemctl status music-recap`
View logs:   `journalctl -fu music-recap`

### 3. Cron job (periodic Last.fm sync)

```sh
crontab -e
```

Add this line (runs every hour):

```
0 * * * * cd /opt/music-recap && /usr/bin/node scripts/sync-lastfm.mjs >> /var/log/music-recap-sync.log 2>&1
```
