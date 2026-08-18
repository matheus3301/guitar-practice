import type { LoadedCoursePackage } from '../../types/course';

function loaded(source: LoadedCoursePackage['source'], raw: unknown, sourceLabel: string): LoadedCoursePackage {
  return { source, raw, sourceLabel, loadedAt: new Date().toISOString() };
}
async function parseResponse(response: Response, label: string) {
  if (!response.ok) throw new Error(`Não foi possível carregar ${label} (${response.status}).`);
  try { return JSON.parse(await response.text()) as unknown; }
  catch { throw new Error(`${label} não contém JSON válido.`); }
}
export async function loadBundledCourse(url = '/course-content/demo-course.json'): Promise<LoadedCoursePackage> {
  return loaded('bundled', await parseResponse(await fetch(url), url), url);
}
export async function loadCourseFromUrl(url: string): Promise<LoadedCoursePackage> {
  const parsed = new URL(url, window.location.href);
  if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Use uma URL HTTP ou HTTPS explícita.');
  return loaded('url', await parseResponse(await fetch(parsed.href), parsed.href), parsed.href);
}
export async function loadCourseFromFile(file: File): Promise<LoadedCoursePackage> {
  if (!file.name.toLowerCase().endsWith('.json')) throw new Error('Escolha um arquivo .json.');
  try { return loaded('file', JSON.parse(await file.text()) as unknown, file.name); }
  catch { throw new Error(`${file.name} não contém JSON válido.`); }
}
