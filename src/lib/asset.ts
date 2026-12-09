// Public-folder URL that also works when the site is served under a sub-path
// (GitHub Pages project sites: VITE_BASE=/token-atlas/).
export const asset = (path: string): string =>
  import.meta.env.BASE_URL + path.replace(/^\//, '')
