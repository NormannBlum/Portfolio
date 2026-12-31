import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { VIEWPORTS } from './viewports';

const photo = (page: Page) => page.locator('.about-me-image');
const button = (page: Page) => page.locator('.about-me-button');

/** Checks the black frame, which is moved out from behind the photo. */
async function expectFrame(target: Locator, visible: boolean) {
  await expect
    .poll(() =>
      target.evaluate((element) => {
        const { opacity, transform } = getComputedStyle(element, '::after');
        const { m41, m42 } = new DOMMatrix(transform);
        return [Number(opacity), Math.round(m41), Math.round(m42)];
      })
    )
    .toEqual(visible ? [1, 10, 10] : [0, 0, 0]);
}

/** Scrolls until the top of the photo is at the given part of the screen height. */
function scrollPhotoTo(page: Page, part: number) {
  return photo(page).evaluate((element, part) => {
    const top = element.getBoundingClientRect().top + scrollY - innerHeight * part;
    scrollTo({ top, behavior: 'instant' });
  }, part);
}

test('photo and button fit together on every screen', async ({ page }) => {
  await page.goto('/');

  for (const size of [...VIEWPORTS, { width: 1025, height: 768 }]) {
    await page.setViewportSize(size);
    const image = (await photo(page).boundingBox())!;
    const link = (await button(page).boundingBox())!;
    const text = (await page.locator('.about-me-text').boundingBox())!;
    const name = `${size.width}px`;

    expect.soft(image.width, name).toBeCloseTo(image.height, 0);
    // Room for the frame, which reaches 10px beyond the photo.
    expect.soft(image.x + image.width + 10, name).toBeLessThanOrEqual(size.width);
    if (size.width <= 1024) {
      expect.soft(link.width, name).toBeCloseTo(image.width, 0);
      expect.soft(link.x, name).toBeCloseTo(image.x, 0);
      expect.soft(link.y, name).toBeGreaterThan(image.y + image.height + 10);
    } else {
      expect.soft(image.x, name).toBeGreaterThan(text.x + text.width);
      expect.soft(link.y, name).toBeGreaterThan(text.y + text.height);
      expect.soft(link.x + link.width, name).toBeLessThanOrEqual(text.x + text.width);
    }
  }
});

test('frame appears on hover', async ({ page }) => {
  await page.goto('/');
  await photo(page).scrollIntoViewIfNeeded();
  await expectFrame(photo(page), false);
  await photo(page).hover();
  await expectFrame(photo(page), true);
  await page.mouse.move(0, 0);
  await expectFrame(photo(page), false);
});

test.describe('on touch devices', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('frame comes and goes while scrolling, without a tap', async ({ page }) => {
    await page.goto('/');
    await scrollPhotoTo(page, 0.9);
    await expectFrame(photo(page), false);
    await scrollPhotoTo(page, 0.3);
    await expectFrame(photo(page), true);
    await scrollPhotoTo(page, -0.4);
    await expectFrame(photo(page), false);
    await scrollPhotoTo(page, 0.3);
    await expectFrame(photo(page), true);
  });

  test('frame is always visible with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expectFrame(photo(page), true);
  });
});
