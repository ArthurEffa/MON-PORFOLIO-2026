import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// After "pnpm build": the AI for trying is not in the published site, and the browser never receives what belongs to the server.
const found = ["dist", ".output"].filter((folder) => existsSync(folder));
if (found.length === 0) throw new Error("Nothing was built. Run pnpm build first.");
const files = found.flatMap((folder) => readdirSync(folder, { recursive: true, withFileTypes: true }).filter((file) => file.isFile() && /\.(m?js|html|json)$/.test(file.name)).map((file) => join(file.parentPath, file.name)));
const read = files.map((file) => ({ file: file.replaceAll("\\", "/"), text: readFileSync(file, "utf8") }));
const forBrowser = read.filter(({ file }) => /\/(client|public)\//.test(file));
const faults = [
  ...read.filter(({ text }) => ["outage asked for", "Can he start in March?"].some((mark) => text.includes(mark))).map(({ file }) => `what is only for trying is in ${file}`),
  ...["LOVABLE_API_KEY", "SUPABASE_SERVICE_ROLE_KEY", "You are the assistant of the portfolio"].flatMap((secret) => forBrowser.filter(({ text }) => text.includes(secret)).map(({ file }) => `"${secret}" is in ${file}`)),
];
if (forBrowser.length === 0) faults.push("no file for the browser was found");
if (!read.some(({ text }) => text.includes("You are the assistant of the portfolio"))) faults.push("the assistant is missing from the server");
if (faults.length > 0) {
  console.error(faults.join("\n"));
  process.exit(1);
}
console.log(`Checked ${read.length} files, ${forBrowser.length} for the browser: nothing to report.`);
