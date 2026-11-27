// Gobble Run — The Great Turkey Escape: entry program for make.fun's
// "Make the best turkey escape game" (turkey-run-game-01), Node 22, standard
// library only.
//
// What this program does, in order:
//   1. Walks the entry on disk and validates it against the competition's own
//      gate caps (game/ file count and byte totals, the 1 MiB index.html cap,
//      screenshot count and per-file size, and a hard rule that no file under
//      game/ may pull anything over the network). A broken entry is refused
//      here, with the offending file named, instead of at the scorer.
//   2. Copies game/ and screenshots/ into the output directory.
//   3. Writes dossier.json with the vendored make.fun library
//      (vendor/makefun-game.ts, copied from the kit unchanged) — the summary
//      the judge reads.
//
// The game itself is game/index.html: one self-contained file, vanilla JS +
// Canvas 2D, no build step, no network request, playable offline in a
// desktop browser.
//
// Run locally the same way the grader does (MAKEFUN_OUTPUT_DIR stands in
// for /output):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the game for a manual test with: node serve.ts (then open
// http://localhost:8080 — shots.json lists the staged screenshot scenes).

import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// --- Entry validation -------------------------------------------------------
// These caps mirror the competition gate; failing here is cheaper than being
// refused by the scorer.
const GAME_MAX_FILES = 993; // files + directories under game/
const GAME_MAX_BYTES = 50331648; // 48 MiB of game files in all
const INDEX_MAX_BYTES = 1048576; // game/index.html must stay under 1 MiB
const SHOT_MAX_BYTES = 262144; // 256 KiB per screenshot

function fail(message) {
  console.error(`entry check failed: ${message}`);
  process.exit(1);
}

// Recursively list every file and directory under dir, relative to it.
function walk(dir, prefix, acc) {
  for (const name of readdirSync(dir)) {
    const rel = prefix ? `${prefix}/${name}` : name;
    const full = join(dir, name);
    const st = statSync(full);
    acc.entries.push(rel);
    if (st.isDirectory()) walk(full, rel, acc);
    else {
      acc.files.push({ rel, bytes: st.size });
      acc.bytes += st.size;
    }
  }
  return acc;
}

function validateEntry() {
  const gameDir = join(here, 'game');
  const indexPath = join(gameDir, 'index.html');
  if (!existsSync(indexPath)) fail('game/index.html is missing');
  if (!existsSync(join(here, 'vendor', 'makefun-game.ts'))) {
    fail('vendor/makefun-game.ts is missing (copy it from the kit unchanged)');
  }

  const acc = walk(gameDir, '', { entries: [], files: [], bytes: 0 });
  if (acc.entries.length > GAME_MAX_FILES) {
    fail(`game/ holds ${acc.entries.length} files and directories, over the ${GAME_MAX_FILES} cap`);
  }
  if (acc.bytes > GAME_MAX_BYTES) {
    fail(`game/ totals ${acc.bytes} bytes, over the 48 MiB cap`);
  }
  const indexBytes = statSync(indexPath).size;
  if (indexBytes > INDEX_MAX_BYTES) {
    fail(`game/index.html is ${indexBytes} bytes, over the 1 MiB cap`);
  }

  // Offline means offline: no script, link or import in any game source file
  // may name an http(s) resource.
  for (const f of acc.files) {
    if (!/\.(html?|m?js)$/i.test(f.rel)) continue;
    const text = readFileSync(join(gameDir, f.rel), 'utf8');
    const external = text.match(
      /(?:src|href)\s*=\s*["']https?:\/\/[^"']+|from\s+["']https?:\/\/[^"']+|import\s*\(\s*["']https?:\/\/[^"']+/gi,
    );
    if (external) fail(`game/${f.rel} loads external resources: ${external.join('; ')}`);
  }

  const shotsDir = join(here, 'screenshots');
  if (!existsSync(shotsDir)) fail('screenshots/ is missing');
  const shots = readdirSync(shotsDir)
    .filter((name) => /\.(png|jpe?g)$/i.test(name))
    .sort();
  if (shots.length < 3 || shots.length > 4) {
    fail(`screenshots/ must hold 3 or 4 images, found ${shots.length}`);
  }
  for (const name of shots) {
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > SHOT_MAX_BYTES) {
      fail(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
    }
  }
  return { gameFiles: acc.files.length, gameBytes: acc.bytes, indexBytes, shots };
}

const manifest = validateEntry();
console.log(
  `Gobble Run — game/: ${manifest.gameFiles} file(s), ${manifest.gameBytes} bytes ` +
    `(index.html ${manifest.indexBytes}); screenshots: ${manifest.shots.join(', ')}`,
);

// --- Hand-in ----------------------------------------------------------------
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of
// game files, in all, or a path under game/ over 1000 bytes: game/ counts
// beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
const DOSSIER_MAX_BYTES = 1572864; // the gate refuses a dossier over 1.5 MiB
const dossierPath = join(out, 'dossier.json');
writeFileSync(
  dossierPath,
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);

// Read the dossier back before declaring success: it must parse as JSON and
// stay under the gate's size cap, or the entry would be refused downstream.
const dossierBytes = statSync(dossierPath).size;
if (dossierBytes > DOSSIER_MAX_BYTES) {
  fail(`dossier.json is ${dossierBytes} bytes, over the 1.5 MiB cap`);
}
try {
  JSON.parse(readFileSync(dossierPath, 'utf8'));
} catch (err) {
  fail(`dossier.json does not parse: ${err.message}`);
}
console.log(`dossier.json written to ${out} (${dossierBytes} bytes, verified)`);
