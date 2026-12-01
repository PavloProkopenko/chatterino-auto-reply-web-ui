import { afterEach, expect, test, vi } from 'vitest';
import { openPersistence } from '../../src/ui/data/persistence.ts';

afterEach(() => vi.unstubAllGlobals());

test('IndexedDB that never answers falls back to in-memory storage instead of hanging the page', async () => {
  vi.stubGlobal('indexedDB', { open: () => ({}) }); // a request whose events never fire
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const p = await openPersistence(20);
  expect(p.persistent).toBe(false);
  expect(await p.loadSource()).toBeNull();
  expect(warn).toHaveBeenCalled();
  warn.mockRestore();
});
