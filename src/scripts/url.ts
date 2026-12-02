// Adds the site base (e.g. /RIS on GitHub Pages) to an internal path.
export const url = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`;
