import { readFileSync } from 'node:fs';

import { expect, test } from '@playwright/test';
const catalog = JSON.parse(readFileSync('src/press/catalog.json', 'utf8'));
const base = '/mouseion/';
test('中文与英文、主题、搜索和导航', async ({ page, isMobile }) => {
  await page.goto(base);
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await page.locator('#theme').click();
  await page.locator('.locale').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  if (isMobile) await page.locator('#menu').click();
  await expect(page.locator('#nav a').first()).toBeVisible();
  await page.locator('#find').click();
  await expect(page.getByRole('searchbox')).toBeVisible();
  await page.keyboard.press('Escape');
});
test('all published pages and assets under the project path', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  for (const lang of ['', 'en/']) {
    for (const section of [
      '',
      'writing/',
      'notes/',
      'series/',
      'research/',
      'about/',
      'publications/',
      'projects/',
      'reading/',
      'cv/',
    ]) {
      await page.goto(base + lang + section);
      await expect(page.locator('main')).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBeTruthy();
    }
  }
  expect(errors).toEqual([]);
});
test('阅读注释、译文和单语回退', async ({ page, isMobile }) => {
  test.skip(catalog.revision !== 'demo-v1', 'Initial fixtures');
  await page.goto(base + 'writing/canal-city/');
  const refs = page.locator('.footnote-ref a');
  await expect(refs).toHaveCount(2);
  if (isMobile) {
    await refs.first().click();
    await expect(page.locator('#annotation')).toContainText('纤道');
    await page.keyboard.press('Escape');
    await expect(refs.first()).toBeFocused();
  } else {
    await expect(page.locator('.aside-note')).toContainText('纤道');
    await refs.last().click();
    await page.locator('.footnote-backref').last().click();
    await expect(page).toHaveURL(/#fnref1:1$/);
  }
  await page.locator('.byline a').click();
  await expect(page.locator('article')).toHaveAttribute('lang', 'en');
  await page.goto(base + 'en/writing/');
  await expect(page.locator('main').getByText('重读《地中海》')).toHaveCount(1);
  await page.goto(base + 'writing/atlas/');
  await expect(page.locator('.katex').first()).toBeVisible();
  await expect(page.locator('.mermaid svg')).toBeVisible();
});
test('草稿和原模板路由不可访问', async ({ request }) => {
  for (const slug of ['writing/draft-example', 'notes/draft-example', 'blog', 'people', 'teaching'])
    expect((await request.get(base + slug + '/')).status()).toBe(404);
});
