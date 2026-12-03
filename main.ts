// RUNESMITH — hand-in program for the make.fun word game bounty.
//
// Running this file (Node 22, standard library only, no build step) assembles
// the entry in an output directory:
//
//   1. game/ and screenshots/ are copied from this repository into the output
//      directory, their structure preserved.
//   2. dossier.json is written into the output directory, produced by the
//      vendored make.fun library (vendor/makefun-game.ts, unmodified) from
//      the copied game/ and screenshots/.
//
// The output directory is the MAKEFUN_OUTPUT_DIR environment variable when
// it is set, and /output otherwise: /output is the grader's convention, and
// the variable exists so the same program can be run anywhere else, for a
// local dry run, without touching the grader's directory.
//
// The caps handed to buildDossier are this bounty's gate caps, as documented
// in the vendored library. Of them, text_max_bytes is the only one that
// shapes the dossier's bytes; the rest only refuse input the scorer would
// refuse, so passing them makes this program fail exactly where the scorer
// would, instead of handing in something the scorer then rejects.

import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

/** The repository root: the directory this file sits in. */
const entryDir = dirname(fileURLToPath(import.meta.url));

/** Where the assembled entry goes. */
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The gate caps for this bounty (see the note at the top of this file). */
const GATE_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy the directory at `from` to `to`, recursively, regular files only. */
function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) {
      copyTree(src, dst);
    } else if (entry.isFile()) {
      copyFileSync(src, dst);
    } else {
      throw new Error(`copyTree: ${src} is neither a file nor a directory`);
    }
  }
}

/** Assemble the entry: copy the two handed-in trees, then write the dossier. */
function main(): void {
  mkdirSync(outputDir, { recursive: true });
  for (const name of ['game', 'screenshots']) {
    copyTree(join(entryDir, name), join(outputDir, name));
  }
  const dossier = buildDossier(outputDir, GATE_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`main.ts: game/ and screenshots/ copied to ${outputDir}, dossier.json written (${dossier.length} bytes)`);
}

try {
  main();
} catch (err) {
  console.error(`main.ts: failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
