import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { VIEWPORTS } from './viewports';

const NUMBERS = ['01/03', '02/03', '03/03'];

/** Checks whether the text, the colors and the frame of a project are shown. */
async function expectOpen(project: Locator, open: boolean) {
  await expect(project.locator('.project-info')).toHaveCSS('opacity', open ? '1' : '0');
  await expect(project.locator('img')).toHaveCSS('filter', `grayscale(${open ? 0 : 1})`);
  if (!open) return;

  // The frame is as large as the image and only slightly moved.
  const frame = await project.locator('.project-image').evaluate((image) => {
    const { left, top, width, height, borderLeftWidth } = getComputedStyle(image, '::before');
    const border = 2 * parseFloat(borderLeftWidth);
    const box = image.getBoundingClientRect();
    return {
      offset: Math.abs(parseFloat(left)) + Math.abs(parseFloat(top)),
      wider: Math.round(Math.abs(parseFloat(width) - box.width)) <= border,
      higher: Math.round(Math.abs(parseFloat(height) - box.height)) <= border,
    };
  });
  expect(frame).toEqual({ offset: 0, wider: true, higher: true });
}

/** Scrolls until the top of an element is at the given part of the screen height. */
function scrollTopTo(target: Locator, part: number) {
  return target.evaluate((element, part) => {
    const top = element.getBoundingClientRect().top + scrollY - innerHeight * part;
    scrollTo({ top, behavior: 'instant' });
  }, part);
}

const projects = (page: Page) => page.locator('.project');

test('numbers are always visible and overlap nothing', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.project-number')).toHaveText(NUMBERS);

  const sizes = [...VIEWPORTS, { width: 1025, height: 768 }];
  for (const size of sizes) {
    await page.setViewportSize(size);
    const problems = await projects(page).evaluateAll((all) =>
      all.flatMap((project) => {
        const box = (selector: string) => project.querySelector(selector)!.getBoundingClientRect();
        const number = box('.project-number');
        const found: string[] = [];
        if (!project.querySelector('.project-number')!.checkVisibility({ opacityProperty: true }))
          found.push('hidden');
        if (number.left < 0 || number.right > innerWidth) found.push('cut off');
        for (const selector of ['.project-image', '.project-info']) {
          const other = box(selector);
          // The closed text is moved sideways, so only the height counts there.
          const sideBySide =
            selector === '.project-image' &&
            (other.left >= number.right || other.right <= number.left);
          if (!sideBySide && other.top < number.bottom && number.top < other.bottom)
            found.push(`overlaps ${selector}`);
        }
        return found;
      })
    );
    expect.soft(problems, `${size.width}x${size.height}`).toEqual([]);
  }
});

test('links have a name in both languages', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Join im Browser öffnen' })).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Github: Join' })).toHaveCount(1);
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Open Join in the browser' })).toHaveCount(1);
});

test('with a mouse, a project is open only while it is hovered', async ({ page }) => {
  await page.goto('/');
  const [first, second] = await projects(page).all();
  await scrollTopTo(first, 0.2);
  await expectOpen(first, false);

  await first.hover();
  await expectOpen(first, true);
  await expectOpen(second, false);

  await second.hover();
  await expectOpen(first, false);
  await expectOpen(second, true);
});

test('with the keyboard, a project opens when its link has the focus', async ({ page }) => {
  await page.goto('/');
  const project = projects(page).nth(1);
  await page.keyboard.press('Shift');
  await project.locator('a').first().focus();
  await expectOpen(project, true);
  await page.locator('.project a').first().focus();
  await expectOpen(project, false);
});

test.describe('on touch devices', () => {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 844, height: 390 },
    { width: 768, height: 1024 },
  ]) {
    test.describe(`${viewport.width}x${viewport.height}`, () => {
      test.use({ hasTouch: true, isMobile: true, viewport });

      test('projects open and close while scrolling, without a tap', async ({ page }) => {
        await page.goto('/');
        for (const project of await projects(page).all()) {
          await scrollTopTo(project, 0.9);
          await expectOpen(project, false);
          await scrollTopTo(project, 0.3);
          await expectOpen(project, true);
          // Scrolled past it.
          const height = await project.evaluate((element) => element.clientHeight / innerHeight);
          await scrollTopTo(project, 0.1 - height);
          await expectOpen(project, false);
        }
        // And back up again.
        await scrollTopTo(projects(page).first(), 0.3);
        await expectOpen(projects(page).first(), true);
      });
    });
  }

  test.describe('with reduced motion', () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

    test('all projects are always open', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      for (const project of await projects(page).all()) await expectOpen(project, true);
    });
  });
});
