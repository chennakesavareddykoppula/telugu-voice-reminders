// Usage: node tools/ensure_kv.mjs <namespace title> <placeholder id> <wrangler.jsonc path>
// Finds (or creates) a KV namespace by title and writes its id over the placeholder.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const [title, placeholder, configPath] = process.argv.slice(2);
if (!title || !placeholder || !configPath) {
  console.error("usage: ensure_kv.mjs <title> <placeholder> <config>");
  process.exit(2);
}
const wrangler = (...args) =>
  execFileSync("npx", ["wrangler", ...args], { cwd: "worker", encoding: "utf8" });

const find = () => JSON.parse(wrangler("kv", "namespace", "list")).find((n) => n.title === title);
let ns = find();
if (!ns) {
  wrangler("kv", "namespace", "create", title);
  ns = find();
}
if (!ns) throw new Error(`KV namespace ${title} could not be created`);
const text = readFileSync(configPath, "utf8");
if (!text.includes(`"${placeholder}"`)) throw new Error(`placeholder ${placeholder} not found`);
writeFileSync(configPath, text.replace(`"${placeholder}"`, `"${ns.id}"`));
console.log(`KV ${title} ready`);
