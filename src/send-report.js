// Sends a report to the server of this project, from the page: first what was answered, as
// JSON, then each photo with the number the server gave the report.
//
// A photo is the answer of @fnet/form-file: { name, size, type, file }, where file is the
// File of the browser. It is sent as it is, as the body of a request of its own.
export default async function sendReport({ report, photos = [] }) {
  const made = await fetch('/api/claims', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...report, photos: photos.map(({ name, size, type }) => ({ name, size, type })) })
  });
  if (!made.ok) throw new Error(`The server did not take the report (${made.status}).`);
  const claim = await made.json();

  let saved = 0;
  for (const photo of photos) {
    const sent = await fetch(`/api/claims/${claim.id}/photos/${encodeURIComponent(photo.name)}`, {
      method: 'PUT',
      headers: { 'content-type': photo.type || 'application/octet-stream' },
      body: await photo.file.arrayBuffer()
    });
    if (sent.ok) saved++;
  }

  return { id: claim.id, photos: saved };
}
