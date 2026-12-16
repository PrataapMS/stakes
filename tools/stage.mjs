// Copy exactly the shipped files into dist/ for deploy: what sw.js precaches, plus sw.js and the
// font licences (OFL: the licence travels with the fonts). Fails if a module under src/ or a font
// under fonts/ is missing from that list, since the app would then break or lose its type offline.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";

const sw = readFileSync("sw.js", "utf8");
const list = sw.match(/const A = \[([\s\S]*?)\];/);
if (!list) throw new Error("sw.js: precache list `const A = [...]` not found");
const shell = [...list[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]).filter((f) => f !== "./");

const modules = [
  ...readdirSync("src", { recursive: true })
    .filter((f) => f.endsWith(".js"))
    .map((f) => "src/" + f.split("\\").join("/")),
  ...readdirSync("fonts")
    .filter((f) => f.endsWith(".woff2"))
    .map((f) => "fonts/" + f),
];
const licences = readdirSync("fonts")
  .filter((f) => f.endsWith(".txt"))
  .map((f) => "fonts/" + f);
const missing = modules.filter((f) => !shell.includes(f));
if (missing.length) {
  console.error(
    `Not precached in sw.js, add to A and bump the cache name:\n  ${missing.join("\n  ")}`,
  );
  process.exit(1);
}

rmSync("dist", { recursive: true, force: true });
for (const f of [...shell, "sw.js", ...licences]) {
  mkdirSync(join("dist", dirname(f)), { recursive: true });
  cpSync(f, join("dist", f));
}
console.log(`staged ${shell.length + 1 + licences.length} files in dist/`);
