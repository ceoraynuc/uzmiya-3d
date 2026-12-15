import type { Plugin } from 'vite';

declare const process: { env: Record<string, string | undefined> };

/**
 * SEO helper: works on any host with git import.
 * - Works out the public address of the site at build time:
 *   SITE_URL (set it yourself for a custom domain) → Vercel's production domain →
 *   Railway's public domain → GitHub Pages (BASE_PATH) → the default below.
 * - Replaces %SITE_URL% in index.html (canonical, Open Graph, JSON-LD).
 * - Writes robots.txt and sitemap.xml into the build.
 */
export function seo(defaultUrl: string, paths: string[] = ['/']): Plugin {
  const env = process.env;
  const fromHost =
    env.SITE_URL ||
    (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    (env.RAILWAY_PUBLIC_DOMAIN && `https://${env.RAILWAY_PUBLIC_DOMAIN}`) ||
    (env.BASE_PATH && env.BASE_PATH !== '/' && `https://ceoraynuc.github.io${env.BASE_PATH}`) ||
    defaultUrl;
  const site = fromHost.replace(/\/+$/, '');
  const today = new Date().toISOString().slice(0, 10);
  return {
    name: 'site-seo',
    // 'pre': run before Vite parses the HTML (it would read %SI.. as a URL escape).
    transformIndexHtml: { order: 'pre', handler: (html) => html.split('%SITE_URL%').join(site) },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`,
      });
      const urls = paths
        .map((p) => `  <url><loc>${site}${p}</loc><lastmod>${today}</lastmod></url>`)
        .join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}
