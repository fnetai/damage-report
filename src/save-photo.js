import { createWriteStream } from 'node:fs';
import { stat, unlink } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';

// The largest photo the server keeps.
const LARGEST = 10 * 1024 * 1024;

// Keeps a photo that belongs to a report. The request is PUT /api/claims/:id/photos/:name
// with the bytes of the file as its body; they are written as they come, not held in memory.
//
// What the address names is not trusted: the report has to be one this server made, and the
// name of the file is cut down to letters, digits, dots and dashes, so nothing is written
// outside the folder of the report.
export default async function savePhoto({ dir, req }) {
  const { id, name } = req.params;
  if (!/^C-\d{4,}$/.test(id)) return { status: 404, body: { error: 'No such report.' } };

  const folder = path.join(path.resolve(dir), id);
  const known = await stat(folder).then(found => found.isDirectory(), () => false);
  if (!known) return { status: 404, body: { error: 'No such report.' } };

  const safe = path.basename(String(name)).replace(/[^\w.-]/g, '_').slice(-80) || 'photo';
  const file = path.join(folder, `photo-${safe}`);

  let size = 0;
  try {
    await pipeline(req, async function* (chunks) {
      for await (const chunk of chunks) {
        size += chunk.length;
        if (size > LARGEST) throw new Error('too large');
        yield chunk;
      }
    }, createWriteStream(file));
  } catch (error) {
    await unlink(file).catch(() => {});
    if (error.message === 'too large') return { status: 413, body: { error: 'The photo is larger than 10 MB.' } };
    throw error;
  }

  return { status: 200, body: { name: safe, size } };
}
