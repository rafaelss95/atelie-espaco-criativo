import { expect, test } from 'vitest';
import { migratedDatabase } from '#source/local-api.ts';

test('the local database holds what the migrations store', async () => {
  const database = migratedDatabase();
  const { results } = await database.prepare('SELECT id FROM products').all();
  expect(results.length).toBeGreaterThan(0);
  const product = await database
    .prepare('SELECT title FROM products WHERE route_slug = ?')
    .bind('tubete')
    .first();
  expect(product).toEqual({ title: 'Tubete' });
  await expect(
    database.prepare('SELECT title FROM products WHERE route_slug = ?').bind('missing').first(),
  ).resolves.toBeNull();
});

test('no product text shows an escaped character', async () => {
  const { results } = await migratedDatabase()
    .prepare("SELECT id FROM products WHERE description LIKE '%&%;%'")
    .all();
  expect(results).toEqual([]);
});
