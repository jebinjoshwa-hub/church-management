/**
 * Church photo assets map — keyed by church name fragment (case-insensitive).
 * Falls back to a gradient colour if no image matches.
 */
const CHURCH_IMAGES: Record<string, any> = {
  'grace': require('./churches/grace_community.png'),
  'hope': require('./churches/hope_fellowship.png'),
  'new life': require('./churches/new_life_chapel.png'),
  'newlife': require('./churches/new_life_chapel.png'),
};

export const CHURCH_ACCENT_COLORS: Record<string, string> = {
  'grace': '#4f46e5',
  'hope': '#b45309',
  'new life': '#0369a1',
  'newlife': '#0369a1',
};

/**
 * Returns the bundled image source for a given church name.
 * Falls back to null if no image is found.
 */
export const getChurchImage = (churchName: string): any | null => {
  const key = churchName.toLowerCase();
  for (const fragment of Object.keys(CHURCH_IMAGES)) {
    if (key.includes(fragment)) {
      return CHURCH_IMAGES[fragment];
    }
  }
  return null;
};

/**
 * Returns the accent colour for a given church name.
 */
export const getChurchAccentColor = (churchName: string): string => {
  const key = churchName.toLowerCase();
  for (const fragment of Object.keys(CHURCH_ACCENT_COLORS)) {
    if (key.includes(fragment)) {
      return CHURCH_ACCENT_COLORS[fragment];
    }
  }
  return '#6d28d9';
};
