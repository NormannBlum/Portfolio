import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

const HEADER_HEIGHT = 72;
const LINKEDIN = 'https://linkedin.com/in/normann-blum-362141357';

const MENU_TARGETS = [
  { name: 'Über mich', section: '#about-me-section' },
  { name: 'Skills', section: '#my-skills-section' },
  { name: 'Portfolio', section: '#portfolio-section' },
  { name: 'Say Hi!', section: '#contact-section' },
];

async function openMenuAndClick(page: Page, name: string) {
  await page.getByRole('button', { name: 'Menü' }).click();
  await page.locator('.overlay').getByText(name, { exact: true }).click();
}

for (const path of ['/', '/policy', '/legalnotice']) {
  test(`menu links reach their section from ${path}`, async ({ page }) => {
    for (const { name, section } of MENU_TARGETS) {
      await page.goto(path);
      await openMenuAndClick(page, name);

      await expect(page.locator('.overlay')).toBeHidden();
      await expect(page).toHaveURL('/');
      // The section has to come to rest right below the sticky header.
      await expect
        .poll(async () => {
          const { y } = (await page.locator(section).boundingBox())!;
          return Math.abs(y - HEADER_HEIGHT);
        })
        .toBeLessThanOrEqual(1);
    }
  });

  test(`footer on ${path} links to both legal pages`, async ({ page }) => {
    for (const [name, target] of [
      ['Impressum', '/legalnotice'],
      ['Datenschutz', '/policy'],
    ]) {
      await page.goto(path);
      await page.locator('footer').getByRole('link', { name, exact: true }).click();
      await expect(page).toHaveURL(target);
    }
  });
}

test('footer shows the current year', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('footer')).toContainText(
    `© Normann Blum ${new Date().getFullYear()}`
  );
});

test('LinkedIn links lead to the profile', async ({ page }) => {
  await page.goto('/');
  const links = page.locator('a[href*="linkedin.com"]');
  await expect(links).toHaveCount(2);
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute('href', LINKEDIN);
  }
});

test('language choice survives a reload and updates the document', async ({ page }) => {
  const html = page.locator('html');
  const description = page.locator('meta[name="description"]');

  await page.goto('/');
  await expect(html).toHaveAttribute('lang', 'de');
  await expect(description).toHaveAttribute('content', /Frontend-Entwickler/);

  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(html).toHaveAttribute('lang', 'en');

  await page.reload();
  await expect(html).toHaveAttribute('lang', 'en');
  await expect(description).toHaveAttribute('content', /frontend developer/);
  await expect(page.locator('#about-me-section h2')).toHaveText('About me');
});

test('every page has its own title in the current language', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Normann Blum');

  await page.getByRole('contentinfo').getByRole('link', { name: 'Impressum' }).click();
  await expect(page).toHaveTitle('Impressum | Normann Blum');

  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page).toHaveTitle('Legal notice | Normann Blum');

  await page.goto('/policy');
  await expect(page).toHaveTitle('Privacy Policy | Normann Blum');
});

// The privacy policy promises this.
test('the pages set no cookies and load nothing from other providers', async ({ context, page }) => {
  const hosts = new Set<string>();
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http')) hosts.add(url.host);
  });

  for (const path of ['/', '/policy', '/legalnotice']) {
    await page.goto(path, { waitUntil: 'networkidle' });
  }

  expect([...hosts]).toEqual([new URL(page.url()).host]);
  expect(await context.cookies()).toEqual([]);
});

for (const path of ['/', '/policy', '/legalnotice']) {
  test(`all email links on ${path} go to the contact address`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('main h1')).toBeVisible();

    const links = await page
      .locator('a[href^="mailto:"]')
      .evaluateAll((all) => all.map((link) => link.getAttribute('href')));

    expect(links.length).toBeGreaterThan(0);
    expect(new Set(links)).toEqual(new Set(['mailto:kontakt@normann-blum.de']));
  });
}
