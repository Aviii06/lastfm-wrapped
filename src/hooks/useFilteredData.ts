import { useState, useEffect } from "react";
import type { PlayCount, FilteredData, AlbumEntry } from "../types";

const API = (import.meta.env.VITE_API_BASE ?? "http://localhost:3001") + "/api";
const STATIC = import.meta.env.BASE_URL + "data/";
export type Source = "all" | "apple_music" | "lastfm";

async function fetchJson(url: string): Promise<any> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

function filterSource(entry: PlayCount, source: Source): boolean {
  if (source === "all") return true;
  if (source === "apple_music") return entry.src === "apple_music" || entry.src === "both";
  if (source === "lastfm") return entry.src === "lastfm" || entry.src === "both";
  return true;
}

export function useFilteredData(
  startDate: string,
  endDate: string,
  source: Source,
  topN: number = 25
): { data: FilteredData | null; loading: boolean; error: string | null } {
  const [allData, setAllData] = useState<PlayCount[] | null>(null);
  const [albums, setAlbums] = useState<AlbumEntry[]>([]);
  const [images, setImages] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);

    // Try API first, fall back to static JSON
    const fetchFrom = async (base: string) => {
      const [plays, alb, img] = await Promise.all([
        fetchJson(base + "play-counts"),
        fetchJson(base + "top-albums"),
        fetchJson(base + "artist-images"),
      ]);
      return { plays, alb, img };
    };

    fetchFrom(API)
      .then(({ plays, alb, img }) => {
        setAllData(plays as PlayCount[]);
        setAlbums(alb as AlbumEntry[]);
        setImages(img as Record<string, string>);
        setLoading(false);
      })
      .catch(() => {
        // Fall back to static JSON
        return Promise.all([
          fetch(STATIC + "daily-play-counts.json").then(r => r.json()).catch(() => []),
          fetch(STATIC + "top-albums.json").then(r => r.json()).catch(() => []),
          fetch(STATIC + "artist-images.json").then(r => r.json()).catch(() => ({})),
        ]).then(([plays, alb, img]) => {
          setAllData(plays as PlayCount[]);
          setAlbums(alb as AlbumEntry[]);
          setImages(img as Record<string, string>);
          setLoading(false);
        }).catch((e) => {
          setError(e.message);
          setLoading(false);
        });
      });
  }, []);

  if (!allData) return { data: null, loading, error };

  const filtered = allData.filter(
    (e) => e.d >= startDate && e.d <= endDate && filterSource(e, source)
  );

  const trackMap = new Map<string, { artist: string; track: string; plays: number; img?: string }>();
  const artistMap = new Map<string, { name: string; plays: number; tracks: Set<string>; img?: string }>();
  let totalPlays = 0;
  let totalMs = 0;

  for (const e of filtered) {
    const trackKey = `${e.a}|${e.t}`;
    if (trackMap.has(trackKey)) {
      trackMap.get(trackKey)!.plays += e.n;
    } else {
      trackMap.set(trackKey, { artist: e.a, track: e.t, plays: e.n, img: e.img });
    }

    if (artistMap.has(e.a)) {
      const a = artistMap.get(e.a)!;
      a.plays += e.n;
      a.tracks.add(e.t);
    } else {
      artistMap.set(e.a, { name: e.a, plays: e.n, tracks: new Set([e.t]), img: e.img || images[e.a] });
    }

    totalPlays += e.n;
    totalMs += e.ms * e.n;
  }

  const topTracks = [...trackMap.values()]
    .sort((a, b) => b.plays - a.plays)
    .slice(0, Math.min(topN * 4, 200));

  const topArtists = [...artistMap.values()]
    .sort((a, b) => b.plays - a.plays)
    .slice(0, Math.min(topN * 4, 200))
    .map((a) => ({ name: a.name, plays: a.plays, tracks: a.tracks.size, img: a.img }));

  const dates = filtered.map((e) => e.d).sort();

  const data: FilteredData = {
    topTracks,
    topArtists,
    topAlbums: albums,
    artistImages: images,
    totalPlays,
    uniqueArtists: artistMap.size,
    uniqueTracks: trackMap.size,
    totalMs,
    minDate: dates[0] || "",
    maxDate: dates[dates.length - 1] || "",
    filteredPlayCounts: filtered,
  };

  return { data, loading: false, error: null };
}
