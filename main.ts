import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };
const posts = data.posts;

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("posts must contain between 1 and 4 links");
}

const links = posts.map((post) => {
  if (typeof post !== "string") {
    throw new Error("each post must be a string link");
  }
  return post.trim();
});

if (new Set(links).size !== links.length) {
  throw new Error("post links must be unique");
}
for (const link of links) {
  if (!/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(link)) {
    throw new Error(`post link must match /status/<id>: ${link}`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts: links }, null, 2) + "\n");
console.log(`wrote ${links.length} post links to ${join(outDir, "POSTS.json")}`);
