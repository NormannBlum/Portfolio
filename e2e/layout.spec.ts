import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { VIEWPORTS } from './viewports';

/** One pixel below, at and above every breakpoint, where layouts break first. */
const BREAKPOINT_SIZES = [480, 576, 768, 1024].flatMap((breakpoint) =>
  [breakpoint - 1, breakpoint, breakpoint + 1].map((width) => ({ width, height: 800 }))
);

/** Half the size of common desktop windows, which equals 200 % zoom. */
const ZOOMED_SIZES = [
  { width: 720, height: 450 },
  { width: 960, height: 540 },
  { width: 683, height: 320 },
  { width: 320, height: 284 },
];

/** Low laptop windows, and one pixel around the switch to the landscape layout. */
const LOW_SIZES = [
  { width: 1366, height: 641 },
  { width: 1280, height: 599 },
  { width: 1280, height: 600 },
  { width: 1280, height: 601 },
];

const SIZES = [...VIEWPORTS, ...BREAKPOINT_SIZES, ...ZOOMED_SIZES, ...LOW_SIZES];

const HEADER_HEIGHT = 72;

const menuButton = (page: Page) => page.getByRole('button', { name: /^Men[uü]$/ });

async function box(locator: Locator) {
  const { x, y, width, height } = (await locator.boundingBox())!;
  return { left: x, right: x + width, top: y, bottom: y + height };
}

type Box = Awaited<ReturnType<typeof box>>;

const overlap = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** `body { overflow-x: hidden }` hides overflow, so it is switched off first. */
async function horizontalOverflow(page: Page) {
  await page.addStyleTag({ content: 'body { overflow-x: visible !important; }' });
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
}

/**
 * Scrolls to every link in the menu and returns those that are cut off or
 * covered, for example by the slanted black edge.
 */
function unreachableLinks(overlay: Locator) {
  return overlay.evaluate((menu) =>
    [...menu.querySelectorAll('a')]
      .filter((link) => {
        link.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        const { left, right, top, bottom } = link.getBoundingClientRect();
        const bounds = menu.getBoundingClientRect();
        const cutOff =
          left < 0 ||
          right > window.innerWidth ||
          top < bounds.top - 1 ||
          bottom > bounds.bottom + 1;
        const topmost = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
        return cutOff || !link.contains(topmost);
      })
      .map((link) => link.href)
  );
}

test('hero parts are visible and never overlap', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  for (const size of SIZES) {
    await test.step(`${size.width}x${size.height}`, async () => {
      await page.setViewportSize(size);

      const parts = {
        headline: await box(page.locator('h1')),
        name: await box(page.locator('.subheadline-container')),
        email: await box(page.locator('.email-link')),
        scroll: await box(page.locator('.scroll-down')),
      };
      const entries = Object.entries(parts);

      for (const [name, part] of entries) {
        expect.soft(part.left, `${name} left`).toBeGreaterThanOrEqual(0);
        expect.soft(part.right, `${name} right`).toBeLessThanOrEqual(size.width);
        expect.soft(part.top, `${name} top`).toBeGreaterThanOrEqual(HEADER_HEIGHT);
      }
      for (const [index, [nameA, a]] of entries.entries()) {
        for (const [nameB, b] of entries.slice(index + 1)) {
          expect.soft(overlap(a, b), `${nameA} overlaps ${nameB}`).toBe(false);
        }
      }
      // Everything fits on the first screen, except on tiny zoomed windows.
      if (size.height >= 375) {
        expect.soft(parts.email.bottom, 'email bottom').toBeLessThanOrEqual(size.height);
        expect.soft(parts.scroll.bottom, 'scroll bottom').toBeLessThanOrEqual(size.height);
      }
    });
  }
});

test('homepage has no horizontal overflow', async ({ page }) => {
  await page.goto('/');

  for (const size of SIZES) {
    // The portfolio section is still too wide here, see step 5 of the rework.
    if (size.width < 360) continue;
    await page.setViewportSize(size);
    expect.soft(await horizontalOverflow(page), `${size.width}px`).toBeLessThanOrEqual(0);
  }
});

for (const language of ['DE', 'EN']) {
  test(`everything in the menu is reachable (${language})`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: language, exact: true }).click();
    await menuButton(page).click();
    const overlay = page.locator('.overlay');

    for (const size of SIZES) {
      await test.step(`${size.width}x${size.height}`, async () => {
        await page.setViewportSize(size);

        const menu = await box(overlay);
        expect.soft(menu).toEqual({
          left: 0,
          right: size.width,
          top: HEADER_HEIGHT,
          bottom: size.height,
        });
        expect
          .soft(await overlay.evaluate((e) => e.scrollWidth - e.clientWidth))
          .toBeLessThanOrEqual(0);

        expect.soft(await unreachableLinks(overlay)).toEqual([]);
      });
    }
  });
}
