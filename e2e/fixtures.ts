import { existsSync, statSync } from 'node:fs';
import { join, normalize, sep } from 'node:path';
import { test as base, expect } from '@playwright/test';

const BUILD_DIR = join(__dirname, '..', 'dist', 'portfolio', 'browser');

/**
 * Finds the build file for a URL path. Unknown paths get index.html, because
 * they are Angular routes. `src/.htaccess` does the same on the live server.
 */
function resolveFile(pathname: string): string {
  const file = normalize(join(BUILD_DIR, decodeURIComponent(pathname)));
  const isFile =
    file.startsWith(BUILD_DIR + sep) && existsSync(file) && statSync(file).isFile();
  return isFile ? file : join(BUILD_DIR, 'index.html');
}

/**
 * Base test for all e2e specs. The page never touches the network:
 *
 * - Requests to the app are answered with files from the production build. A
 *   local web server is avoided on purpose, because connections to localhost
 *   stalled for several seconds at random and made tests time out.
 * - All other requests are blocked. The contact form posts to normann-blum.de
 *   even in tests, so this guarantees that no real mail is ever sent.
 *
 * Specs that need a response register their own route, which wins because
 * Playwright checks the most recently added route first.
 */
export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const appOrigin = new URL(baseURL!).origin;

    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      return url.origin === appOrigin
        ? route.fulfill({ path: resolveFile(url.pathname) })
        : route.abort();
    });

    await use(page);
  },
});

export { expect };
