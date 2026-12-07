// The Last Light of Gull Rock — hand-in program (Node 22, stdlib only).
//
// What it does, in three steps:
//   1. Copy this repository's game/ and screenshots/ beside it to /output
//      (or to $MAKEFUN_OUTPUT_DIR outside the grader).
//   2. Ask the vendored make.fun library to build /output/dossier.json from
//      those copied files — the summary the judge reads.
//   3. If the library refuses (a file over a cap, a bad screenshot name),
//      print every problem it can find and exit non-zero, so a local run
//      shows the fix before anything is submitted.
//
// Run it locally like this:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Run it twice into two directories; both runs must write identical bytes.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the sealed scorer enforces: the dossier text budget, at most four
// screenshots of at most 256 KiB, and the game/ tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree() {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
}

/** Walk a directory tree and return every entry's path relative to it. */
function walk(dir: string, rel = ''): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
    found.push(path);
    if (entry.isDirectory()) found.push(...walk(join(dir, entry.name), path));
  }
  return found;
}

/**
 * Every reason buildDossier would refuse this output, one line each.
 * buildDossier itself stops at the first problem; this lists them all so a
 * single local run shows the whole repair list.
 */
function listRefusals(dir: string): string[] {
  const problems: string[] = [];
  const gameDir = join(dir, 'game');
  if (!existsSync(gameDir)) {
    problems.push('game/ is missing (the static game files, with index.html at the root)');
    return problems;
  }
  const entries = walk(gameDir);
  if (entries.length > 993) problems.push(`game/ holds ${entries.length} entries (max 993)`);
  let totalBytes = 0;
  for (const rel of entries) {
    const full = join(gameDir, rel);
    const info = lstatSync(full);
    if (!info.isFile() && !info.isDirectory()) problems.push(`game/${rel} is not a plain file or directory`);
    if (info.isFile()) totalBytes += info.size;
    if (Buffer.byteLength(rel) > 1000) problems.push(`game/${rel}: path over 1000 bytes`);
  }
  if (totalBytes > 50331648) problems.push(`game/ files total ${totalBytes} bytes (max 50331648)`);
  const index = join(gameDir, 'index.html');
  if (!existsSync(index)) problems.push('game/index.html is missing');
  else if (lstatSync(index).size > 1048576) problems.push('game/index.html is over 1 MiB');

  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing (it holds the game screenshots, first by name the cover)');
    return problems;
  }
  const shots = readdirSync(shotsDir, { withFileTypes: true })
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();
  if (shots.length === 0) problems.push('screenshots/ holds no image');
  if (shots.length > Math.min(4, DOSSIER_MAX_IMAGES)) problems.push(`screenshots/ holds ${shots.length} images (max 4)`);
  for (const name of shots) {
    const full = join(shotsDir, name);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) problems.push(`screenshots/${name}: bad name (letters, digits, . _ - only)`);
    if (lstatSync(full).size > Math.min(262144, DOSSIER_MAX_BYTES)) problems.push(`screenshots/${name} is over 256 KiB`);
    const head = readFileSync(full).subarray(0, 8);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
      problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return problems;
}

copyTree();

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log(`dossier written to ${join(outputDir, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const found = listRefusals(outputDir);
  console.error('main.ts: no dossier.json written: buildDossier refuses this entry:');
  for (const line of found) console.error(`  ${line}`);
  console.error(`(buildDossier stopped at the first it met: ${err.message})`);
  process.exitCode = 1;
}
