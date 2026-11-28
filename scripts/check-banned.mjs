#!/usr/bin/env node
// Enforces the machine-checkable brand rules (BUILD_PROMPT section 2 and 13).
// Usage: node scripts/check-banned.mjs [root ...]   (defaults to src and public)
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, extname, basename } from "node:path";

const ROOTS = process.argv.slice(2).length ? process.argv.slice(2) : ["src", "public"];

// Files allowed to contain forbidden strings, listed explicitly.
const EXCLUDE = new Set(["scripts/check-banned.mjs"]);

const TEXT_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".css", ".json", ".md", ".svg", ".html", ".txt", ".xml", ".webmanifest"]);
const RASTER_EXT = new Set([".jpg", ".jpeg", ".webp", ".avif", ".gif", ".png", ".bmp", ".tif", ".tiff"]);
const RASTER_ALLOW = new Set(["apple-icon.png"]);

const COLORS = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white|transparent|current|inherit";

const RULES = [
  { name: "em dash", re: /—/ },
  { name: "en dash", re: /–/ },
  { name: "emoji or pictograph", re: /\p{Extended_Pictographic}/u },
  { name: "rounded-full", re: /rounded-full/ },
  { name: "gradient", re: /gradient/i },
  { name: "tailwind gradient stop", re: new RegExp(`(?<![\\w-])(from|via|to)-(${COLORS}|\\[)`) },
  { name: "banned colour name", re: /purple|violet|fuchsia|indigo/i },
  { name: "mousemove listener", re: /mousemove/i },
  { name: "pointermove listener", re: /pointermove/i },
  { name: "IntersectionObserver", re: /IntersectionObserver/ },
  { name: "scroll-timeline", re: /scroll-timeline/ },
  { name: "window.scrollY", re: /window\.scrollY/ },
  { name: "remote image URL", re: /https?:\/\/[^\s"'`)]+\.(png|jpe?g|gif|webp|avif|svg)\b/i },
  { name: "generator meta", re: /(name=["']generator["']|\bgenerator\s*:)/i },
  { name: "generator tag", re: /\b(made|built|generated|powered) (with|by) (ai|claude|anthropic|chatgpt|openai|v0|lovable|bolt|cursor)\b/i },
  { name: "banned copy: unlock", re: /\bunlock/i },
  { name: "banned copy: empower", re: /\bempower/i },
  { name: "banned copy: supercharge", re: /supercharge/i },
  { name: "banned copy: seamless", re: /seamless/i },
  { name: "banned copy: revolutionize", re: /revolutioni[sz]e/i },
  { name: "banned copy: cutting-edge", re: /cutting[- ]edge/i },
  { name: "banned copy: game-changing", re: /game[- ]changing/i },
  { name: "banned copy: next-generation", re: /next[- ]generation/i },
  { name: "banned copy: AI-powered", re: /ai[- ]powered/i },
  { name: "banned copy: journey", re: /journey/i },
  { name: "banned copy: elevate", re: /elevate/i },
  { name: "banned copy: 10x", re: /\b10x\b/i },
  { name: "banned copy: fast-paced world", re: /fast[- ]paced world/i },
  { name: "banned copy: next level", re: /to the next level/i },
  { name: "banned copy: trusted by", re: /trusted by/i },
  { name: "banned copy: join thousands", re: /join thousands/i },
  { name: "lorem ipsum", re: /lorem ipsum/i },
  { name: "testimonial", re: /testimonial/i },
];

function hexHueSat(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { hue: 0, sat: 0 };
  const sat = d / (1 - Math.abs(2 * l - 1));
  let hue;
  if (max === r) hue = ((g - b) / d) % 6;
  else if (max === g) hue = (b - r) / d + 2;
  else hue = (r - g) / d + 4;
  hue *= 60;
  if (hue < 0) hue += 360;
  return { hue, sat };
}

function walk(dir, out) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    if (name === "node_modules" || name === ".next") continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

export function scan(roots) {
  const hits = [];
  for (const root of roots) {
    for (const file of walk(root, [])) {
      const rel = relative(process.cwd(), file);
      if (EXCLUDE.has(rel)) continue;
      const ext = extname(file).toLowerCase();
      if (RASTER_EXT.has(ext) && !RASTER_ALLOW.has(basename(file))) {
        hits.push({ file: rel, line: 0, rule: "raster image", text: basename(file) });
        continue;
      }
      if (!TEXT_EXT.has(ext)) continue;
      const lines = readFileSync(file, "utf8").split("\n");
      lines.forEach((text, i) => {
        for (const rule of RULES) if (rule.re.test(text)) hits.push({ file: rel, line: i + 1, rule: rule.name, text: text.trim().slice(0, 120) });
        for (const m of text.matchAll(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z])/g)) {
          const { hue, sat } = hexHueSat(m[0]);
          if (hue >= 255 && hue <= 330 && sat > 0.15) hits.push({ file: rel, line: i + 1, rule: `banned hue ${Math.round(hue)}`, text: m[0] });
        }
      });
    }
  }
  return hits;
}

const hits = scan(ROOTS);
if (hits.length) {
  for (const h of hits) console.error(`${h.file}:${h.line}  [${h.rule}]  ${h.text}`);
  console.error(`\ncheck:banned FAIL, ${hits.length} hit(s)`);
  process.exit(1);
}
console.log(`check:banned PASS (${ROOTS.join(", ")})`);
