import { describe, expect, test } from 'vitest';
import { IvrApiError, listModVip } from '../../src/ui/data/ivr-api.ts';

const reply = (status: number, body: unknown) => (async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })) as unknown as typeof fetch;

describe('listModVip', () => {
  test('asks only api.ivr.fi for the lower-cased channel and returns lower-cased, de-duplicated logins', async () => {
    const urls: string[] = [];
    const f = (async (input: RequestInfo | URL) => {
      urls.push(String(input));
      return new Response(JSON.stringify({ mods: [{ login: 'A', id: '1' }, { login: 'a' }, { id: '2' }, { login: 'b' }], vips: [{ login: 'V' }] }), { status: 200 });
    }) as typeof fetch;
    expect(await listModVip({ fetch: f }, '#SomeChannel')).toEqual({ mods: ['a', 'b'], vips: ['v'] });
    expect(urls).toEqual(['https://api.ivr.fi/v2/twitch/modvip/somechannel']);
  });

  test('an empty channel has two empty lists', async () => {
    expect(await listModVip({ fetch: reply(200, { mods: [], vips: [] }) }, 'x')).toEqual({ mods: [], vips: [] });
  });

  test('errors: network, bad status, not JSON, wrong shape, invalid channel name', async () => {
    const down = (async () => {
      throw new TypeError('Failed to fetch');
    }) as unknown as typeof fetch;
    await expect(listModVip({ fetch: down }, 'x')).rejects.toMatchObject({ kind: 'network' });
    await expect(listModVip({ fetch: reply(404, {}) }, 'x')).rejects.toMatchObject({ kind: 'other', message: 'HTTP 404' });
    await expect(listModVip({ fetch: reply(200, '<html>') }, 'x')).rejects.toMatchObject({ kind: 'other' });
    await expect(listModVip({ fetch: reply(200, { mods: [] }) }, 'x')).rejects.toBeInstanceOf(IvrApiError);
    await expect(listModVip({ fetch: reply(200, { mods: [], vips: [] }) }, '../etc')).rejects.toMatchObject({ kind: 'other' });
  });
});
