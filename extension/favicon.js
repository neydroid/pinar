// The site icon Chrome already has for a page. Nothing is fetched from the network by the extension.
export const favicon = t => {
  if (!/^https?:/.test(t.url || '')) return '';
  const u = new URL(chrome.runtime.getURL('/_favicon/'));
  u.searchParams.set('pageUrl', t.url);
  u.searchParams.set('size', '32');
  return u.href;
};
