import { test } from './fixtures';
import { VIEWPORTS } from './viewports';

/**
 * Takes before/after screenshots of every page at every size. Skipped in normal
 * runs; set SCREENSHOTS to a label such as `step-2-before` to enable it.
 */
const label = process.env['SCREENSHOTS'];

test.skip(!label, 'Set SCREENSHOTS=<label> to take screenshots');

// Reduced motion shows the scroll-triggered arrows fully drawn.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

const PAGES = { home: '/', legalnotice: '/legalnotice', policy: '/policy' };

for (const viewport of VIEWPORTS) {
  const size = `${viewport.width}x${viewport.height}`;

  test(`screenshots ${size}`, async ({ page, browserName }) => {
    const dir = `speckit/frontend-polish/screenshots/${label}/${browserName}`;
    await page.setViewportSize(viewport);

    for (const [name, path] of Object.entries(PAGES)) {
      await page.goto(path, { waitUntil: 'networkidle' });
      if (name === 'home') {
        // The first screen exactly as a visitor sees it.
        await page.screenshot({ path: `${dir}/hero-${size}.png` });
      }
      await page.screenshot({ path: `${dir}/${name}-${size}.png`, fullPage: true });
    }

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('.hamburger').click();
    // Lets the burger icon finish its transition.
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${dir}/menu-${size}.png` });
  });
}
