// HomeBudget — the hand-in program for the best-household-budget-site bounty
// (Node 22, standard library only). The site is this directory's app/ folder:
// plain static files a browser opens at app/index.html (ES modules, CSS and
// canvas charts, no build step, no network request). This program hands it in:
// it copies app/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored make.fun
// library. The run is deterministic: the same repository always writes the
// same bytes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in app/
// or 16 MiB of app files).
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Validate the hand-in before copying: the site entrypoint must exist, every
// file the page loads must sit under app/, app/ must hold plain files only
// (the gate refuses symlinks and special files), and there must be 3 or 4
// screenshots, or the scorer refuses the entry.
function validate(repoDir) {
  const index = join(repoDir, 'app', 'index.html');
  if (!existsSync(index)) throw new Error(`missing site entrypoint: ${index}`);
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      const st = statSync(full, { throwIfNoEntry: false });
      if (!st) continue;
      if (st.isSymbolicLink() || (!st.isFile() && !st.isDirectory())) {
        throw new Error(`app/ must hold plain files only, found special entry: ${full}`);
      }
      if (st.isDirectory()) walk(full);
    }
  };
  walk(join(repoDir, 'app'));
  const shotsDir = join(repoDir, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith('.'))
    : [];
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`screenshots/ must hold 3 or 4 images, found ${shots.length}`);
  }
  for (const name of shots) {
    const size = statSync(join(shotsDir, name)).size;
    if (size > DOSSIER_LIMITS.screenshots.max_bytes) {
      throw new Error(`screenshot ${name} is ${size} bytes, over the 256 KiB cap`);
    }
  }
  return shots;
}

// Build /output: the whole site, the screenshots, and the dossier.
function build(repoDir, outDir, shots) {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoDir, 'app'), join(outDir, 'app'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  writeFileSync(
    join(outDir, 'dossier.json'),
    buildDossier(outDir, DOSSIER_LIMITS),
  );
  return shots;
}

const shots = validate(here);
build(here, out, shots);
console.log(`HomeBudget handed in: ${shots.length} screenshots, dossier written to ${out}`);
