export interface PlayCount {
  d: string;
  a: string;
  t: string;
  n: number;
  ms: number;
  src: "apple_music" | "lastfm" | "both";
  al?: string;
  img?: string;
}

export interface AlbumEntry {
  id?: number;
  artist: string;
  album: string;
  img: string;
  plays: number;
  tracks: string[];
  trackCount: number;
}

export interface FilteredData {
  topTracks: { artist: string; track: string; plays: number; img?: string }[];
  topArtists: { name: string; plays: number; tracks: number; img?: string }[];
  topAlbums: AlbumEntry[];
  artistImages: Record<string, string>;
  totalPlays: number;
  uniqueArtists: number;
  uniqueTracks: number;
  totalMs: number;
  minDate: string;
  maxDate: string;
  filteredPlayCounts: PlayCount[];
}
