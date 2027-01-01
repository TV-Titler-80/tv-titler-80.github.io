// Bundle these small data files for browsers that restrict JSON access over file://.
import { readFileSync, writeFileSync } from 'node:fs';
const ids = [
  'about-roll',
  'secam_early-1980s-cg_vhs',
  'pal_late-1980s-cg_vhs',
  'ntsc_1990s-cg_vhs',
  'ntsc_late-1990s-cg_betacam-sp',
  'various-alphabets',
  'dziennik-pl',
];
const projects = {};
for (const id of ids) {
  const json = new URL('../projects/' + id + '.json', import.meta.url);
  projects[id] = JSON.parse(readFileSync(json, 'utf8'));
}
const target = new URL('../compat/projects.js', import.meta.url);
const body =
  '// Generated from projects/*.json by tools/prepare-projects.mjs\n' +
  'const bundledProjects = ' +
  JSON.stringify(projects) +
  ';\n';
if (process.argv.includes('--check')) {
  if (readFileSync(target, 'utf8') !== body)
    throw Error('Run node tools/prepare-projects.mjs and commit compat/projects.js.');
} else writeFileSync(target, body);
