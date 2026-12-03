// The reported sheet bugs (S-016–S-019): the sheet must sit inside the screen, keep its header,
// scroll its content, put the cursor only where typing is expected, and leave the page scrollable
// once it is closed.

import { expect, test } from '@playwright/test';
import { manyItems, openAdd, openApp, pickMonth, seed, topSheet } from './fixtures.ts';
import { expectEqualFields, expectHeaderStays, expectPageScrolls, expectSheetFits, expectTapTargets, settled } from './layout.ts';

async function openAddSheet(page: import('@playwright/test').Page, place = 'Skabe') {
  await openAdd(page, place);
  await expect(topSheet(page).getByRole('radio', { name: place })).toBeChecked();
}

test('the add sheet fits the screen, keeps its header, and puts the cursor in the name', async ({ page }, testInfo) => {
  await openApp(page);
  await openAddSheet(page);
  await expectSheetFits(page);
  await testInfo.attach('add sheet, full height', { body: await page.screenshot(), contentType: 'image/png' });
  await expect(page.locator('#add-name')).toBeFocused();
  await expectHeaderStays(page);
});

test('the add sheet fits a short screen too, its button in view while it scrolls', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 480 });
  await openApp(page);
  await openAddSheet(page);
  await expectSheetFits(page);
  await expectAddButtonInView(page);
  await testInfo.attach('add sheet, 480 px high', { body: await page.screenshot(), contentType: 'image/png' });
  await expectHeaderStays(page);
  await expectAddButtonInView(page);
});

// The form's button is wholly on the screen, not under anything else in the sheet (S-025).
async function expectAddButtonInView(page: import('@playwright/test').Page) {
  const button = topSheet(page).getByRole('button', { name: 'Tilføj', exact: true });
  const box = await button.boundingBox();
  const viewport = page.viewportSize()!;
  expect(box, 'the Tilføj button').not.toBeNull();
  expect(box!.y, 'Tilføj button top').toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height, 'Tilføj button bottom inside the screen').toBeLessThanOrEqual(viewport.height + 1);
  const onTop = await button.evaluate((b) => {
    const r = b.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return hit !== null && b.contains(hit);
  });
  expect(onTop, 'nothing covers the Tilføj button').toBe(true);
}

// The add form on one screen (S-025): everything, the date too, without scrolling, at the phone's
// own size; with large text it scrolls, but the button stays in view.
test('the add form fits one screen, with or without a date; with large text the button stays', async ({ page }, testInfo) => {
  await openApp(page);
  await openAddSheet(page);
  const sheet = topSheet(page);
  await expect(sheet).not.toContainText('Slags');
  await pickMonth(page, 'add', String(new Date().getFullYear() + 1), '03');
  await expect(sheet.getByRole('button', { name: 'Fjern dato' })).toBeVisible();
  await settled(page);
  const scrolls = await sheet.locator('.sheet-body').evaluate((b) => b.scrollHeight > b.clientHeight + 1);
  expect(scrolls, 'the add sheet does not scroll').toBe(false);
  await expectSheetFits(page);
  await expectAddButtonInView(page);
  await expectTapTargets(sheet);
  await expectEqualFields(sheet);
  await testInfo.attach('add sheet with a date', { body: await page.screenshot(), contentType: 'image/png' });

  await page.evaluate(() => (document.documentElement.style.fontSize = '150%'));
  await settled(page);
  await expectSheetFits(page);
  await expectAddButtonInView(page);
  await sheet.locator('.sheet-body').evaluate((b) => b.scrollTo(0, 0));
  await expectAddButtonInView(page);
  await testInfo.attach('add sheet, large text', { body: await page.screenshot(), contentType: 'image/png' });
});

test('the scanner\'s form without a barcode fits one screen too', async ({ page }) => {
  await openApp(page, { hash: '#/scan/pantry' });
  await page.getByRole('button', { name: /Uden stregkode|Skriv i stedet/ }).click();
  const sheet = topSheet(page);
  await expect(sheet.getByRole('radio', { name: 'Skabe' })).toBeChecked();
  await settled(page);
  const scrolls = await sheet.locator('.sheet-body').evaluate((b) => b.scrollHeight > b.clientHeight + 1);
  expect(scrolls, 'the scan sheet does not scroll').toBe(false);
  await expectSheetFits(page);
  await expectAddButtonInView(page);
});

test('the page scrolls again after a sheet is closed (X, Escape, and after adding)', async ({ page }) => {
  await openApp(page);
  await seed(page, { items: manyItems(30, 'pantry') });

  await openAddSheet(page);
  await topSheet(page).getByRole('button', { name: 'Luk' }).click();
  await expectPageScrolls(page);

  await openAddSheet(page);
  await page.locator('#add-name').fill('Pasta');
  await page.locator('#add-name').press('Enter');
  await expect(topSheet(page).getByText('Pasta er tilføjet i skabe')).toBeVisible();
  await page.keyboard.press('Escape');
  await expectPageScrolls(page);

  await page.getByRole('link', { name: /^Skabe/ }).click();
  await page.getByRole('button', { name: /^Ting 01/ }).click();
  await expect(topSheet(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expectPageScrolls(page);
});

test('opening a thing starts on its title, with no field focused', async ({ page }) => {
  await openApp(page);
  await seed(page, { items: [{ name: 'Mælk', placeId: 'pantry', category: 'dairy' }] });
  await page.getByRole('link', { name: /^Skabe/ }).click();
  await page.getByRole('button', { name: /^Mælk/ }).click();
  await expectSheetFits(page);
  await expect(topSheet(page).getByRole('heading', { name: 'Mælk' })).toBeFocused();
});
