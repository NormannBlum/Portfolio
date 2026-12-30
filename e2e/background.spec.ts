import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

const DOT_SPACING = 150;

/** The element at the pointer. The others are fading copies of it. */
const glow = (page: Page) => page.locator('.glow').last();

/** How far the green dots are off the page grid, in pixels. */
function gridOffset(page: Page) {
  return glow(page).evaluate((glow, spacing) => {
    const { left, top } = glow.getBoundingClientRect();
    const [x, y] = getComputedStyle(glow).backgroundPosition.split(' ').map(parseFloat);
    const offset = (value: number) => {
      const rest = ((value % spacing) + spacing) % spacing;
      return Math.min(rest, spacing - rest);
    };
    const pageOffset = parseFloat(
      getComputedStyle(document.body).backgroundPosition.split(',')[0].split(' ')[1]
    );
    // The grid is centered, so one column of dots lies in the middle of the page.
    const pageLeft = (document.body.clientWidth - spacing) / 2;
    return Math.max(offset(left + scrollX + x - pageLeft), offset(top + scrollY + y - pageOffset));
  }, DOT_SPACING);
}

/** Distance between the center of the glow and a point in the window. */
function distanceTo(page: Page, x: number, y: number) {
  return glow(page).evaluate(
    (glow, point) => {
      const { left, top, width, height } = glow.getBoundingClientRect();
      return Math.hypot(left + width / 2 - point.x, top + height / 2 - point.y);
    },
    { x, y }
  );
}

test('dots have the same spacing on every page', async ({ page }) => {
  for (const path of ['/', '/policy', '/legalnotice']) {
    await page.goto(path);
    await expect(page.locator('body')).toHaveCSS(
      'background-size',
      `${DOT_SPACING}px ${DOT_SPACING}px, auto, auto`
    );
  }
});

test('the first row of dots starts right below the header', async ({ page }) => {
  await page.goto('/');
  const firstRow = await page.evaluate((spacing) => {
    const [position] = getComputedStyle(document.body).backgroundPosition.split(',');
    const headerHeight = document.querySelector('header')!.offsetHeight;
    const center = parseFloat(position.split(' ')[1]) + spacing / 2;
    return ((center - headerHeight) % spacing + spacing) % spacing;
  }, DOT_SPACING);
  expect(firstRow).toBe(24);
});

test('green dots follow the mouse and stay on the grid', async ({ page }) => {
  await page.goto('/');
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await expect(glow(page)).toHaveCSS('opacity', '0');

  for (const [x, y] of [[100, 200], [333, 411], [1279, 719]]) {
    await page.mouse.move(x, y);
    await expect(glow(page)).toHaveCSS('opacity', '1');
    await expect.poll(() => distanceTo(page, x, y)).toBeLessThanOrEqual(1);
    expect(await gridOffset(page)).toBeLessThan(0.1);
  }

  // Scrolling moves the page under a resting mouse.
  for (const top of [777, 100000]) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), top);
    await expect.poll(() => distanceTo(page, 1279, 719)).toBeLessThanOrEqual(1);
    expect(await gridOffset(page)).toBeLessThan(0.1);
  }
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height);
});

test('there is no mouse effect with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.mouse.move(300, 300);
  await page.mouse.move(400, 400);
  await expect(glow(page)).not.toHaveClass(/is-visible/);
});

test('dots keep glowing for a moment after the mouse has moved on', async ({ page }) => {
  // Stops every copy halfway, so the result does not depend on the speed of the test.
  await page.addInitScript(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const animation = animate.apply(this, args);
      animation.pause();
      animation.currentTime = Number(animation.effect!.getComputedTiming().duration) / 2;
      return animation;
    };
  });
  await page.goto('/');
  await page.mouse.move(200, 300);
  await page.mouse.move(210, 300);
  await expect(glow(page)).toHaveCSS('opacity', '1');
  await page.mouse.move(1100, 600);

  const copies = () =>
    page.locator('.glow:not(:last-child)').evaluateAll((elements) =>
      elements.map((element) => ({
        left: element.getBoundingClientRect().left,
        opacity: Number(getComputedStyle(element).opacity),
      }))
    );
  // At least one copy is still visible near the old position, then all are gone.
  expect((await copies()).some(({ left, opacity }) => left < 0 && opacity > 0)).toBe(true);
  await page
    .locator('.glow:not(:last-child)')
    .evaluateAll((all) => all.forEach((copy) => copy.getAnimations().forEach((a) => a.finish())));
  expect((await copies()).every(({ opacity }) => opacity === 0)).toBe(true);
});
