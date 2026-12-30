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

// Angular renames the keyframes of a component, but misses `animation` as the
// first declaration inside `@media` once the build has removed the whitespace.
// The animation then silently never runs, and only in the production build.
test('every animation has its keyframes', async ({ page }) => {
  await page.goto('/');

  const missing = await page.evaluate(() => {
    const used = new Set<string>();
    const defined = new Set(['none']);
    const collect = (rules: CSSRuleList) => {
      for (const rule of rules) {
        if (rule instanceof CSSKeyframesRule) {
          defined.add(rule.name);
          continue;
        }
        if (rule instanceof CSSStyleRule && rule.style.animationName) {
          rule.style.animationName.split(', ').forEach((name) => used.add(name));
        }
        if ('cssRules' in rule) collect(rule.cssRules as CSSRuleList);
      }
    };
    for (const sheet of document.styleSheets) collect(sheet.cssRules);
    return [...used].filter((name) => !defined.has(name));
  });

  expect(missing).toEqual([]);
});
