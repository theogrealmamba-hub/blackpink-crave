import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_FILE = path.join(ROOT_DIR, 'public', 'data', 'magazines-live.json');

function decodeHtml(str) {
  return (str || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&eacute;|&#233;/gi, 'é')
    .replace(/&#039;|&#8217;|&#8216;|&apos;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;|&#8212;/g, '–')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectMember(text) {
  const t = (text || '').toLowerCase();
  const hasJisoo = /\bjisoo\b/.test(t);
  const hasJennie = /\bjennie\b/.test(t);
  const hasRose = /(^|[^a-z])(ros[eé]|chaeyoung)([^a-z]|$)/.test(t);
  const hasLisa = /\blisa\b/.test(t);
  const count = [hasJisoo, hasJennie, hasRose, hasLisa].filter(Boolean).length;
  if (count === 1) {
    if (hasJisoo) return 'JISOO';
    if (hasJennie) return 'JENNIE';
    if (hasRose) return 'ROSÉ';
    if (hasLisa) return 'LISA';
  }
  return 'BLACKPINK';
}

function detectLabel(text, type) {
  const t = (text || '').toLowerCase();
  if (type === 'Magazine') {
    if (t.includes('vogue')) return 'Vogue';
    if (t.includes('elle')) return 'ELLE';
    if (t.includes('bazaar')) return "Harper's BAZAAR";
    if (t.includes('w korea') || t.includes('wkorea') || /\bw\b/.test(t)) return 'W Korea';
    if (t.includes('dazed')) return 'Dazed';
    if (t.includes('rolling stone')) return 'Rolling Stone';
    if (t.includes('vanity fair')) return 'Vanity Fair';
    if (t.includes('marie claire')) return 'Marie Claire';
    if (t.includes('cosmopolitan')) return 'Cosmopolitan';
    if (t.includes('billboard')) return 'Billboard';
    if (t.includes('allure')) return 'Allure';
    if (t.includes('jalouse')) return 'Jalouse';
    if (/\bgq\b/.test(t)) return 'GQ';
    if (t.includes('nylon')) return 'NYLON';
    if (t.includes('grazia')) return 'Grazia';
    if (t.includes('variety')) return 'Variety';
    if (t.includes('another')) return 'AnOther';
    if (t.includes('v magazine') || /\bv\b/.test(t)) return 'V Magazine';
    if (t.includes('wsj')) return 'WSJ.';
    if (t.includes('hommegirls')) return 'HommeGirls';
    if (t.includes('i-d')) return 'i-D';
    return 'Magazine';
  }

  if (t.includes('chanel')) return 'Chanel';
  if (t.includes('dior')) return 'Dior';
  if (t.includes('saint laurent') || /\bysl\b/.test(t)) return 'Saint Laurent';
  if (t.includes('louis vuitton') || /\blv\b/.test(t)) return 'Louis Vuitton';
  if (t.includes('celine')) return 'Celine';
  if (t.includes('bvlgari') || t.includes('bulgari')) return 'Bulgari';
  if (t.includes('tiffany')) return 'Tiffany & Co.';
  if (t.includes('cartier')) return 'Cartier';
  if (t.includes('calvin klein')) return 'Calvin Klein';
  if (t.includes('tommy hilfiger')) return 'Tommy Hilfiger';
  if (t.includes('rimowa')) return 'RIMOWA';
  if (t.includes('gentle monster')) return 'Gentle Monster';
  if (t.includes('tamburins')) return 'Tamburins';
  if (t.includes('sulwhasoo')) return 'Sulwhasoo';
  if (t.includes('hera')) return 'HERA';
  if (t.includes('alo')) return 'Alo Yoga';
  if (t.includes('adidas')) return 'Adidas';
  if (t.includes('puma')) return 'PUMA';
  if (t.includes('beats')) return 'Beats';
  if (t.includes('bose')) return 'Bose';
  if (t.includes('dyson')) return 'Dyson';
  if (t.includes('self-portrait')) return 'self-portrait';
  if (t.includes('alo')) return 'Alo';
  if (t.includes('ray-ban') || t.includes('rayban')) return 'Ray-Ban';
  if (t.includes('kith')) return 'Kith';
  if (t.includes('jacquemus')) return 'Jacquemus';
  if (t.includes('jean paul gaultier')) return 'Jean Paul Gaultier';
  return 'Campaign';
}

async function fetchCategoryPosts(categoryId, type) {
  const items = [];
  for (let page = 1; page <= 6; page++) {
    const url = `https://blackpink.cafe/wp-json/wp/v2/posts?categories=${categoryId}&per_page=100&page=${page}&_embed`;
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36' }
      });
      if (!res.ok) break;
      const posts = await res.json();
      if (!Array.isArray(posts) || posts.length === 0) break;

      for (const p of posts) {
        const title = decodeHtml(p.title?.rendered || '');
        const excerpt = decodeHtml(p.excerpt?.rendered || '');
        const media = p._embedded?.['wp:featuredmedia']?.[0];
        let imageUrl = media?.source_url || '';
        if (!imageUrl) {
          const m = (p.content?.rendered || '').match(/<img[^>]+src=["']([^"']+)["']/i);
          if (m) imageUrl = m[1];
        }
        if (!title || !imageUrl) continue;

        const date = (p.date || '').slice(0, 10);
        items.push({
          id: `bpcafe-${p.id}`,
          type,
          title,
          date,
          year: date.slice(0, 4),
          artistTag: detectMember(`${title} ${excerpt}`),
          publication: detectLabel(`${title} ${excerpt}`, type),
          imageUrl,
          excerpt: excerpt.length > 180 ? `${excerpt.slice(0, 177)}...` : excerpt,
          sourceLabel: 'blackpink.cafe',
          sourceUrl: p.link || 'https://blackpink.cafe/'
        });
      }
      if (posts.length < 100) break;
    } catch {
      break;
    }
  }
  return items;
}

async function main() {
  const [magazines, endorsements] = await Promise.all([
    fetchCategoryPosts(111, 'Magazine'),
    fetchCategoryPosts(106, 'Endorsement')
  ]);

  const byId = new Map();
  for (const item of [...magazines, ...endorsements]) {
    if (!byId.has(item.id)) byId.set(item.id, item);
  }

  const items = Array.from(byId.values()).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const byMember = {};
  const byType = {};
  for (const it of items) {
    byMember[it.artistTag] = (byMember[it.artistTag] || 0) + 1;
    byType[it.type] = (byType[it.type] || 0) + 1;
  }

  const payload = {
    meta: {
      observedAt: new Date().toISOString(),
      totalCount: items.length,
      byType,
      byMember,
      source: 'blackpink.cafe'
    },
    items
  };

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Synced ${items.length} items`, { byType, byMember });
}

main();
