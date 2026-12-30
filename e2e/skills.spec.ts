import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { VIEWPORTS } from './viewports';

const NAMES = [
  'Angular', 'React', 'JavaScript', 'TypeScript', 'Shopify', 'HTML',
  'CSS', 'GraphQL', 'REST API', 'Scrum', 'Git', 'Figma',
];

test('all skills are shown with a loaded icon', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.skill-item > span')).toHaveText(NAMES);

  for (const icon of await page.locator('.skills img').all()) {
    await icon.scrollIntoViewIfNeeded();
    await expect
      .poll(() => icon.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
  }
});

test('every row is full and centered, and nothing sticks out', async ({ page }) => {
  await page.goto('/');

  const sizes = [
    ...VIEWPORTS,
    ...[576, 577, 1024, 1025].map((width) => ({ width, height: 800 })),
  ];
  for (const size of sizes) {
    await page.setViewportSize(size);
    const { rows, tooWide, offCenter } = await page.locator('.skills-container').evaluate((list) => {
      const rows: Record<number, number> = {};
      const { left, right } = list.getBoundingClientRect();
      let tooWide = 0;
      for (const item of list.children) {
        const top = Math.round((item as HTMLElement).offsetTop);
        rows[top] = (rows[top] ?? 0) + 1;
        for (const child of item.children) {
          const box = child.getBoundingClientRect();
          if (box.left < left || box.right > right || child.scrollWidth > item.clientWidth) tooWide++;
        }
      }
      const last = [...list.children].filter(
        (item) => Math.round((item as HTMLElement).offsetTop) === Math.max(...Object.keys(rows).map(Number))
      );
      const lastLeft = last[0].getBoundingClientRect().left;
      const lastRight = last[last.length - 1].getBoundingClientRect().right;
      const offCenter = Math.abs(lastLeft - left - (right - lastRight));
      return { rows: Object.values(rows), tooWide, offCenter };
    });
    const columns = size.width <= 576 ? 3 : size.width <= 1024 ? 4 : 6;
    expect.soft(rows, `${size.width}px`).toEqual(
      Array(NAMES.length / columns).fill(columns)
    );
    expect.soft(offCenter, `${size.width}px`).toBeLessThanOrEqual(1);
    expect.soft(tooWide, `${size.width}px`).toBe(0);
  }
});

/** Counts running animations. The name alone is also set if its keyframes are missing. */
const countAnimations = (icon: Locator) =>
  icon.evaluate((element) => element.getAnimations().length);

test('icon moves on hover, but not with reduced motion', async ({ page }) => {
  await page.goto('/');
  const icon = page.locator('.skill-item img').first();

  await icon.hover();
  await expect.poll(() => countAnimations(icon)).toBe(1);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => countAnimations(icon)).toBe(0);
});

test.describe('on touch devices', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('icon moves when it is touched', async ({ page, browserName }) => {
    // Playwright's WebKit does not set `:hover` on a tap. Real iPhones need a manual check.
    test.skip(browserName === 'webkit');

    await page.goto('/');
    const icon = page.locator('.skill-item img').first();
    expect(await countAnimations(icon)).toBe(0);
    await icon.tap();
    await expect.poll(() => countAnimations(icon)).toBe(1);
  });
});
