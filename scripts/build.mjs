import { copyFile, mkdir } from 'node:fs/promises';

const dist = new URL(process.argv.includes('--pages') ? '../docs/' : '../dist/', import.meta.url);
await mkdir(dist, { recursive: true });
for (const file of ['index.html', 'styles.css', 'icon.svg', 'app.js', 'guide.js']) {
  await copyFile(new URL('../public/' + file, import.meta.url), new URL(file, dist));
}
console.log('Static files copied to ' + dist.pathname + '.');
