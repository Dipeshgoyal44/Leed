import { test, expect, type Page } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import lessons from '../../content/ga/process/lessons.json';

const DOMAINS = ['process', 'ea', 'mr', 'eq', 'we', 'lt', 'ss', 'ip'];

/** Clicks through a lesson and its quick check, choosing the first option each time. */
async function doLesson(page: Page, id: string) {
  await page.goto(`/lesson/?id=${id}`);
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeVisible();
  for (let i = 0; i < 20; i++) {
    const next = page.getByRole('button', { name: /^(Next|Start quick check)$/ });
    if (!(await next.isVisible().catch(() => false))) break;
    const label = await next.textContent();
    await next.click();
    if (label === 'Start quick check') break;
  }
  for (let i = 0; i < 3; i++) {
    await expect(page.getByText(`Quick check ${i + 1} of 3`)).toBeVisible();
    await page.getByRole('radio').first().click();
    await page.getByRole('button', { name: 'Fairly sure' }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
  }
  await expect(page.getByRole('heading', { name: 'Lesson done' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('1 of 8 lessons done')).toBeVisible();
}

// Behave like the app opened from the Home Screen, so the one-time install guide stays out of the way.
test.beforeEach(async ({ page }, info) => {
  if (info.title.includes('install guide') || info.title.includes('browser tab')) return;
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
});

test('the install guide shows once in Safari, then never again', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Add LEED Sprout to your Home Screen')).toBeVisible();
  await page.getByRole('button', { name: /close|done|got it/i }).first().click();
  await page.reload();
  await expect(page.locator('h1').first()).toBeVisible();
  await page.waitForTimeout(800);
  await expect(page.getByText('Add LEED Sprout to your Home Screen')).toBeHidden();
});

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, 'page should not scroll sideways').toBeLessThanOrEqual(1);
}

test('every screen loads without errors or sideways scrolling', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  for (const path of ['/', '/learn/', '/practice/', '/cards/', '/progress/', '/settings/', '/mock/', '/glossary/', '/exam-info/', '/sources/', '/numbers/', '/exam-day/', ...DOMAINS.map((d) => `/summary/?d=${d}`)]) {
    await page.goto(path);
    await expect(page.locator('h1').first()).toBeVisible();
    await noHorizontalScroll(page);
  }
  expect(errors).toEqual([]);
});

test('every lesson screen and diagram fits the phone', async ({ page }) => {
  test.setTimeout(600_000);
  const all = DOMAINS.flatMap((d) => JSON.parse(readFileSync(`content/ga/${d}/lessons.json`, 'utf8')) as { id: string; screens: unknown[] }[]);
  expect(all.length).toBeGreaterThanOrEqual(40);
  for (const l of all) {
    await page.goto(`/lesson/?id=${l.id}`);
    for (let s = 0; s < l.screens.length; s++) {
      await expect(page.locator('main svg').first()).toBeVisible({ timeout: 5000 }).catch(() => {});
      await noHorizontalScroll(page);
      const next = page.getByRole('button', { name: /^(Next|Start quick check)$/ });
      await next.click();
    }
    await expect(page.getByText('Quick check 1 of 3')).toBeVisible();
  }
});

test('a finished lesson is kept after reload and shows in Today', async ({ page }) => {
  await doLesson(page, 'ga-proc-l01');
  await page.reload();
  await page.goto('/learn/');
  await expect(page.getByText("1 of 8 lessons done").first()).toBeVisible();
  await page.goto('/');
  await expect(page.getByText(/Lesson: How a project|Lesson: USGBC|review|new question/).first()).toBeVisible();
});

