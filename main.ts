// Validates POSTS.json: 0-4 public X post addresses, all from one account.
// Staged state is an empty list; the account owner fills it after posting.
// Paths resolve from this script's own directory, never process.cwd().
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const RESERVED = new Set(["home", "explore", "notifications", "messages", "search", "settings", "i", "intent", "share", "login", "signup"]);

type Parsed = { handle: string; id: string; canonical: string };

function parsePost(raw: unknown): Parsed {
  if (typeof raw !== "string") throw new Error("each post must be a string URL");
  let url: URL;
  try { url = new URL(raw.trim()); } catch { throw new Error(`not a URL: ${raw}`); }
  if (url.protocol !== "https:") throw new Error(`must be https: ${raw}`);
  if (url.username || url.password || url.port) throw new Error(`credentials/port not allowed: ${raw}`);
  const host = url.hostname.toLowerCase();
  if (!["x.com", "www.x.com", "mobile.x.com", "twitter.com", "www.twitter.com", "mobile.twitter.com"].includes(host))
    throw new Error(`not an X host: ${raw}`);
  const parts = url.pathname.split("/").filter(Boolean);
  let handle: string, id: string;
  if (parts.length === 4 && parts[0] === "i" && parts[1] === "web" && parts[2] === "status") {
    handle = ""; id = parts[3];
  } else if (parts.length === 3 && parts[1] === "status") {
    handle = parts[0]; id = parts[2];
  } else if (parts.length === 5 && parts[1] === "status" &&
             (parts[3] === "photo" || parts[3] === "video") && /^\d+$/.test(parts[4])) {
    handle = parts[0]; id = parts[2]; // media suffix from a copied link; canonical form drops it
  } else throw new Error(`not a status URL: ${raw}`);
  if (!/^\d{5,25}$/.test(id)) throw new Error(`malformed status id: ${raw}`);
  if (handle) {
    if (!/^[A-Za-z0-9_]{1,15}$/.test(handle)) throw new Error(`malformed handle: ${raw}`);
    if (RESERVED.has(handle.toLowerCase())) throw new Error(`reserved route word: ${raw}`);
    if (handle.toLowerCase() === "makefunai") throw new Error("posts may not be @makefunai's own");
  }
  const h = handle.toLowerCase();
  return { handle: h, id, canonical: h ? `https://x.com/${h}/status/${id}` : `https://x.com/i/web/status/${id}` };
}

function main(): void {
  const manifest = JSON.parse(readFileSync(join(here, "POSTS.json"), "utf8"));
  if (typeof manifest !== "object" || manifest === null || Array.isArray(manifest))
    throw new Error("POSTS.json must be an object");
  const keys = Object.keys(manifest);
  if (keys.length !== 1 || keys[0] !== "posts") throw new Error('POSTS.json must hold exactly {"posts": [...]}');
  if (!Array.isArray(manifest.posts)) throw new Error("posts must be an array");
  if (manifest.posts.length > 4) throw new Error("at most 4 posts");

  const seen = new Map<string, Parsed>();
  for (const raw of manifest.posts) {
    const p = parsePost(raw);
    const prev = seen.get(p.id);
    if (!prev || (!prev.handle && p.handle)) seen.set(p.id, p); // keep handle-bearing spelling
  }
  const posts = [...seen.values()];
  const handles = new Set(posts.map((p) => p.handle).filter(Boolean));
  if (handles.size > 1) throw new Error(`all posts must be one account, saw: ${[...handles].join(", ")}`);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || process.env.OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const report = {
    competition: "boost-x-daily-20261220-2000",
    account: handles.size ? [...handles][0] : null,
    count: posts.length,
    posts: posts.map((p) => p.canonical),
    staged: posts.length === 0,
  };
  writeFileSync(join(outDir, "report.json"), JSON.stringify(report, null, 2) + "\n");
  writeFileSync(join(outDir, "posts.txt"), report.posts.join("\n") + (report.posts.length ? "\n" : ""));
  writeFileSync(join(outDir, "summary.txt"),
    `boost-x-daily-20261220-2000: ${report.count} post(s)` +
    (report.account ? ` by @${report.account}` : " (staged, awaiting posts)") + "\n");
  // read-back verification
  const back = JSON.parse(readFileSync(join(outDir, "report.json"), "utf8"));
  if (JSON.stringify(back) !== JSON.stringify(report)) throw new Error("read-back mismatch");
  console.log(JSON.stringify(report));
}

main();
