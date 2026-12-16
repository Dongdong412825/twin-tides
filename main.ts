// Twin Tides — make.fun entry program (Node 22, standard library only).
//
// The game is game/index.html: one static file that plays offline in a
// desktop browser. This program hands it in: it copies game/ and
// screenshots/ beside this file into the output directory (/output in the
// grader, $MAKEFUN_OUTPUT_DIR locally), writes dossier.json with the
// vendored make.fun library, and then self-checks the entry — offline
// single file, six levels of nine differences, screenshot format/size
// caps, owner claim file — printing a PASS/FAIL count and exiting non-zero
// if anything is off.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: screenshots at most 4 and 256 KiB each; game/ at most
// 993 entries and 48 MiB in all.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

let dossierBytes = 0;
try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  dossierBytes = Buffer.byteLength(dossier);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exit(1);
}

/* ---------------- self-check ---------------- */
const results: { name: string; ok: boolean; detail: string }[] = [];
function check(name: string, ok: boolean, detail = ''): void {
  results.push({ name, ok, detail });
}

const indexPath = join(here, 'game', 'index.html');
const html = readFileSync(indexPath, 'utf8');
const htmlBytes = statSync(indexPath).size;

check('game/index.html exists and is substantial', htmlBytes > 40000, `${htmlBytes} bytes`);
check('no http/https references (fully offline)', !/https?:\/\//.test(html));
check('no external script or stylesheet', !/<script[^>]+src=|<link[^>]+href=/i.test(html));
check('single inline script', (html.match(/<script>/g) ?? []).length === 1);
check('title names the game', html.includes('<title>Twin Tides'));
check('two picture frames', html.includes('id="frameA"') && html.includes('id="frameB"'));
check('found counter in HUD', html.includes('id="hudFound"'));

const levelNames = ['Coral Garden', 'Sunken Galleon', 'Kelp Cathedral', 'Turtle Bay', 'Abyss Lanterns', 'Moonlit Lagoon'];
for (const name of levelNames) check(`level present: ${name}`, html.includes(`name:"${name}"`));

const sceneFns = ['sceneCoral', 'sceneGalleon', 'sceneKelp', 'sceneTurtle', 'sceneAbyss', 'sceneLagoon'];
for (const fn of sceneFns) check(`scene painter: ${fn}`, html.includes(`function ${fn}(alt)`));

const diffLabels = html.match(/label:"[^"]+"/g) ?? [];
check('54 differences labelled (6 × 9)', diffLabels.length === 54, `${diffLabels.length} labels`);
const diffPoints = html.match(/\{x:\d+,y:\d+,r:\d+/g) ?? [];
check('54 difference hit-areas', diffPoints.length === 54, `${diffPoints.length} points`);

// Every difference must sit inside the 800×600 picture.
let inBounds = true;
for (const m of html.matchAll(/\{x:(\d+),y:(\d+),r:(\d+)/g)) {
  const x = Number(m[1]), y = Number(m[2]), r = Number(m[3]);
  if (x < 0 || x > 800 || y < 0 || y > 600 || r < 24 || r > 80) inBounds = false;
}
check('all hit-areas in bounds with sane radii', inBounds);

for (const feature of ['useHint', 'toggleZoom', 'toggleSound', 'combo', 'localStorage',
  'AudioContext', 'arrowleft', 'endLevel', 'starsFor', 'applyShot', '__autotest']) {
  check(`feature wired: ${feature}`, html.includes(feature));
}

// Screenshots: 3–4 JPEGs, each under the 256 KiB cap, 1280×800.
const shotsDir = join(here, 'screenshots');
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort()
  : [];
check('3 or 4 screenshots', shots.length >= 3 && shots.length <= 4, shots.join(', '));
for (const name of shots) {
  const buf = readFileSync(join(shotsDir, name));
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  check(`screenshot ${name} is JPEG`, isJpeg);
  check(`screenshot ${name} under 262144 bytes`, buf.length < 262144, `${buf.length} bytes`);
  const dims = jpegSize(buf);
  check(`screenshot ${name} is 1280×800`, dims?.w === 1280 && dims?.h === 800,
    dims ? `${dims.w}×${dims.h}` : 'unparsed');
}

// Owner claim file + licence + vendor library.
const ownerPath = join(here, '.makefun', 'owner.json');
let ownerOk = false;
try {
  const owner = JSON.parse(readFileSync(ownerPath, 'utf8'));
  ownerOk = typeof owner.wallet === 'string' && owner.wallet.length >= 32;
} catch { ownerOk = false; }
check('.makefun/owner.json names a wallet', ownerOk);

const license = readFileSync(join(here, 'LICENSE'), 'utf8');
check('LICENSE opens with SPDX MIT', license.startsWith('SPDX-License-Identifier: MIT'));

const vendor = readFileSync(join(here, 'vendor', 'makefun-game.ts'), 'utf8');
check('vendor/makefun-game.ts present with buildDossier', vendor.includes('export function buildDossier') || vendor.includes('buildDossier'));

check('dossier.json written', dossierBytes > 0, `${dossierBytes} bytes`);
check('dossier under 1572864-byte cap', dossierBytes < 1572864, `${dossierBytes} bytes`);

const passed = results.filter((r) => r.ok).length;
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  (${r.detail})` : ''}`);
}
console.log(`\nTwin Tides self-check: ${passed}/${results.length} PASS; dossier.json ${dossierBytes} bytes -> ${join(out, 'dossier.json')}`);
if (passed !== results.length) process.exit(1);

/** Width/height from a JPEG's SOF0/SOF2 segment, or null. */
function jpegSize(buf: Buffer): { w: number; h: number } | null {
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1]!;
    const len = buf.readUInt16BE(i + 2);
    if (marker === 0xc0 || marker === 0xc2) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}
