// main.ts — hands the game in: copies game/ and screenshots/ to the
// output directory and writes dossier.json with buildDossier from
// vendor/makefun-game.ts. Node 22, standard library only.
// Output is $MAKEFUN_OUTPUT_DIR, or /output when unset.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Start from a clean output directory so stale files never leak in.
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });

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
