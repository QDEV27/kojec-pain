/** Strip HTML tags and decode common entities for plain-text previews. */
export function stripHtml(html) {
  if (!html) return '';

  let text = String(html)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, ' ')
    .replace(/<[^>]*>/g, ' ');

  text = text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, n) => {
      try { return String.fromCharCode(Number(n)); } catch { return ' '; }
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => {
      try { return String.fromCharCode(parseInt(h, 16)); } catch { return ' '; }
    });

  return text.replace(/\s+/g, ' ').trim();
}

/** Plain excerpt: prefer summary, else stripped content. */
export function articleExcerpt(article, maxLen = 160) {
  const raw = (article?.summary && String(article.summary).trim())
    || stripHtml(article?.content || '');
  const clean = stripHtml(raw); // also cleans summary if it somehow has entities
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen).trim()}…`;
}
