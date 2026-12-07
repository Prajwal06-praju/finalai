import { getCached, setCached, SIX_HOURS_MS } from './cache';

export async function fetchWikiSummary(title) {
  if (!title || typeof title !== 'string') return null;
  const cleanTitle = title.trim().replace(/\s+/g, '_');
  const cacheKey = `wiki:${cleanTitle.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached !== null) return cached;

  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTitle)}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'TripWiseAI/1.1 (BCA Student Project)',
        Accept: 'application/json',
      },
    });

    if (!res.ok) {
      setCached(cacheKey, false, SIX_HOURS_MS);
      return null;
    }

    const data = await res.json();
    const summary = {
      title: data.title || title,
      description: data.extract ? data.extract.slice(0, 220) + (data.extract.length > 220 ? '...' : '') : '',
      image: data.thumbnail?.source || null,
      pageUrl: data.content_urls?.desktop?.page || null,
    };
    setCached(cacheKey, summary, SIX_HOURS_MS);
    return summary;
  } catch {
    return null;
  }
}

export async function fetchWikiBatch(items = []) {
  // Fetch in small batches of 5 to respect Wikipedia rate guidelines
  const results = {};
  const slice = items.slice(0, 12);
  const settled = await Promise.all(
    slice.map(async (item) => {
      const queryTitle = item.wikiTitle || item.name;
      const info = await fetchWikiSummary(queryTitle);
      return { id: item.id || item.name, info };
    })
  );

  for (const entry of settled) {
    if (entry.info) {
      results[entry.id] = entry.info;
    }
  }
  return results;
}
