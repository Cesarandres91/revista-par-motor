import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const GODOT_ROOT = path.resolve(__dirname, '..');
const WEB_BUILD_DIR = path.join(GODOT_ROOT, 'builds/web');
const CF_OUT_DIR = path.resolve(GODOT_ROOT, '../revista-par-motor/web-console-dist');

// 14 MiB chunks -> well below Cloudflare Pages' 25 MiB limit & GitHub's 100 MB limit!
const CHUNK_BYTES = 14 * 1024 * 1024;
const SPLIT_THRESHOLD = 19 * 1024 * 1024;

function cleanAndCreateDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  fs.mkdirSync(dir, { recursive: true });
}

function splitFileIntoChunks(srcPath, outDir, fileName) {
  const buf = fs.readFileSync(srcPath);
  const totalBytes = buf.length;
  const parts = [];
  let idx = 0;
  for (let offset = 0; offset < totalBytes; offset += CHUNK_BYTES) {
    const end = Math.min(offset + CHUNK_BYTES, totalBytes);
    const partName = `${fileName}.part${idx}`;
    fs.writeFileSync(path.join(outDir, partName), buf.subarray(offset, end));
    parts.push({ name: partName, size: end - offset });
    idx++;
  }
  return { fileName, totalBytes, parts };
}

function buildChunkInterceptorScript(manifest) {
  const json = JSON.stringify(manifest);
  return `<script>
(function() {
  const CHUNK_MANIFEST = ${json};
  const origFetch = window.fetch.bind(window);

  function matchManifest(input) {
    const urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : String(input));
    const clean = urlStr.split('?')[0].split('#')[0];
    for (const key of Object.keys(CHUNK_MANIFEST)) {
      if (clean === key || clean.endsWith('/' + key)) {
        const base = clean.slice(0, clean.length - key.length);
        return { key, base, entry: CHUNK_MANIFEST[key] };
      }
    }
    return null;
  }

  window.fetch = async function(input, init) {
    const hit = matchManifest(input);
    if (!hit) {
      return origFetch(input, init);
    }
    const { key, base, entry } = hit;
    const isWasm = key.endsWith('.wasm');
    const mime = isWasm ? 'application/wasm' : 'application/octet-stream';

    // Kick off chunk fetches in parallel while streaming bytes sequentially in order so progress bar & instantiateStreaming are 100% smooth!
    const respPromises = entry.parts.map((p) => origFetch(base + p.name, init).then((r) => {
      if (!r.ok) throw new Error('Error descargando ' + p.name + ' (' + r.status + ')');
      return r;
    }));

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for (let i = 0; i < respPromises.length; i++) {
            const resp = await respPromises[i];
            if (resp.body && typeof resp.body.getReader === 'function') {
              const reader = resp.body.getReader();
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                if (value) controller.enqueue(value);
              }
            } else {
              const ab = await resp.arrayBuffer();
              controller.enqueue(new Uint8Array(ab));
            }
          }
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      }
    });

    return new Response(stream, {
      status: 200,
      statusText: 'OK',
      headers: {
        'Content-Type': mime,
        'Content-Length': String(entry.totalBytes)
      }
    });
  };
})();
</script>`;
}

function polishHtml(rawHtml, interceptorTag) {
  let html = rawHtml.replace('<html lang="en">', '<html lang="es">');
  html = html.replace(
    /<title>[^<]*<\/title>/i,
    '<title>PAR MOTOR · Taller & Touge (Console Edition)</title>\n\t\t<meta name="description" content="Diagnóstico mecánico real anti-estafas, estacionamiento Ackermann 1:1, Banco Dyno, Academia de Kenji y Touge nocturno en Godot 4.8.">'
  );

  const customStyle = `\t\t<style>
\t\t\tbody, html { background-color: #0a0d14 !important; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
\t\t\t#status { background: radial-gradient(circle at center, #121a29 0%, #080b11 100%) !important; }
\t\t\t#status-splash { max-width: min(560px, 82vw) !important; max-height: 55vh !important; border-radius: 14px; box-shadow: 0 18px 50px rgba(0,0,0,0.65); }
\t\t\t#status-progress {
\t\t\t\twidth: min(420px, 78vw) !important;
\t\t\t\theight: 10px !important;
\t\t\t\tborder-radius: 999px !important;
\t\t\t\taccent-color: #f6bc25 !important;
\t\t\t}
\t\t</style>`;

  if (html.includes('</head>')) {
    html = html.replace('</head>', `${customStyle}\n\t\t${interceptorTag}\n\t</head>`);
  } else {
    html = interceptorTag + '\n' + html;
  }
  return html;
}

function main() {
  if (!fs.existsSync(path.join(WEB_BUILD_DIR, 'index.html'))) {
    throw new Error(`Missing exported web build at ${WEB_BUILD_DIR}/index.html`);
  }
  cleanAndCreateDir(CF_OUT_DIR);

  const manifest = {};
  for (const entry of fs.readdirSync(WEB_BUILD_DIR, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    if (entry.name.endsWith('.import')) continue;
    if (entry.name === 'index.html') continue;

    const srcPath = path.join(WEB_BUILD_DIR, entry.name);
    const stat = fs.statSync(srcPath);

    if (stat.size > SPLIT_THRESHOLD && (entry.name.endsWith('.wasm') || entry.name.endsWith('.pck'))) {
      const info = splitFileIntoChunks(srcPath, CF_OUT_DIR, entry.name);
      manifest[entry.name] = info;
      console.log(`[SPLIT] ${entry.name} (${(stat.size / 1048576).toFixed(2)} MB) -> ${info.parts.length} chunks`);
    } else {
      fs.copyFileSync(srcPath, path.join(CF_OUT_DIR, entry.name));
      console.log(`[COPY]  ${entry.name} (${(stat.size / 1048576).toFixed(2)} MB)`);
    }
  }

  // Copy hero splash image as index.png so the loading screen shows the actual PAR MOTOR workshop hero art!
  const heroArt = path.join(GODOT_ROOT, 'assets/anime/scenes/title_hero.webp');
  if (fs.existsSync(heroArt)) {
    fs.copyFileSync(heroArt, path.join(CF_OUT_DIR, 'hero_splash.webp'));
  }

  let rawHtml = fs.readFileSync(path.join(WEB_BUILD_DIR, 'index.html'), 'utf8');
  if (fs.existsSync(path.join(CF_OUT_DIR, 'hero_splash.webp'))) {
    rawHtml = rawHtml.replace('src="index.png"', 'src="hero_splash.webp"');
  }

  const interceptorTag = buildChunkInterceptorScript(manifest);
  const finalHtml = polishHtml(rawHtml, interceptorTag);
  fs.writeFileSync(path.join(CF_OUT_DIR, 'index.html'), finalHtml, 'utf8');

  const headersContent = `/*
  X-Content-Type-Options: nosniff

/*.part0
  Cache-Control: public, max-age=31536000, immutable
/*.part1
  Cache-Control: public, max-age=31536000, immutable
/*.part2
  Cache-Control: public, max-age=31536000, immutable
/*.part3
  Cache-Control: public, max-age=31536000, immutable
/*.part4
  Cache-Control: public, max-age=31536000, immutable
/*.js
  Cache-Control: public, max-age=3600
`;
  fs.writeFileSync(path.join(CF_OUT_DIR, '_headers'), headersContent, 'utf8');
  console.log(`Cloudflare Pages web bundle ready at: ${CF_OUT_DIR}`);
}

main();
