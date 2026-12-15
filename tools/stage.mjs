// Copy exactly the shipped files into dist/ for deploy: what sw.js precaches, plus sw.js.
// Fails if a module under src/ is missing from that list, since the app would then break offline.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";

const sw = readFileSync("sw.js", "utf8");
const list = sw.match(/const A = \[([\s\S]*?)\];/);
if (!list) throw new Error("sw.js: precache list `const A = [...]` not found");
const shell = [...list[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]).filter((f) => f !== "./");

const modules = readdirSync("src", { recursive: true })
  .filter((f) => f.endsWith(".js"))
  .map((f) => "src/" + f.split("\\").join("/"));
const missing = modules.filter((f) => !shell.includes(f));
if (missing.length) {
  console.error(
    `Not precached in sw.js, add to A and bump the cache name:\n  ${missing.join("\n  ")}`,
  );
  process.exit(1);
}

rmSync("dist", { recursive: true, force: true });
for (const f of [...shell, "sw.js"]) {
  mkdirSync(join("dist", dirname(f)), { recursive: true });
  cpSync(f, join("dist", f));
}
console.log(`staged ${shell.length + 1} files in dist/`);
