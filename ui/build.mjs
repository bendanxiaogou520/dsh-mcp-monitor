import fs from 'node:fs';
import path from 'node:path';
import esbuild from 'esbuild';

const UI_DIR = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const BRIDGE_DIR = path.dirname(UI_DIR);

const result = await esbuild.build({
  entryPoints: [path.join(UI_DIR, 'app.js')],
  bundle: true,
  format: 'iife',
  minify: true,
  write: false,
  target: ['es2020'],
});

const bundledJs = result.outputFiles[0].text.replace(/<\/script>/gi, '<\\/script>');
const template = fs.readFileSync(path.join(UI_DIR, 'template.html'), 'utf8');
const html = template.split('/*__BUNDLE_JS__*/').join(bundledJs);

const outFile = path.join(BRIDGE_DIR, 'monitor.html');
fs.writeFileSync(outFile, html, 'utf8');
console.log(`Built ${outFile} (${Buffer.byteLength(html, 'utf8')} bytes)`);
