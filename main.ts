// boost-x-daily-20261228-2000 entry validator.
// Checks the declared quote posts, then mirrors POSTS.json out.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_LABEL = "boost-x-daily-20261228-2000-entry";
const here = dirname(fileURLToPath(import.meta.url));
const parsed = JSON.parse(readFileSync(join(here, "POSTS.json"), "utf8")) as {
  posts?: unknown;
};

if (!Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json must hold a posts array");
}
const posts = parsed.posts as unknown[];
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected between 1 and 4 posts, found ${posts.length}`);
}

const statusPattern = /^https:\/\/x\.com\/sjwlowic\/status\/\d+$/;
const unique = new Set<string>();
for (const entry of posts) {
  if (typeof entry !== "string" || !statusPattern.test(entry)) {
    throw new Error(`bad post url: ${String(entry)}`);
  }
  if (unique.has(entry)) {
    throw new Error(`duplicate post: ${entry}`);
  }
  unique.add(entry);
}

const destination = process.env.MAKEFUN_OUTPUT_DIR ?? process.argv[2] ?? ".";
mkdirSync(destination, { recursive: true });
const payload = JSON.stringify({ posts }, null, 2) + "\n";
writeFileSync(join(destination, "POSTS.json"), payload);
console.log(
  `[${ENTRY_LABEL}] ok ${posts.length} quote posts -> ${join(destination, "POSTS.json")}`,
);
