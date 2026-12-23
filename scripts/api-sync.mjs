// Odświeża kopię kontraktu: z działającego backendu, a gdy nie działa, z sąsiedniego katalogu.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const target = resolve(root, 'api/hiccup-api.yaml');
const url = process.env.HICCUP_API_URL ?? 'http://localhost:8080/hiccup-api.yaml';
const siblings = ['../hiccup-backend', '../hiccup-be'].map((dir) =>
  resolve(root, dir, 'api/hiccup-api.yaml'),
);

async function load() {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return { source: url, text: await response.text() };
  } catch (error) {
    console.warn(`Backend niedostępny (${url}): ${error.message}`);
  }
  const file = siblings.find(existsSync);
  if (file) return { source: file, text: readFileSync(file, 'utf8') };
  throw new Error('Nie znaleziono kontraktu ani w backendzie, ani w sąsiednim katalogu.');
}

try {
  const { source, text } = await load();
  if (!/^openapi:/m.test(text)) throw new Error(`To nie jest kontrakt OpenAPI: ${source}`);
  const changed = readFileSync(target, 'utf8') !== text;
  if (changed) writeFileSync(target, text);
  console.log(
    `${changed ? 'Zaktualizowano' : 'Bez zmian'}: api/hiccup-api.yaml (źródło: ${source})`,
  );
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
