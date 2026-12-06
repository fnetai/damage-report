import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Keeps a report on the disk of the server and gives it its number.
//
// Each report is a folder in `dir`: C-0001, C-0002 ... with report.json in it, and later the
// photos that belong to it (see save-photo.js). The number goes on from the highest one that
// is there, so a server that starts again does not write over what it has.
export default async function saveClaim({ dir, report }) {
  const root = path.resolve(dir);
  await mkdir(root, { recursive: true });

  const taken = (await readdir(root)).map(name => /^C-(\d{4,})$/.exec(name)).filter(Boolean).map(found => Number(found[1]));
  const id = `C-${String(Math.max(0, ...taken) + 1).padStart(4, '0')}`;

  await mkdir(path.join(root, id));
  await writeFile(path.join(root, id, 'report.json'), JSON.stringify({ id, received: new Date().toISOString(), ...report }, null, 2));

  return { id };
}
