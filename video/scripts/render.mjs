// npm run render -- fr de cs … : rend une vidéo par langue dans out/ (1080 × 1920, H.264, sans son).
// Le projet est empaqueté une seule fois (out/bundle/), puis chaque langue est rendue depuis ce paquet.
// SANS_PAIEMENT=1 : variante sans mention du paiement (suivi de commande), rendue dans out/sans-paiement/.
// Utilise le Chrome sans interface de Playwright s'il est déjà installé (Windows ou Mac), sinon celui de Remotion.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ALL = ['fr', 'de', 'en', 'sk', 'it', 'cs', 'pl', 'sv', 'es', 'fi', 'nb', 'lt', 'pt', 'sl', 'da', 'hr', 'ro', 'ka'];
const langs = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
const pw = process.platform === 'win32' ? path.join(process.env.LOCALAPPDATA ?? '', 'ms-playwright') : path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright');
const exe = process.platform === 'win32' ? ['chrome-headless-shell-win64', 'chrome-headless-shell.exe'] : [`chrome-headless-shell-mac-${process.arch}`, 'chrome-headless-shell'];
const shell = existsSync(pw)
  ? readdirSync(pw)
      .filter((d) => d.startsWith('chromium_headless_shell-'))
      .sort()
      .map((d) => path.join(pw, d, ...exe))
      .filter(existsSync)
      .pop()
  : undefined;
const browser = shell ? [`--browser-executable="${shell}"`] : [];
// Machine lente : une image peut dépasser le délai par défaut (30 s) ; on laisse 2 min et on retente une fois.
const run = (args, tries = 1) => {
  for (let i = 0; i <= tries; i++) {
    const r = spawnSync('npx', args, { stdio: 'inherit', shell: true });
    if (r.status === 0) return;
    if (i < tries) console.log('Échec, nouvel essai…');
    else process.exit(r.status ?? 1);
  }
};

if (!process.env.SKIP_BUNDLE) run(['remotion', 'bundle', 'src/index.ts', '--out-dir=out/bundle']);
const variant = process.env.SANS_PAIEMENT ? '-sans-paiement' : '';
const outDir = variant ? 'out/sans-paiement' : 'out';
mkdirSync(outDir, { recursive: true });
for (const lang of langs) {
  console.log(`\n=== ${lang}${variant} ===`);
  run(['remotion', 'render', 'out/bundle', `Glaciora-${lang}${variant}`, `${outDir}/glaciora-${lang}.mp4`, '--codec=h264', '--crf=18', `--concurrency=${process.env.CONCURRENCY ?? 6}`, '--timeout=120000', ...browser]);
}
