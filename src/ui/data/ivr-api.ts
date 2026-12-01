import { IVR_API_ORIGIN } from '../../shared/twitch.ts';

/**
 * Moderators and VIPs of any public channel from the IVR API (CSP: https://api.ivr.fi). No login and no token:
 * the same public data the plugin loads for its own mute protection. Pure over an injected `fetch`.
 */

export type IvrErrorKind = 'network' | 'other';

export class IvrApiError extends Error {
  kind: IvrErrorKind;
  constructor(kind: IvrErrorKind, message: string) {
    super(message);
    this.name = 'IvrApiError';
    this.kind = kind;
  }
}

export interface IvrDeps {
  fetch: typeof fetch;
}

const CHANNEL = /^[a-z0-9_]{1,25}$/;

function logins(rows: unknown): string[] {
  const out: string[] = [];
  if (!Array.isArray(rows)) return out;
  for (const row of rows) {
    const v = row && typeof row === 'object' ? (row as Record<string, unknown>).login : undefined;
    if (typeof v === 'string' && v !== '' && !out.includes(v.toLowerCase())) out.push(v.toLowerCase());
  }
  return out;
}

/** `{mods, vips}` of a channel (lower-case logins). */
export async function listModVip(deps: IvrDeps, channel: string): Promise<{ mods: string[]; vips: string[] }> {
  const login = channel.trim().replace(/^#/, '').toLowerCase();
  if (!CHANNEL.test(login)) throw new IvrApiError('other', 'invalid channel name');
  let res: Response;
  try {
    res = await deps.fetch(`${IVR_API_ORIGIN}/v2/twitch/modvip/${login}`, { headers: { Accept: 'application/json' } });
  } catch {
    throw new IvrApiError('network', 'network error');
  }
  if (res.status !== 200) throw new IvrApiError('other', `HTTP ${res.status}`);
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new IvrApiError('other', 'unexpected answer');
  }
  const b = body && typeof body === 'object' ? (body as Record<string, unknown>) : null;
  if (!b || !Array.isArray(b.mods) || !Array.isArray(b.vips)) throw new IvrApiError('other', 'unexpected answer');
  return { mods: logins(b.mods), vips: logins(b.vips) };
}
