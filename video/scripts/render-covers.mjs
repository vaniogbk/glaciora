// npm run covers -- en fr de … : rend la couverture (miniature) des publicités de chaque langue dans out/couvertures/
// (JPEG 1080 × 1920 : les produits phares du site, à récupérer d'abord avec npm run cover:data).
// SKIP_BUNDLE=1 réutilise out/bundle (ne pas ré-empaqueter pendant un rendu vidéo : même dossier).
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const ALL = ['fr', 'de', 'en', 'sk', 'it', 'cs', 'pl', 'sv', 'es', 'fi', 'nb', 'lt', 'pt', 'sl', 'da', 'hr', 'ro', 'ka'];
const langs = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
const run = (args) => {
  const r = spawnSync('npx', args, { stdio: 'inherit', shell: true });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

if (!process.env.SKIP_BUNDLE) run(['remotion', 'bundle', 'src/index.ts', '--out-dir=out/bundle']);
mkdirSync('out/couvertures', { recursive: true });
for (const lang of langs) {
  run(['remotion', 'still', 'out/bundle', `Couverture-${lang}`, `out/couvertures/glaciora-couverture-${lang}.jpg`, '--image-format=jpeg', '--jpeg-quality=92', '--timeout=120000']);
}
