"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { ListeningState } from "@/lib/spotify-types";

const labels = {
  playing: "Now playing",
  paused: "On pause",
  recent: "Last played",
  offline: "Off the record",
  unconfigured: "Not connected yet",
  unavailable: "Signal interrupted",
};

function timestamp(ms: number) {
  const seconds = Math.floor(Math.max(0, ms) / 1_000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function SpotifyMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-4"
      aria-hidden="true"
    >
      <path d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24Zm5.5 17.3a.75.75 0 0 1-1.03.25c-2.82-1.72-6.37-2.1-10.55-1.14a.75.75 0 1 1-.34-1.46c4.58-1.05 8.51-.61 11.67 1.32.35.22.46.68.25 1.03Zm1.47-3.27a.94.94 0 0 1-1.29.31c-3.22-1.98-8.13-2.55-11.94-1.39a.94.94 0 1 1-.55-1.8c4.36-1.32 9.77-.68 13.47 1.59.44.27.58.85.31 1.29Zm.12-3.4C15.23 8.34 8.87 8.13 5.19 9.25a1.13 1.13 0 0 1-.66-2.15c4.22-1.28 11.24-1.03 15.71 1.62a1.13 1.13 0 0 1-1.15 1.94Z" />
    </svg>
  );
}

export function Spotify() {
  const [state, setState] = useState<ListeningState | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    let active = true;
    let pending = false;
    let controller: AbortController | undefined;
    async function refresh() {
      if (document.hidden || pending) return;
      pending = true;
      controller = new AbortController();
      const timeout = window.setTimeout(() => controller?.abort(), 18_000);
      try {
        const response = await fetch("/api/spotify", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok && response.status !== 503)
          throw new Error("Listening status unavailable");
        const next: ListeningState = await response.json();
        if (active) {
          setState((previous) => ({
            ...next,
            track: next.track ?? previous?.track,
          }));
          setNow(Date.now());
        }
      } catch {
        if (active)
          setState((previous) => ({
            status: "unavailable",
            updatedAt: Date.now(),
            track: previous?.track,
          }));
      } finally {
        window.clearTimeout(timeout);
        pending = false;
      }
    }
    void refresh();
    const poll = window.setInterval(refresh, 15_000);
    const clock = window.setInterval(() => {
      if (!document.hidden) setNow(Date.now());
    }, 1_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      controller?.abort();
      window.clearInterval(poll);
      window.clearInterval(clock);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const track = state?.track;
  const playing = state?.status === "playing";
  const progress = track
    ? Math.min(
        track.duration,
        track.progress + (playing ? Math.max(0, now - state.updatedAt) : 0),
      )
    : 0;
  const branding = (
    <a
      href="https://open.spotify.com"
      target="_blank"
      rel="noreferrer"
      aria-label="Spotify (opens in a new tab)"
      className="flex items-center gap-1.5 text-[9px] text-muted transition-colors hover:text-[#1ed760]"
    >
      <SpotifyMark />
      <span>Spotify</span>
    </a>
  );

  return (
    <aside
      aria-label="What I'm listening to"
      className="listening-deck w-full rounded-2xl border border-white/10 p-5 sm:p-6"
      data-playing={playing}
    >
      <div role="status" className="sr-only">
        {state ? labels[state.status] : "Tuning in"}
      </div>
      <div className="flex items-center gap-4">
        <div className="relative flex size-[76px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-black/25 shadow-lg">
          {track?.artwork ? (
            <a
              href={track.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${track.album} on Spotify`}
              className="absolute inset-0"
            >
              <Image
                src={track.artwork}
                alt={`${track.album} album cover`}
                fill
                sizes="76px"
                unoptimized
                className="object-cover"
              />
            </a>
          ) : (
            <div
              aria-hidden="true"
              className="listening-record flex size-16 items-center justify-center rounded-full border border-white/10"
            >
              <span className="flex size-6 items-center justify-center rounded-full bg-accent/60">
                <span className="size-1.5 rounded-full bg-background" />
              </span>
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          {track ? (
            <>
              <a
                href={track.url}
                target="_blank"
                rel="noreferrer"
                title={track.title}
                className="block truncate text-sm font-medium transition-colors hover:text-accent"
              >
                {track.title}{" "}
                <span aria-hidden="true" className="text-accent">
                  ↗
                </span>
              </a>
              <p
                className="mt-1 truncate text-xs text-muted"
                title={track.artist}
              >
                {track.artist}
              </p>
            </>
          ) : (
            <>
              <p className="truncate text-sm font-medium">Nothing playing</p>
              <p className="mt-1 truncate text-xs text-muted">Spotify</p>
            </>
          )}
          <div aria-hidden="true" className="mt-3 flex h-3 items-end gap-[3px]">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((bar) => (
              <span
                key={bar}
                className="listening-bar w-[3px] rounded-full bg-accent/60"
                style={{
                  height: `${[40, 75, 50, 100, 65, 85, 45, 70, 100, 55, 80, 35][bar]}%`,
                  animationDelay: `${bar * -0.13}s`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-5">
        <div
          role="progressbar"
          aria-label="Track progress"
          aria-valuemin={0}
          aria-valuemax={Math.floor((track?.duration ?? 0) / 1_000)}
          aria-valuenow={Math.floor(progress / 1_000)}
          aria-valuetext={`${timestamp(progress)} of ${timestamp(track?.duration ?? 0)}`}
          className="h-[3px] overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-1000 ease-linear motion-reduce:transition-none"
            style={{
              width: `${track?.duration ? (progress / track.duration) * 100 : 0}%`,
            }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[9px] tabular-nums text-muted">
          <span aria-hidden="true">{timestamp(progress)}</span>
          {branding}
          <span aria-hidden="true">{timestamp(track?.duration ?? 0)}</span>
        </div>
      </div>
    </aside>
  );
}
