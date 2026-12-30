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

function horizontalOverflow(page: Page) {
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
    await page.setViewportSize(size);
    // Polls, because the layout may need a moment after the resize.
    await expect
      .configure({ soft: true })
      .poll(() => horizontalOverflow(page), { message: `${size.width}px`, timeout: 2000 })
      .toBeLessThanOrEqual(0);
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

test('no text is cut off at the edges of the smallest screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  // Shows the project details, which stay outside until they open.
  await page.emulateMedia({ reducedMotion: 'reduce' });

  for (const path of ['/', '/policy', '/legalnotice']) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const cutOff = await page.locator('main, footer').evaluateAll((parts) =>
      parts.flatMap((part) => {
        const texts: string[] = [];
        const walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const range = document.createRange();
          range.selectNodeContents(walker.currentNode);
          const hidden = walker.currentNode.parentElement!.closest('.hp-field');
          const outside = [...range.getClientRects()].some(
            ({ left, right, width }) =>
              width > 0 && (left < 0 || right > document.documentElement.clientWidth)
          );
          if (outside && !hidden) texts.push(walker.currentNode.textContent!.trim());
        }
        return texts;
      })
    );
    expect.soft(cutOff, path).toEqual([]);
  }
});

test('small links and buttons are easy to tap', async ({ page }) => {
  for (const width of [320, 390, 820]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/legalnotice');
    const controls = page.locator('.lang-btn, .hamburger, footer a:not(.logo)');
    expect(await controls.count()).toBe(8);

    for (const control of await controls.all()) {
      await control.evaluate((element) =>
        element.scrollIntoView({ block: 'center', behavior: 'instant' })
      );
      const size = await control.evaluate((element) => {
        const { left, right, top, bottom } = element.getBoundingClientRect();
        const [x, y] = [(left + right) / 2, (top + bottom) / 2];
        const reach = (dx: number, dy: number) => {
          let steps = 0;
          while (
            steps < 100 &&
            element.contains(document.elementFromPoint(x + dx * (steps + 1), y + dy * (steps + 1)))
          ) steps++;
          return steps;
        };
        return {
          name: element.textContent!.trim() || element.innerHTML.slice(0, 60),
          width: reach(-1, 0) + reach(1, 0) + 1,
          height: reach(0, -1) + reach(0, 1) + 1,
        };
      });
      expect.soft(Math.min(size.width, size.height), `${size.name} at ${width}px`).toBeGreaterThanOrEqual(43);
    }
  }
});

test('the footer ends at the bottom of the window on short pages', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1400 });
  await page.goto('/legalnotice');

  const footer = (await page.locator('footer').boundingBox())!;
  expect(footer.y + footer.height).toBeCloseTo(1400, 0);
});

for (const path of ['/legalnotice', '/policy']) {
  test(`${path} links the email address`, async ({ page }) => {
    await page.goto(path);

    await expect(page.locator('main').getByRole('link', { name: 'kontakt@normann-blum.de' })).toHaveAttribute(
      'href',
      'mailto:kontakt@normann-blum.de'
    );
  });
}
