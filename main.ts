// Pipeline Arcade Bulb — boost-x-daily-20261228-2000 entry.
// Validates the declared quote posts, then mirrors POSTS.json to output.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_LABEL = "boost-x-daily-20261228-2000";
const here = dirname(fileURLToPath(import.meta.url));
const parsed = JSON.parse(readFileSync(join(here, "POSTS.json"), "utf8")) as {
  posts?: unknown;
};
if (!Array.isArray(parsed.posts)) throw new Error("posts array missing");
const posts = parsed.posts as unknown[];
if (posts.length < 1 || posts.length > 4)
  throw new Error(`expected 1-4 posts, got ${posts.length}`);
const seen = new Set<string>();
for (const p of posts) {
  if (typeof p !== "string" || !/^https:\/\/x\.com\/sjwlowic\/status\/\d+$/.test(p))
    throw new Error(`bad post url: ${String(p)}`);
  if (seen.has(p)) throw new Error(`duplicate post: ${p}`);
  seen.add(p);
}
const out = process.env.MAKEFUN_OUTPUT_DIR ?? process.argv[2] ?? ".";
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
console.log(`[${ENTRY_LABEL}] validated ${posts.length} quote posts; mirrored to ${out}`);
