// Parse every shipped script as an ES module. `node --check` alone treats a
// file as CommonJS and happily accepts a truncated module, so do it properly.
import { readdirSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const files = ["sw.js", ...readdirSync("src", { recursive: true }).map((f) => "src/" + f)].filter(
  (f) => f.endsWith(".js"),
);
let bad = 0;
for (const f of files) {
  try {
    execFileSync(process.execPath, ["--input-type=module", "--check"], {
      input: readFileSync(f),
      stdio: ["pipe", "ignore", "pipe"],
    });
  } catch (e) {
    bad++;
    console.error(`\n${f}\n${e.stderr}`);
  }
}
console.log(`${files.length - bad}/${files.length} files parse`);
process.exit(bad ? 1 : 0);
