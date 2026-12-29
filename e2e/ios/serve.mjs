// Serves the production build to the iOS Simulator. It only runs in the
// "iOS Simulator" workflow and is not part of the website.
//
// `simctl` can open a URL and take a screenshot, but it cannot tap. For that, the
// server adds a small script to the page that clicks the elements listed in the
// `click` parameter, for example `/?click=.hamburger`.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const BUILD_DIR = fileURLToPath(new URL('../../dist/portfolio/browser', import.meta.url));
const PORT = 4300;

const TYPES = {
  '.css': 'text/css',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

const CLICK_SCRIPT = `<script>
  addEventListener('load', async () => {
    const selectors = new URLSearchParams(location.search).getAll('click');
    for (const selector of selectors) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      document.querySelector(selector).click();
    }
  });
</script>`;

const indexHtml = readFileSync(join(BUILD_DIR, 'index.html'), 'utf8').replace(
  '</body>',
  `${CLICK_SCRIPT}</body>`
);

createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const file = normalize(join(BUILD_DIR, decodeURIComponent(pathname)));
  const isFile =
    file.startsWith(BUILD_DIR + sep) && existsSync(file) && statSync(file).isFile();

  if (isFile) {
    response.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream');
    createReadStream(file).pipe(response);
  } else {
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.end(indexHtml);
  }
}).listen(PORT, () => console.log(`Serving ${BUILD_DIR} on port ${PORT}`));
