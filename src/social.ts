// Live follower counts for the coach's Instagram and TikTok, shown on the home page.
//
// Instagram: if IG_ACCESS_TOKEN + IG_USER_ID are set, the official Instagram Graph API is used
// (most reliable). Otherwise the public profile endpoint is tried. TikTok: the public profile page.
// Public endpoints sometimes block server traffic, so the last good count is kept in storage
// (Upstash, when configured) and in memory, and the numbers in src/config/site.ts are the floor.
import { site } from "@/config/site";
import { storeConfigured } from "@/store";

export type FollowerCounts = { instagram: number; tiktok: number; updatedAt: string; live: { instagram: boolean; tiktok: boolean } };

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const TIMEOUT = 8000;
const KEY = "ac:social:followers";

let memory: { instagram?: number; tiktok?: number } = {};

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.round(v) : undefined);

async function get(url: string, headers: Record<string, string> = {}) {
  const r = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", ...headers }, cache: "no-store", signal: AbortSignal.timeout(TIMEOUT) });
  if (!r.ok) throw new Error(`${new URL(url).host} ${r.status}`);
  return r;
}

// "12.3K" / "1,204" / "1.2M" -> number
function parseShort(s: string) {
  const m = s.replace(/,/g, "").match(/^([\d.]+)\s*([KkMm])?$/);
  if (!m) return undefined;
  const mult = m[2] ? (m[2].toLowerCase() === "k" ? 1e3 : 1e6) : 1;
  return num(parseFloat(m[1]) * mult);
}

export async function fetchInstagram(username = site.instagramUsername): Promise<number | undefined> {
  const token = process.env.IG_ACCESS_TOKEN, id = process.env.IG_USER_ID;
  if (token && id) {
    try {
      const r = await get(`https://graph.instagram.com/v22.0/${encodeURIComponent(id)}?fields=followers_count&access_token=${encodeURIComponent(token)}`);
      const n = num((await r.json())?.followers_count);
      if (n !== undefined) return n;
    } catch (e) { console.error("Instagram Graph API failed", e); }
  }
  try {
    const r = await get(`https://i.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`, { "x-ig-app-id": "936619743392459" });
    const n = num((await r.json())?.data?.user?.edge_followed_by?.count);
    if (n !== undefined) return n;
  } catch (e) { console.error("Instagram profile API failed", e); }
  try {
    const html = await (await get(`https://www.instagram.com/${encodeURIComponent(username)}/`)).text();
    const exact = html.match(/"edge_followed_by":\{"count":(\d+)\}/) || html.match(/"follower_count":(\d+)/);
    if (exact) return num(Number(exact[1]));
    const og = html.match(/content="([\d.,]+[KkMm]?) Followers/);
    if (og) return parseShort(og[1]);
  } catch (e) { console.error("Instagram page failed", e); }
  return undefined;
}

export async function fetchTikTok(username = site.tiktokUsername): Promise<number | undefined> {
  try {
    const html = await (await get(`https://www.tiktok.com/@${encodeURIComponent(username)}`)).text();
    const m = html.match(/"followerCount":(\d+)/);
    if (m) return num(Number(m[1]));
  } catch (e) { console.error("TikTok page failed", e); }
  return undefined;
}

async function kv(cmd: (string | number)[]) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  const r = await fetch(url!, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(cmd), cache: "no-store", signal: AbortSignal.timeout(TIMEOUT) });
  if (!r.ok) throw new Error(`Storage error ${r.status}`);
  return (await r.json())?.result;
}

async function lastGood(): Promise<{ instagram?: number; tiktok?: number }> {
  if (!storeConfigured()) return memory;
  try {
    const s = await kv(["GET", KEY]);
    return { ...(typeof s === "string" ? JSON.parse(s) : {}), ...memory };
  } catch { return memory; }
}

export async function getFollowerCounts(): Promise<FollowerCounts> {
  const [ig, tt] = await Promise.all([fetchInstagram(), fetchTikTok()]);
  const prev = await lastGood();
  const next = { instagram: ig ?? prev.instagram, tiktok: tt ?? prev.tiktok };
  if (ig !== undefined || tt !== undefined) {
    memory = next;
    if (storeConfigured()) await kv(["SET", KEY, JSON.stringify(next)]).catch(() => {});
  }
  return {
    instagram: next.instagram ?? site.followerFallback.instagram,
    tiktok: next.tiktok ?? site.followerFallback.tiktok,
    updatedAt: new Date().toISOString(),
    live: { instagram: ig !== undefined, tiktok: tt !== undefined },
  };
}
