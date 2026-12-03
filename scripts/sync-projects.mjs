import { access, mkdir, readdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

const force = process.argv.includes('--force');

const API_URL =
  process.env.VITE_API_URL ?? 'https://server-api.smailenvargas.com';

async function fetchProjects() {
  const res = await fetch(`${API_URL}/api/projects`);
  if (!res.ok) {
    throw new Error(`Errore API progetti: ${res.status}`);
  }
  const projects = await res.json();
  return projects;
}

async function fetchImages(imgPath, destPath) {
  // recupera le immagini
  const imgRes = await fetch(`${API_URL}${imgPath}`);
  if (!imgRes.ok) {
    console.warn(`Errore nel recupero immagini: ${imgRes.status}`);
    return;
  }
  // salva l'immagine
  const buffer = Buffer.from(await imgRes.arrayBuffer());
  await writeFile(destPath, buffer);
}

// controlla se esiste
async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const projects = await fetchProjects();
  if (!Array.isArray(projects)) throw new Error('Formato non valido');

  // Crea le cartelle neccessarie
  await mkdir('public/data', { recursive: true });
  //! per ora va bene cosi ma va riorganizzato meglio per non dare troppo fastidio al sito
  await mkdir('public/screenshots', { recursive: true });

  // Salva i progetti in un file JSON
  await writeFile(
    'public/data/projects.json',
    JSON.stringify(projects, null, 2) + '\n'
  );

  const expectedFiles = new Set();
  for (const project of projects) {
    for (const imgPath of project.imagesUrl ?? []) {
      const filename = path.basename(imgPath);
      expectedFiles.add(filename);

      const destPath = path.join('public/screenshots', filename);
      if (force || !(await fileExists(destPath))) {
        await fetchImages(imgPath, destPath);
      }
    }
  }

  // Rimuove eventuali vecchi screenshot che non sono piu' nei progetti
  const existingFiles = await readdir('public/screenshots');
  for (const file of existingFiles) {
    if (!expectedFiles.has(file)) {
      await unlink(path.join('public/screenshots', file));
    }
  }
  console.log(
    `Sincronizzati ${projects.length} progetti e ${expectedFiles.size} immagini`
  );
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
