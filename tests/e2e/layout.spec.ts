import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, openSite, pickPluginFolder, sampleConfig, test, watchPage } from './harness.ts';

// The redesign's layouts (docs/phase-redesign-plan.md): top bar title and actions, the editor's side check on wide
// screens, the tab bar and file popup on a phone, and the section links on Settings.
const config = () =>
  sampleConfig({
    rules: [{ id: 1, enabled: true, reply: 'Привет, {user}!', channels: [], conditions: [{ type: 'word', match: 'привет' }] }],
    next_rule_id: 2,
  });
const scan = async (page: Page) => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations.map((v) => `${v.id}: ${v.help}`);
const noSideScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

test('the top bar holds the page title and its actions; editor pages show where they belong', async ({ page }) => {
  const problems = watchPage(page);
  await openSite(page, { config: config() });
  await pickPluginFolder(page);
  await page.getByRole('button', { name: 'Правила', exact: true }).click();
  const bar = page.getByRole('banner');
  await expect(bar.getByRole('heading', { name: 'Правила', level: 1 })).toBeVisible();
  await expect(bar.getByRole('button', { name: 'Добавить правило' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await bar.getByRole('button', { name: 'Добавить правило' }).click();
  await expect(bar.getByRole('heading', { name: 'Создание', level: 1 })).toBeVisible();
  await expect(bar.getByRole('button', { name: 'Добавить правило' })).toHaveCount(0); // the list's actions left with the list
  await bar.getByRole('button', { name: 'К разделу «Правила»' }).click();
  await expect(bar.getByRole('heading', { name: 'Правила', level: 1 })).toBeVisible();
  expect(problems).toEqual([]);
});

test('wide screen: the editor shows the check beside the form instead of a «Проверка» button', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openSite(page, { config: config() });
  await pickPluginFolder(page);
  await page.goto(page.url().replace(/#.*$/, '') + '#/rules/1');
  const form = page.getByRole('region', { name: 'Правило #1' });
  await expect(form).toBeVisible();
  await expect(form.getByRole('button', { name: 'Проверка', exact: true })).toHaveCount(0);
  const side = form.getByRole('complementary', { name: 'Проверка' });
  await side.getByLabel('Сообщение в чате').fill('привет');
  await expect(side.getByText('Привет, зритель!')).toBeVisible();
  expect(await scan(page)).toEqual([]);
});

test('a phone: tabs at the bottom switch pages, the file is behind a top-bar button, nothing scrolls sideways', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await openSite(page, { config: config() });
  await pickPluginFolder(page);
  const tabs = page.getByRole('navigation', { name: 'Разделы', exact: true });
  const box = await tabs.boundingBox();
  expect(box && box.y + box.height).toBeGreaterThan(700); // at the bottom of the screen
  await tabs.getByRole('button', { name: 'Правила' }).click();
  await expect(page.getByRole('heading', { name: 'Правила', level: 1 })).toBeVisible();
  expect(await noSideScroll(page)).toBe(true);
  await expect(page.locator('.sidebar .file-box')).toBeHidden();
  await page.getByRole('button', { name: 'Файл настроек' }).click();
  const pop = page.getByRole('region', { name: 'Файл настроек' });
  await expect(pop.locator('.file-box .path')).toHaveText('plugin');
  expect(await scan(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(pop).toBeHidden();
  await expect(page.getByRole('button', { name: 'Файл настроек' })).toBeFocused();
  await tabs.getByRole('button', { name: 'Настройки' }).click();
  expect(await noSideScroll(page)).toBe(true);
});

test('Settings: the section links move to the card and its heading', async ({ page }) => {
  await openSite(page, { config: config() });
  await pickPluginFolder(page);
  const before = page.url();
  await page.getByRole('navigation', { name: 'Разделы страницы' }).getByRole('button', { name: 'Защита от мута' }).click();
  const heading = page.getByRole('heading', { name: 'Защита от мута', level: 2 });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  expect(page.url()).toBe(before); // buttons, not #anchors: the router's hash is untouched
});
