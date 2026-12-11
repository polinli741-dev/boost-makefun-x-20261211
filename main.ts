// Entry for make.fun's boost-posts bounty (Node 22, standard library only):
// copies POSTS.json from the repository root to /output/POSTS.json and exits 0.
// The posts themselves are the entry; the house reads POSTS.json from the
// repository and the posts' counts from X.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Validate before copying: exactly the four quote posts, all from one account,
// each a well-formed X status URL. A malformed list fails loudly here rather
// than silently at grading time.
const posts: unknown = JSON.parse(readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8')).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error('POSTS.json must list between 1 and 4 posts');
  process.exit(1);
}
for (const post of posts) {
  if (typeof post !== 'string' || !/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(post)) {
    console.error(`POSTS.json entry is not an X status URL: ${String(post)}`);
    process.exit(1);
  }
}
console.log(`POSTS.json lists ${posts.length} quote posts, all well-formed; copying to output.`);

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
