export type ListeningState = {
  status: "playing" | "paused" | "recent" | "offline" | "unconfigured" | "unavailable";
  track?: {
    title: string;
    artist: string;
    album: string;
    artwork: string | null;
    url: string;
    duration: number;
    progress: number;
  };
  updatedAt: number;
};
