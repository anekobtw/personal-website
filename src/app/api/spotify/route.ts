import { connection } from "next/server";
import type { ListeningState } from "@/lib/spotify-types";

const API = "https://api.spotify.com/v1/me/player";
let token: { value: string; expiresAt: number } | undefined;
let snapshot: { value: Promise<ListeningState>; expiresAt: number } | undefined;
let retryAt = 0;

type SpotifyTrack = {
  type: string;
  is_local?: boolean;
  name: string;
  artists: { name: string }[];
  album: { name: string; images: { url: string }[] };
  external_urls: { spotify?: string };
  duration_ms: number;
};

function trackData(track: SpotifyTrack, progress: number): ListeningState["track"] {
  if (track.type !== "track" || track.is_local || !track.external_urls.spotify) return undefined;
  return {
    title: track.name,
    artist: track.artists.map((artist) => artist.name).join(", "),
    album: track.album.name,
    artwork: track.album.images[0]?.url ?? null,
    url: track.external_urls.spotify,
    duration: track.duration_ms,
    progress,
  };
}

async function readListeningState(): Promise<ListeningState> {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;
  const empty = (status: ListeningState["status"]): ListeningState => ({ status, updatedAt: Date.now() });
  if (!clientId || !clientSecret || !refreshToken) return empty("unconfigured");
  if (Date.now() < retryAt) return empty("unavailable");

  async function spotifyFetch(url: string, options?: RequestInit) {
    const response = await fetch(url, { ...options, cache: "no-store", signal: AbortSignal.timeout(5_000) });
    if (response.status === 429) {
      retryAt = Date.now() + (Number(response.headers.get("retry-after")) || 60) * 1_000;
    }
    if (!response.ok) throw new Error(`Spotify HTTP ${response.status}`);
    return response;
  }

  try {
    if (!token || token.expiresAt <= Date.now()) {
      const response = await spotifyFetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken }),
      });
      const auth: { access_token: string; expires_in: number } = await response.json();
      token = { value: auth.access_token, expiresAt: Date.now() + (auth.expires_in - 60) * 1_000 };
    }
    const headers = { Authorization: `Bearer ${token.value}` };
    const response = await spotifyFetch(`${API}/currently-playing`, { headers });
    if (response.status !== 204) {
      const current: { is_playing: boolean; progress_ms: number | null; item: SpotifyTrack | null } = await response.json();
      const track = current.item ? trackData(current.item, current.progress_ms ?? 0) : undefined;
      if (track) return { status: current.is_playing ? "playing" : "paused", track, updatedAt: Date.now() };
    }
    const recentResponse = await spotifyFetch(`${API}/recently-played?limit=1`, { headers });
    const recent: { items: { track: SpotifyTrack }[] } = await recentResponse.json();
    const track = recent.items[0] ? trackData(recent.items[0].track, 0) : undefined;
    return track ? { status: "recent", track, updatedAt: Date.now() } : empty("offline");
  } catch {
    token = undefined;
    return empty("unavailable");
  }
}

export async function GET() {
  await connection();
  // Share in-flight requests and briefly cache the public snapshot across visitors.
  if (!snapshot || snapshot.expiresAt <= Date.now()) {
    snapshot = { value: readListeningState(), expiresAt: Date.now() + 15_000 };
  }
  const state = await snapshot.value;
  return Response.json(state, {
    status: state.status === "unavailable" ? 503 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
