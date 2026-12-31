import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

const menuButton = (page: Page) => page.getByRole('button', { name: 'Menü' });
const overlay = (page: Page) => page.locator('.overlay');
const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

test('menu button is large enough and announces its state', async ({ page }) => {
  await page.goto('/');
  const { width, height } = (await menuButton(page).boundingBox())!;
  expect(width).toBeGreaterThanOrEqual(44);
  expect(height).toBeGreaterThanOrEqual(44);

  await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
  await menuButton(page).click();
  await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'true');
  await menuButton(page).click();
  await expect(overlay(page)).toBeHidden();
});

test('menu works with the keyboard', async ({ page }) => {
  await page.goto('/');
  await menuButton(page).focus();
  await page.keyboard.press('Enter');
  await expect(overlay(page)).toBeVisible();

  // The page behind the menu cannot be reached.
  await expect(page.locator('main')).toHaveAttribute('inert');
  await expect(page.locator('app-footer')).toHaveAttribute('inert');

  await page.keyboard.press('Escape');
  await expect(overlay(page)).toBeHidden();
  await expect(menuButton(page)).toBeFocused();
  await expect(page.locator('main')).not.toHaveAttribute('inert');

  // Following a link moves the focus along to the section.
  await page.keyboard.press('Enter');
  await overlay(page).getByRole('link', { name: 'Portfolio' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#portfolio-section')).toBeFocused();
});

for (const path of ['/policy', '/legalnotice']) {
  test(`logo on ${path} opens the top of the homepage`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })
    );
    await menuButton(page).click();
    await page.getByRole('banner').getByRole('link', { name: 'Zur Startseite' }).click();

    await expect(page).toHaveURL('/');
    await expect(overlay(page)).toBeHidden();
    await expect(page.locator('app-contact')).toBeAttached();
    expect(await scrollY(page)).toBe(0);
  });
}

test('logo on the homepage scrolls to the top', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
  await page.getByRole('banner').getByRole('link', { name: 'Zur Startseite' }).click();
  await expect.poll(() => scrollY(page)).toBe(0);
});

test.describe('on touch devices', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 664 } });

  test('the page behind the open menu does not scroll', async ({ page }) => {
    await page.goto('/');
    await menuButton(page).tap();
    await expect(page.locator('body')).toHaveCSS('overflow-y', 'hidden');
    await menuButton(page).tap();
    await expect(page.locator('body')).not.toHaveCSS('overflow-y', 'hidden');
  });
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('nothing moves on its own and scrolling jumps', async ({ page }) => {
    await page.goto('/');
    for (const path of await page.locator('.scroll-down path').all()) {
      await expect(path).toHaveCSS('animation-name', 'none');
      // The whole arrow is visible: one dash as long as the path.
      await expect(path).toHaveCSS('stroke-dashoffset', '0px');
    }
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  });
});
