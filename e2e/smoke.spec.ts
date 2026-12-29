import { expect, test } from './fixtures';

const PAGES = [
  { path: '/', heading: /Frontend\s+Developer/ },
  { path: '/legalnotice', heading: 'Impressum' },
  { path: '/policy', heading: 'Datenschutzerklärung' },
];

for (const { path, heading } of PAGES) {
  test(`${path} loads without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    await page.goto(path);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    expect(errors).toEqual([]);
  });
}

test('the mail endpoint cannot be reached from tests', async ({ page }) => {
  await page.goto('/');

  const result = await page.evaluate(() =>
    fetch('https://normann-blum.de/sendMail.php', { mode: 'no-cors' }).then(
      () => 'reached',
      () => 'blocked'
    )
  );

  expect(result).toBe('blocked');
});
