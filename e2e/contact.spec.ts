import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { VIEWPORTS } from './viewports';

const ENDPOINT = 'https://normann-blum.de/sendMail.php';

const DATA = {
  name: 'Max Muster',
  email: 'max@example.com',
  message: 'Hallo, das ist ein Test.',
};

/** Answers the mail request in the browser, so no real mail is ever sent. */
async function mockMail(page: Page, status: number | 'offline') {
  const bodies: unknown[] = [];
  await page.route(ENDPOINT, (route) => {
    bodies.push(JSON.parse(route.request().postData()!));
    return status === 'offline'
      ? route.abort()
      : route.fulfill({ status, body: '', headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  return bodies;
}

async function fillForm(page: Page) {
  await page.getByLabel('Ihr Name').fill(DATA.name);
  await page.getByLabel('Ihre E-Mail').fill(DATA.email);
  await page.getByLabel('Ihre Nachricht').fill(DATA.message);
  // The label contains a link, so the checkbox itself is clicked.
  await page.getByRole('checkbox').check();
}

const submit = (page: Page) => page.locator('app-contact button[type="submit"]');
/** The lines for errors are always there, so only those with text count. */
const errors = (page: Page) => page.locator('.form-error').filter({ hasText: /\S/ });
const status = (page: Page) => page.locator('app-contact').getByRole('status');

test('sends the data once, reports success and empties the form', async ({ page }) => {
  const bodies = await mockMail(page, 200);
  await page.goto('/');
  await fillForm(page);
  await submit(page).click();

  await expect(status(page)).toHaveText('Das hat geklappt!');
  expect(bodies).toEqual([{ ...DATA, privacy: true, website: '' }]);
  await expect(page.getByLabel('Ihr Name')).toHaveValue('');
  await expect(page.getByRole('checkbox')).not.toBeChecked();
  await expect(errors(page)).toHaveCount(0);

  await page.getByLabel('Ihr Name').fill('M');
  await expect(status(page)).toBeEmpty();
});

for (const answer of [400, 500, 'offline'] as const) {
  test(`reports an error and keeps the text (${answer})`, async ({ page }) => {
    await mockMail(page, answer);
    await page.goto('/');
    await fillForm(page);
    await submit(page).click();

    await expect(status(page)).toContainText('Das hat leider nicht geklappt');
    await expect(status(page).getByRole('link')).toHaveAttribute('href', /^mailto:/);
    await expect(page.getByLabel('Ihre Nachricht')).toHaveValue(DATA.message);
  });
}

test('cannot be sent twice while it is being sent', async ({ page }) => {
  let requests = 0;
  let answer = () => {};
  const wait = new Promise<void>((resolve) => (answer = resolve));
  await page.route(ENDPOINT, async (route) => {
    requests++;
    await wait;
    await route.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  await page.goto('/');
  await fillForm(page);
  await submit(page).click();

  await expect(submit(page)).toHaveText('Wird gesendet …');
  await expect(submit(page)).toHaveAttribute('aria-disabled', 'true');
  await submit(page).click({ force: true });
  await page.getByLabel('Ihr Name').press('Enter');
  answer();
  await expect(status(page)).toHaveText('Das hat geklappt!');
  expect(requests).toBe(1);
});

test('shows what is missing and never sends an incomplete form', async ({ page }) => {
  const bodies = await mockMail(page, 200);
  await page.goto('/');
  await submit(page).click();

  await expect(errors(page)).toHaveCount(4);
  await expect(page.getByLabel('Ihr Name')).toBeFocused();
  await expect(page.getByLabel('Ihr Name')).toHaveAccessibleDescription(/erforderlich/);

  await fillForm(page);
  await page.getByRole('checkbox').uncheck();
  await submit(page).click();
  await expect(errors(page)).toHaveCount(1);
  await expect(page.getByRole('checkbox')).toBeFocused();
  expect(bodies).toEqual([]);
});

test('fits every screen', async ({ page }) => {
  await page.goto('/');
  await page.addStyleTag({ content: 'body { overflow-x: visible !important; }' });
  // Shows the longest messages at the same time.
  await submit(page).click();
  await expect(errors(page)).toHaveCount(4);

  for (const size of VIEWPORTS) {
    await page.setViewportSize(size);
    const result = await page.evaluate(() => {
      const { clientWidth, scrollWidth } = document.documentElement;
      const full = (selector: string) => {
        const { left, right } = document.querySelector(selector)!.getBoundingClientRect();
        return left <= 0 && right >= clientWidth;
      };
      const fields = [...document.querySelectorAll('.form-field :is(input, textarea)')];
      return {
        overflow: scrollWidth - clientWidth,
        fullWidth: full('.contact-container') && full('.footer'),
        // Safari on the iPhone zooms in on fields with smaller text.
        smallText: fields.filter((field) => parseFloat(getComputedStyle(field).fontSize) < 16).length,
      };
    });
    expect
      .soft(result, `${size.width}px`)
      .toEqual({ overflow: 0, fullWidth: true, smallText: 0 });
  }
});

for (const width of [1280, 390, 320]) {
  test(`nothing moves while clicking through the fields (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const layout = () =>
      page.locator('.form-wrapper').evaluate((note: HTMLElement) => ({
        height: note.offsetHeight,
        dots: ['top', 'left', 'width', 'background-position', 'background-size'].map((name) =>
          getComputedStyle(note, '::after').getPropertyValue(name)
        ),
        fields: [...note.querySelectorAll('input, textarea, button')].map(
          (field) => Math.round(field.getBoundingClientRect().top - note.getBoundingClientRect().top)
        ),
      }));
    const before = await layout();
    expect(before.dots).toContain('100px 100px');

    for (const label of ['Ihr Name', 'Ihre E-Mail', 'Ihre Nachricht', 'Ihr Name']) {
      await page.getByLabel(label).click();
      expect(await layout()).toEqual(before);
    }
    // Leaving the empty fields has shown their errors.
    await expect(errors(page)).toHaveCount(3);

    await page.getByRole('button', { name: 'Sag Hallo' }).click();
    await expect(errors(page)).toHaveCount(4);
    expect(await layout()).toEqual(before);
  });
}

test('every error fits on one line on the smallest screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  for (const [language, send] of [['de', 'Sag Hallo'], ['en', 'Say Hello']]) {
    if (language === 'en') await page.evaluate(() => localStorage.setItem('language', 'en'));
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await page.getByRole('button', { name: send }).click();
    await expect(errors(page)).toHaveCount(4);
    const lines = await errors(page).evaluateAll((all) =>
      all.map((error) => Math.round(error.clientHeight / parseFloat(getComputedStyle(error).lineHeight)))
    );
    expect(lines, language).toEqual([1, 1, 1, 1]);
  }
});

test('footer logo works with the keyboard', async ({ page }) => {
  for (const path of ['/', '/policy']) {
    await page.goto(path);
    const logo = page.locator('footer').getByRole('link', { name: 'Zur Startseite' });
    await logo.focus();
    // The browser scrolls smoothly to the logo first. Chrome stops a few pixels
    // below the top if the next scroll starts before this one has ended.
    await expect(logo).toBeInViewport({ ratio: 1 });
    let position = -1;
    await expect
      .poll(async () => position === (position = await page.evaluate(() => scrollY)), {
        intervals: [200],
      })
      .toBe(true);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/');
    await expect(page.locator('app-hero')).toBeVisible();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  }
});
