import { cacheLife } from "next/cache";

const username = "elmarsabitov";
const profileUrl = `https://www.chess.com/member/${username}`;
const modes = [
  {
    key: "chess_rapid",
    label: "Rapid",
    color: "#81b64c",
    icon: "m11.97 14.63c-.9 0-1.87-.73-1.5-2.23l1.03-4.4h1l1.03 4.37c.37 1.53-.63 2.27-1.57 2.27zm.03 7.87c-5.23 0-9.5-4.27-9.5-9.5s4.27-9.5 9.5-9.5 9.5 4.27 9.5 9.5-4.27 9.5-9.5 9.5zm0-3c4 0 6.5-2.5 6.5-6.5s-2.5-6.5-6.5-6.5-6.5 2.5-6.5 6.5 2.5 6.5 6.5 6.5zm-1.5-14.27v-4.23h3v4.23zm5-3.23h-7c0-1.7.43-2 3.5-2s3.5.3 3.5 2zm0 0",
  },
  {
    key: "chess_blitz",
    label: "Blitz",
    color: "#fad541",
    icon: "m5.77 15c-1.03 0-1.37-.4-1.2-1.4l1.53-10.2c.17-1 .63-1.4 1.67-1.4h5.8c1.03 0 1.33.4 1.07 1.37l-3.23 11.63zm13.06-6c1.03 0 1.2.33.57 1.13l-9.67 12.73c-1.23 1.63-1.6 1.47-1.27-.57l2.2-13.3zm0 0",
  },
  {
    key: "chess_bullet",
    label: "Bullet",
    color: "#e3aa24",
    icon: "m7.17 15.3 1.43 1.47-8.27 6.9zm-6.87 2.3 4.5-6 .9 2zm10.47-7.5c3.47-3.6 5.93-5.2 8.7-6.4-2.4 0-5.3.37-9.8 4.6.03.5.7 1.47 1.1 1.8zm11.06-7.93s.23 1.1.23 2.77c0 2.67-.67 6.83-4.17 10.33l-2.17 2.17c-.67.67-1.33.6-2.13.27l-7.47 6.3 9.8-12.17-5.23 4.03c-.43-.4-.93-.83-1.33-1.23-1.73-1.7-4.13-5-2.77-6.37l2.2-2.13c3.53-3.5 7.63-4.2 10.3-4.2 1.63 0 2.73.23 2.73.23zm0 0",
  },
] as const;

type ChessStats = Partial<
  Record<
    (typeof modes)[number]["key"],
    {
      last?: { rating: number };
    }
  >
>;

async function readStats(): Promise<ChessStats | null> {
  "use cache";
  cacheLife("hours");

  try {
    const response = await fetch(
      `https://api.chess.com/pub/player/${username}/stats`,
      {
        signal: AbortSignal.timeout(5_000),
      },
    );
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

function ChessCard({
  stats,
  loading = false,
}: {
  stats: ChessStats | null;
  loading?: boolean;
}) {
  return (
    <aside
      aria-label="My Chess.com ratings"
      className="listening-deck w-full rounded-2xl border border-white/10 p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <a
          href={profileUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`${username} on Chess.com (opens in a new tab)`}
          className="min-w-0 truncate text-sm font-medium transition-colors hover:text-accent"
        >
          {username}{" "}
          <span aria-hidden="true" className="text-accent">
            ↗
          </span>
        </a>
      </div>
      <dl aria-busy={loading} className="mt-5 grid grid-cols-3">
        {modes.map(({ key, label, icon, color }, index) => (
          <div key={key} className={index === 0 ? "pr-3" : "px-3"}>
            <dt className="flex items-center gap-1.5 text-[10px] text-muted">
              <svg
                viewBox="0 0 24 24"
                fill={color}
                aria-hidden="true"
                className="size-4 shrink-0"
              >
                <path d={icon} />
              </svg>
              {label}
            </dt>
            <dd className="mt-1 text-xl font-medium tabular-nums tracking-tight">
              {stats?.[key]?.last?.rating ?? "—"}
            </dd>
          </div>
        ))}
      </dl>
      <p role="status" className="sr-only">
        {loading
          ? "Loading ratings"
          : !stats
            ? "Ratings temporarily unavailable"
            : "Ratings loaded"}
      </p>
    </aside>
  );
}

export function ChessSkeleton() {
  return <ChessCard stats={null} loading />;
}

export async function Chess() {
  return <ChessCard stats={await readStats()} />;
}
