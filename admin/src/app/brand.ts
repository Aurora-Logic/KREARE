// The panel's name, in one place. The slug prefixes what this browser
// remembers (theme, table columns), so two panels on one origin never read
// each other's choices. public/boot.js repeats the slug: it runs before any
// module can be imported.

export const BRAND = {
  name: 'KREARE Admin',
  slug: 'kreare-admin',
  /** One line under the name on the sign-in page's brand half. */
  tagline: 'CREATED BY HUMANS.',
  /** A picture for the sign-in page's brand half, from this site's own origin; null draws the mark on a quiet panel. */
  art: '/img/og.jpg' as string | null,
};
