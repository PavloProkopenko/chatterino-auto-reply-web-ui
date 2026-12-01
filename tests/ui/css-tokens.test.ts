import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from 'vitest';

// docs/design.md: every color lives in a token in :root; components and rules below it only use var(--…).
const css = readFileSync(resolve(import.meta.dirname, '../../src/ui/app.css'), 'utf8');
const rootEnd = css.indexOf('}', css.indexOf(':root'));
const rest = css.slice(rootEnd + 1).replace(/\/\*[\s\S]*?\*\//g, '');

test('no raw color outside :root', () => {
  expect(rest.match(/#[0-9a-f]{3,8}\b/gi) ?? []).toEqual([]);
  expect(rest.match(/\b(rgba?|hsla?|oklch)\(/gi) ?? []).toEqual([]);
});

test('no font size below 12px anywhere', () => {
  const sizes = [...css.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g)].map((m) => Number(m[1]));
  expect(sizes.filter((s) => s < 12)).toEqual([]);
});

test('font sizes outside :root come from the type scale', () => {
  expect(rest.match(/font-size:\s*\d+(\.\d+)?px/g) ?? []).toEqual([]);
});
