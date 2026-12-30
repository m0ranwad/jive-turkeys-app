// A game whose time isn't set yet: captains pick Time TBD on Add game or Edit game, and the site says
// "Time TBD" until they set one. docs/games.md, section 2.
//
// Sample data: the next game is vs Goal Diggers; the last one coming up, vs Grass Kickers, has no time yet.
import { expect, signIn, test } from './helpers';

const nextGame = (page) => page.getByRole('region', { name: 'Next game' });
const form = (page) => page.getByRole('dialog', { name: /^(Add|Edit) game$/ });
const tbd = (page) => form(page).getByRole('button', { name: 'Time TBD' });
const time = (page) => form(page).getByLabel('Time', { exact: true });

async function openEditGame(page) {
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await page.getByRole('button', { name: 'Edit game' }).click();
}

test('a captain sets a game to Time TBD, then sets its time once it is known', async ({ page }) => {
  await signIn(page);
  await nextGame(page).getByRole('link', { name: /Details/ }).click();
  await openEditGame(page);
  await expect(tbd(page)).toHaveAttribute('aria-pressed', 'false');
  const before = await time(page).inputValue();
  expect(before).not.toBe('');

  // A mistaken tap is undone by another one.
  await tbd(page).click();
  await expect(tbd(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(time(page)).toHaveValue('');
  await tbd(page).click();
  await expect(time(page)).toHaveValue(before);
  await tbd(page).click();
  await form(page).getByRole('button', { name: 'Save game' }).click();
  await expect(form(page)).toHaveCount(0);

  // The game's page, its calendar event and Schedule all say so.
  await expect(page.getByText(/^\w+, October \d+ · Time TBD$/)).toBeVisible();
  await page.getByRole('button', { name: 'Add to calendar' }).click();
  await expect(page.getByRole('dialog', { name: 'Add to calendar' })).toContainText('All day · time TBD');
  await page.keyboard.press('Escape');
  await page.goto('/');
  await expect(nextGame(page)).toContainText('vs Goal Diggers');
  await expect(nextGame(page)).toContainText(/Oct \d+ · Time TBD · Field \d/);
  // Players can still answer.
  await nextGame(page).getByRole('button', { name: 'IN', exact: true }).click();
  await expect(nextGame(page).getByRole('button', { name: 'IN', exact: true })).toHaveAttribute('aria-pressed', 'true');

  // The time is known: picking it turns TBD off.
  await nextGame(page).getByRole('link', { name: /Details/ }).click();
  await openEditGame(page);
  await expect(tbd(page)).toHaveAttribute('aria-pressed', 'true');
  await time(page).fill('20:10');
  await expect(tbd(page)).toHaveAttribute('aria-pressed', 'false');
  await form(page).getByRole('button', { name: 'Save game' }).click();
  await expect(page.getByText(/^\w+, October \d+ · 8:10 PM$/)).toBeVisible();
  await page.goto('/');
  await expect(nextGame(page)).toContainText('8:10 PM');
  await expect(nextGame(page)).not.toContainText('TBD');
});

test('a captain adds a game with no time yet', async ({ page }) => {
  await signIn(page);
  await page.getByRole('button', { name: 'Add game' }).click();
  await form(page).getByLabel('Date').fill('2026-12-03');
  await form(page).getByLabel('Opponent').fill('Mystery FC');
  await tbd(page).click();
  await form(page).getByRole('button', { name: 'Add game' }).click();
  await expect(form(page)).toHaveCount(0);
  await expect(page.getByRole('link', { name: /vs Mystery FC/ })).toContainText('Thu, Dec 3 · Time TBD');
  await page.reload();
  await expect(page.getByRole('link', { name: /vs Mystery FC/ })).toContainText('Thu, Dec 3 · Time TBD');
  // The next game added starts with a time again.
  await page.getByRole('button', { name: 'Add game' }).click();
  await expect(time(page)).toHaveValue('19:00');
});

test('on a day with two games, the one with a time comes first', async ({ page }) => {
  await signIn(page);
  await page.evaluate(() => {
    const key = Object.keys(localStorage).find((k) => k.startsWith('jt_demo_db_'));
    const db = JSON.parse(localStorage.getItem(key));
    const next = db.games.find((g) => g.opponent === 'Goal Diggers' && !g.has_result);
    Object.assign(db.games.find((g) => g.opponent === 'FC Lightning'), { date: next.date, time: '21:20' });
    next.time = '';
    localStorage.setItem(key, JSON.stringify(db));
  });
  await page.reload();
  await expect(nextGame(page)).toContainText('vs FC Lightning');
  await expect(page.getByRole('link', { name: /vs Goal Diggers/ })).toContainText('Time TBD');
});

test('a played game whose time was never set just shows its date', async ({ page }) => {
  await signIn(page);
  await page.evaluate(() => {
    const key = Object.keys(localStorage).find((k) => k.startsWith('jt_demo_db_'));
    const db = JSON.parse(localStorage.getItem(key));
    db.games.find((g) => g.opponent === 'The Hat Tricks').time = '';
    localStorage.setItem(key, JSON.stringify(db));
  });
  await page.reload();
  await page.getByRole('link', { name: /vs The Hat Tricks/ }).filter({ hasNotText: 'Vote for Player of the Match' }).first().click();
  await expect(page.getByRole('heading', { name: 'vs The Hat Tricks' })).toBeVisible();
  await expect(page.getByText('Thursday, October 1', { exact: true })).toBeVisible();
  await expect(page.getByText(/TBD/)).toHaveCount(0);
});
