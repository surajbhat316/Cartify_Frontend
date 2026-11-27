const VISUAL_THEMES = [
  {
    id: 'terracotta',
    gradient: 'linear-gradient(135deg, #2B1712 0%, #6E2B1E 100%)',
    accent: '#FF6B4A',
  },
  {
    id: 'cobalt',
    gradient: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)',
    accent: '#60A5FA',
  },
  {
    id: 'emerald',
    gradient: 'linear-gradient(135deg, #0D221B 0%, #14533D 100%)',
    accent: '#34D399',
  },
  {
    id: 'plum',
    gradient: 'linear-gradient(135deg, #23152E 0%, #58287F 100%)',
    accent: '#C084FC',
  },
  {
    id: 'amber',
    gradient: 'linear-gradient(135deg, #271C0C 0%, #784812 100%)',
    accent: '#FBBF24',
  },
  {
    id: 'slate',
    gradient: 'linear-gradient(135deg, #18181B 0%, #3F3F46 100%)',
    accent: '#F4F4F5',
  },
];

const ICON_RULES = [
  { key: 'audio', pattern: /\b(audio|headphone|earbud|speaker|sound|music|mic)\b/i },
  { key: 'tech', pattern: /\b(tech|electronic|laptop|iphone|smartphone|mobile|phone|tablet|keyboard|mouse|monitor|camera|watch|smart)\b/i },
  { key: 'footwear', pattern: /\b(shoe|sneaker|boot|footwear|runner|sandal)\b/i },
  { key: 'fashion', pattern: /\b(fashion|shirt|hoodie|jacket|coat|dress|apparel|wear|clothing|tee|jeans)\b/i },
  { key: 'carry', pattern: /\b(bag|backpack|pack|tote|wallet|luggage|carry|case)\b/i },
  { key: 'home', pattern: /\b(home|lamp|chair|desk|kitchen|mug|ceramic|decor|furniture|living)\b/i },
  { key: 'books', pattern: /\b(book|novel|journal|notebook|stationery|pen|office)\b/i },
  { key: 'sports', pattern: /\b(sport|fitness|gym|yoga|bike|run|outdoor)\b/i },
];

function hashString(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Picks a deterministic visual theme based on product category or name.
 * @param {string} category
 * @param {string} name
 */
export function getProductTheme(category = '', name = '') {
  const seed = `${category}`.trim().toLowerCase() || `${name}`.trim().toLowerCase() || 'cartify';
  const index = hashString(seed) % VISUAL_THEMES.length;
  return VISUAL_THEMES[index];
}

/**
 * Matches a crisp category icon key from product category and name keywords.
 * @param {string} category
 * @param {string} name
 */
export function getCategoryIconKey(category = '', name = '') {
  const haystack = `${category} ${name}`.trim();
  for (const rule of ICON_RULES) {
    if (rule.pattern.test(haystack)) {
      return rule.key;
    }
  }
  return 'tag';
}

/**
 * Extracts a single uppercase monogram character for subtle background watermarking.
 * @param {string} name
 */
export function getProductMonogram(name = '') {
  const match = String(name).trim().match(/[a-z0-9]/i);
  return match ? match[0].toUpperCase() : 'C';
}
