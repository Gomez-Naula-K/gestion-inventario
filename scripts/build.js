/**
 * Script de build simple: copia el codigo fuente y los manifiestos
 * necesarios a la carpeta dist/, que es el artefacto que los workflows
 * de CD empaquetan y despliegan. No requiere Docker ni un bundler.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const item of fs.readdirSync(src)) {
      copyRecursive(path.join(src, item), path.join(dest, item));
    }
  } else {
    fs.copyFileSync(src, dest);
  }
}

function build() {
  if (fs.existsSync(DIST)) {
    fs.rmSync(DIST, { recursive: true, force: true });
  }
  fs.mkdirSync(DIST, { recursive: true });

  copyRecursive(SRC, path.join(DIST, 'src'));
  copyRecursive(path.join(ROOT, 'public'), path.join(DIST, 'public'));
  fs.copyFileSync(path.join(ROOT, 'package.json'), path.join(DIST, 'package.json'));

  const buildInfo = {
    builtAt: new Date().toISOString(),
    commit: process.env.GITHUB_SHA || 'local',
    ref: process.env.GITHUB_REF || 'local',
  };
  fs.writeFileSync(path.join(DIST, 'build-info.json'), JSON.stringify(buildInfo, null, 2));

  console.log('Build completado en ./dist');
}

build();
