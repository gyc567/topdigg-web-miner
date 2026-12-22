import fs from "node:fs";
import path from "node:path";

/** Write one public teaser JSON per slug. No article bodies. */
export function writeMoneyLabTeasers(outDir, posts) {
  fs.mkdirSync(outDir, { recursive: true });
  for (const file of fs.readdirSync(outDir)) {
    if (file.endsWith(".json")) fs.unlinkSync(path.join(outDir, file));
  }
  for (const post of posts) {
    const { content: _content, ...meta } = post;
    fs.writeFileSync(path.join(outDir, `${post.slug}.json`), JSON.stringify(meta, null, 2));
  }
}
