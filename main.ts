// main.ts — hands the game in: copies game/ and screenshots/ to the
// output directory and writes dossier.json with buildDossier from
// vendor/makefun-game.ts. Node 22, standard library only.
// Output is $MAKEFUN_OUTPUT_DIR, or /output when unset.
import { chmodSync, cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Start from a clean output directory so stale files never leak in.
// The output directory itself is handed to us by the runner and cannot
// be removed (its parent is read-only there), so empty its contents
// instead of deleting the directory.
mkdirSync(out, { recursive: true });
for (const name of readdirSync(out)) {
  rmSync(join(out, name), { recursive: true, force: true });
}
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });

// cpSync keeps the source modes, and the repository is mounted
// read-only, so the copies would stay read-only too. Make the copied
// tree writable: later steps (and any re-run) may need to write or
// remove files inside it.
const makeWritable = (dir: string): void => {
  chmodSync(dir, 0o755);
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) makeWritable(p);
    else chmodSync(p, 0o644);
  }
};
makeWritable(join(out, "game"));
makeWritable(join(out, "screenshots"));

// The dossier text cap from the competition rules: 160 KiB of source.
const dossier = buildDossier(out, { text_max_bytes: 163840 });
const bytes =
  typeof dossier === "string"
    ? dossier
    : dossier instanceof Uint8Array
      ? dossier
      : JSON.stringify(dossier);
writeFileSync(join(out, "dossier.json"), bytes);
console.log("wrote " + join(out, "dossier.json"));
