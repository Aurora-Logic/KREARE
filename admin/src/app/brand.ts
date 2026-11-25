// The panel's name, in one place. The slug prefixes what this browser
// remembers (theme, table columns), so two panels on one origin never read
// each other's choices. public/boot.js repeats the slug: it runs before any
// module can be imported.

export const BRAND = {
  name: 'KREARE Admin',
  slug: 'kreare-admin',
};
