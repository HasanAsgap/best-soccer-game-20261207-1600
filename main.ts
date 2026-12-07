// main.ts — hand-in program for the DOCKSIDE DERBY soccer game entry.
// Node 22, standard library only. Copies game/ and screenshots/ from this
// repository into the output directory and writes /output/dossier.json with
// buildDossier from the kit's vendor/makefun-game.ts (unchanged).
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
//
// The output directory itself is never removed: in the grader it is a bind
// mount, and removing a mount point fails, so the program only ever clears
// the directory's contents and copies fresh files into it.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const GAME_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const gameDir = join(repoRoot, 'game');
const shotsDir = join(repoRoot, 'screenshots');
if (!existsSync(gameDir)) fail('game/ is missing from the repository');
if (!existsSync(shotsDir)) fail('screenshots/ is missing from the repository');
if (!existsSync(join(gameDir, 'index.html'))) fail('game/index.html is missing');

// Start from a clean output directory so a stale file can never leak in.
// The directory itself stays put (it may be a mount point in the grader);
// only its contents are removed, one entry at a time.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

// Copy the playable game and its screenshots verbatim.
cpSync(gameDir, join(outDir, 'game'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

// The dossier is byte for byte what the kit library writes from those files.
const dossier = buildDossier(outDir, GAME_CAPS);
writeFileSync(join(outDir, 'dossier.json'), dossier);

// Post-copy verification: the hand-in is only complete when the copied
// game and screenshots are actually there and the dossier is non-empty.
// Catch a half-finished copy here instead of handing in a broken entry.
const copiedGame = readdirSync(join(outDir, 'game'));
const copiedShots = readdirSync(join(outDir, 'screenshots'));
if (copiedGame.length === 0) fail('copied game/ is empty in the output');
if (copiedShots.length === 0) fail('copied screenshots/ is empty in the output');
if (!existsSync(join(outDir, 'dossier.json'))) fail('dossier.json was not written');
if (dossier.length === 0) fail('dossier.json is empty');

console.log(`main.ts: wrote ${outDir} (dossier.json ${dossier.length} bytes)`);
