// Rebuild the file:// fallback only after replacing a sample JPEG.
// The ordinary image files are used directly whenever the canvas allows it.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const path = (name) => new URL('../' + name, import.meta.url);
mkdirSync(path('compat/'), { recursive: true });
for (const id of ['building', 'meadow', 'parliament']) {
  const file = readFileSync(path('images/' + id + '.jpg'));
  if (file[0] !== 255 || file[1] !== 216) throw new Error('Expected JPEG ' + id);
  const content =
    '// Generated from images/' +
    id +
    '.jpg by tools/prepare-images.mjs\n' +
    'document.getElementById("' +
    id +
    '").src="data:image/jpeg;base64,' +
    file.toString('base64') +
    '";\n';
  writeFileSync(path('compat/' + id + '.js'), content);
}