test('works offline after the first visit, and an update keeps progress', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await doLesson(page, 'ga-proc-l01');

  await context.setOffline(true);
  for (const path of ['/', '/learn/', '/lesson/?id=ga-proc-l02', '/cards/', '/mock/', '/glossary/?q=GBCI']) {
    await page.goto(path);
    await expect(page.locator('h1, main').first()).toBeVisible();
  }
  await page.goto('/lesson/?id=ga-proc-l02');
  await expect(page.locator('main svg').first()).toBeVisible();
  await context.setOffline(false);

  // Publish a "new version" by changing the service worker file.
  const swPath = 'out/sw.js';
  const original = readFileSync(swPath, 'utf8');
  writeFileSync(swPath, original.replace(/const VERSION = "([^"]+)"/, 'const VERSION = "$1-next"'));
  try {
    await page.goto('/');
    await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));
    await expect(page.getByText('A new version is ready. Your progress is kept.')).toBeVisible({ timeout: 15000 });
    const reloaded = page.waitForEvent('load');
    await page.getByRole('button', { name: 'Update' }).click();
    await reloaded; // the app reloads itself onto the new version
    await expect.poll(() => page.evaluate(() => caches.keys()).catch(() => [] as string[]), { timeout: 10000 }).toContain(original.match(/const VERSION = "([^"]+)"/)![1].replace(/^/, 'sprout-') + '-next');
    await page.goto('/learn/');
    await expect(page.getByText("1 of 8 lessons done").first()).toBeVisible();
  } finally {
    writeFileSync(swPath, original);
  }
});

test('in a browser tab with progress, Today and Settings warn to use the Home Screen app', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Add LEED Sprout to your Home Screen')).toBeVisible();
  await page.getByRole('button', { name: /close|done|got it/i }).first().click();
  await doLesson(page, 'ga-proc-l01');
  await page.goto('/');
  await expect(page.getByText('You’re in a browser tab.')).toBeVisible();
  await page.goto('/settings/');
  await expect(page.getByTestId('storage-status')).toContainText('Open from your Home Screen');
});

test('from the Home Screen, Settings says progress is saved and Today shows no tab warning', async ({ page }) => {
  await doLesson(page, 'ga-proc-l01');
  await page.goto('/');
  await expect(page.getByText('You’re in a browser tab.')).toHaveCount(0);
  await page.goto('/settings/');
  await expect(page.getByTestId('storage-status')).toContainText('Saved on this iPhone');
});

test('numbers to know: list, cover to self-test, and practise as cards', async ({ page }) => {
  await page.goto('/numbers/');
  await expect(page.getByText('1.28 gpf')).toBeVisible();
  await page.getByRole('button', { name: 'Hide numbers' }).click();
  await expect(page.getByText('1.28 gpf')).toHaveCount(0);
  await page.getByRole('button', { name: /Show the number for: WEp2 maximum for a toilet/ }).click();
  await expect(page.getByText('1.28 gpf')).toBeVisible();
  await page.getByRole('link', { name: 'Practise as cards' }).click();
  await expect(page.getByText(/What’s the number\?/)).toBeVisible();
});

test('with an exam date, Today and Progress show the countdown plan', async ({ page }) => {
  const d = new Date(Date.now() + 40 * 86_400_000);
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  await page.goto('/settings/');
  await page.getByLabel('Exam date (optional)').fill(iso);
  // navigate inside the app so the saved setting is already in memory
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Today' }).click();
  await expect(page.getByTestId('countdown-days')).toHaveText('40 days to your exam');
  await expect(page.getByText(/lessons? a week/)).toBeVisible();
  await page.goto('/progress/');
  await expect(page.getByText('Full mock exam 2')).toBeVisible();
});

test('exam day mode: checklist ticks stick, and the warm-up runs', async ({ page }) => {
  await page.goto('/exam-day/');
  const first = page.getByRole('checkbox').first();
  await first.click();
  await expect(first).toHaveAttribute('aria-checked', 'true');
  await page.reload();
  await expect(page.getByRole('checkbox').first()).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('link', { name: '10-question warm-up' }).click();
  await expect(page).toHaveURL(/mode=warmup/);
  await expect(page.getByText('Warm-up', { exact: true })).toBeVisible();
  await expect(page.getByText('1/10')).toBeVisible();
});
