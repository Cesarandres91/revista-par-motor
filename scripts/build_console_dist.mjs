import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'web-console-dist');
const DIST_DIR = path.join(ROOT, 'dist');

if (!fs.existsSync(path.join(SRC_DIR, 'index.html'))) {
  console.error('Missing web-console-dist/index.html');
  process.exit(1);
}

if (fs.existsSync(DIST_DIR)) {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
}
fs.mkdirSync(DIST_DIR, { recursive: true });

for (const entry of fs.readdirSync(SRC_DIR, { withFileTypes: true })) {
  if (entry.isFile()) {
    fs.copyFileSync(path.join(SRC_DIR, entry.name), path.join(DIST_DIR, entry.name));
  }
}

console.log(`Built PAR MOTOR Console Edition (Godot 4.8) into ${DIST_DIR}`);
