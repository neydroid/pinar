// Chrome's built-in AI model. It runs on this computer, so nothing given to it is sent anywhere.
// It works in the extension's pages (the sidebar, the search), not in the background worker.
import { T } from './lang.js';

const api = () => globalThis.LanguageModel;
function languages() {
  const ui = (globalThis.navigator?.language || 'en').slice(0, 2);
  const list = [...new Set(['en', 'es', ...(['ja', 'de', 'fr'].includes(ui) ? [ui] : [])])];
  return { expectedInputs: [{ type: 'text', languages: list }], expectedOutputs: [{ type: 'text', languages: list }] };
}
// 'available', 'downloadable', 'downloading' or 'unavailable'
export async function aiStatus() {
  try { return api() ? await api().availability(languages()) : 'unavailable'; } catch { return 'unavailable'; }
}
export const here = () => T('The AI runs on your computer. Your tabs aren’t sent anywhere.');
export const ONE_LINE = s => String(s ?? '').replace(/\s+/g, ' ').trim();

// Asks one question and returns the parsed answer, shaped by `schema`.
// `text(size)` writes the question. It is called again with a smaller size (1, then 0.5, 0.25…) if it was too long.
// Must be called straight from a click when the model still has to be downloaded.
export async function ask({ rules, text, schema, signal, onDownload }) {
  const LM = api(), limits = await (LM.params?.() ?? null)?.catch?.(() => null);
  const session = await LM.create({
    ...languages(), signal, initialPrompts: [{ role: 'system', content: rules }],
    ...(limits ? { temperature: Math.min(0.2, limits.maxTemperature), topK: Math.min(3, limits.maxTopK) } : {}),
    monitor(m) { m.addEventListener('downloadprogress', e => onDownload?.(e.loaded)); },
  });
  onDownload?.(null);
  try {
    for (let size = 1; ; size /= 2) {
      try { return JSON.parse(await session.prompt(text(size), { responseConstraint: schema, signal })); } catch (e) {
        if (e.name !== 'QuotaExceededError' || size < 0.1) throw e;
      }
    }
  } finally { session.destroy?.(); }
}
