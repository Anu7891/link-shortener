export interface Link {
  code: string;
  url: string;
  shortUrl: string;
  clicks: number;
  createdAt: string;
  lastClickedAt: string | null;
}

export interface LinkStats {
  code: string;
  clicks: number;
  lastClickedAt: string | null;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public field?: "url" | "alias",
  ) {
    super(message);
  }
}

async function parse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || `Request failed (${res.status})`, data.field);
  return data as T;
}

export async function shortenUrl(url: string, alias?: string): Promise<Link> {
  const res = await fetch("/api/shorten", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url, alias: alias || undefined }),
  });
  return parse<Link>(res);
}

export async function fetchStats(codes: string[]): Promise<LinkStats[]> {
  if (!codes.length) return [];
  const res = await fetch(`/api/stats?codes=${codes.map(encodeURIComponent).join(",")}`);
  const data = await parse<{ links: LinkStats[] }>(res);
  return data.links;
}
