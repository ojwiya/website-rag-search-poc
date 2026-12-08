export type ListingTypeFields = { title: string; description?: string };

export function inferPropertyType(title: string): string {
  const t = title.toLowerCase();
  if (t.includes('villa')) return 'villa';
  if (t.includes('apartment') || t.includes('flat')) return 'apartment';
  if (t.includes('cottage')) return 'cottage';
  if (t.includes('penthouse')) return 'penthouse';
  if (t.includes('townhouse') || t.includes('town house')) return 'townhouse';
  if (t.includes('bungalow')) return 'bungalow';
  if (t.includes('farm') || t.includes('farmhouse')) return 'farmhouse';
  if (t.includes('studio')) return 'studio';
  // "house" last: penthouse/townhouse/farmhouse also contain "house"
  // and must be matched by the more specific branches above first.
  if (t.includes('house')) return 'house';
  return 'other';
}

/** Title-first type; cottage/townhouse often appear only in the M0 description. */
export function inferPropertyTypeFromListing(listing: ListingTypeFields): string {
  const fromTitle = inferPropertyType(listing.title);
  if (fromTitle !== 'house' && fromTitle !== 'other') return fromTitle;
  const d = (listing.description || '').toLowerCase();
  if (/\bcottage(s)?\b/.test(d)) return 'cottage';
  if (/\btown\s*house(s)?\b/.test(d) || /\btownhouse(s)?\b/.test(d)) return 'townhouse';
  return fromTitle;
}