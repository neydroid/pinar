// The sidebar in English and Spanish. The English text is the key; es.js holds the Spanish.
// T('Move to {0}', name) fills in what is given. Tn(3, '{0} tab', '{0} tabs') picks by number.
import { ES } from './es.js';

const chromes = () => globalThis.chrome?.i18n?.getUILanguage?.() || globalThis.navigator?.language || 'en';
let lang;
// 'auto' follows Chrome's own language. Everything that is neither English nor Spanish gets English.
export function setLang(choice = 'auto') {
  lang = (choice === 'auto' ? chromes() : choice).toLowerCase().startsWith('es') ? 'es' : 'en';
  if (globalThis.document?.documentElement) document.documentElement.lang = lang;
}
setLang();
export const spanish = () => lang === 'es';
export const T = (text, ...v) => ((spanish() && ES[text]) || text).replace(/\{(\d)\}/g, (_, i) => v[i]);
export const Tn = (n, one, more, ...v) => T(n === 1 ? one : more, n, ...v);
export const locale = () => (spanish() ? (chromes().toLowerCase().startsWith('es') ? chromes() : 'es') : []);
// The language chosen in the settings, for pages that do not get it with the sidebar's state.
export async function savedLang() { setLang((await chrome.storage.local.get('state')).state?.prefs?.lang); }
