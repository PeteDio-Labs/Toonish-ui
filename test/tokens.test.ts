import { expect, test } from 'bun:test';
import { group } from '../src/tokens.ts';

test('group() fails loudly on a path that does not exist', () => {
  expect(() => group('colour')).toThrow('does not exist');
});

// WCAG relative luminance and contrast ratio.
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

test('ink on every fill meets the 5.1:1 the README promises', () => {
  const c = group('color');
  const checked: string[] = [];
  for (const fill of ['blue', 'red', 'yellow', 'violet', 'green', 'paper']) {
    expect(contrast(c.ink!, c[fill]!)).toBeGreaterThanOrEqual(5.1);
    checked.push(fill);
  }
  expect(checked).toHaveLength(6);
});

test('paper on the ground meets 15.4:1', () => {
  const c = group('color');
  expect(contrast(c.paper!, c.ground!)).toBeGreaterThanOrEqual(15.4);
});

test('the secondary-text colours meet 4.5:1 on their surfaces', () => {
  const c = group('color');
  expect(contrast(c.muted!, c.paper!)).toBeGreaterThanOrEqual(4.5);
  expect(contrast(c.mist!, c.ground!)).toBeGreaterThanOrEqual(4.5);
  expect(contrast(c.ink!, c.mist!)).toBeGreaterThanOrEqual(5.1);
});

test('the -text accents meet 4.5:1 on paper, where the fills do not', () => {
  const c = group('color');
  for (const a of ['blue', 'red', 'yellow', 'violet', 'green']) {
    expect(contrast(c[`${a}-text`]!, c.paper!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c[a]!, c.paper!)).toBeLessThan(3); // the reason the -text tokens exist
  }
});

test('text on the ground meets 7:1, so running text there is comfortable and not only legal', () => {
  const c = group('color');
  const checked: string[] = [];
  for (const text of ['paper', 'mist', 'yellow', 'green']) {
    expect(contrast(c[text]!, c.ground!)).toBeGreaterThanOrEqual(7);
    checked.push(text);
  }
  expect(checked).toHaveLength(4);
});

// The palettes dress one strip of the page. Values are aliases such as {color.ink}, so resolve them first.
test('every palette has six roles, and its text and edge pairs pass WCAG AA', () => {
  const c = group('color');
  const pal = group('palette');
  const resolve = (v: string) => {
    const m = v.match(/^\{color\.([a-z-]+)\}$/);
    if (!m || !c[m[1]!]) throw new Error(`palette value ${v} is not a colour token`);
    return c[m[1]!]!;
  };
  const roles = ['fill', 'text', 'state', 'edge', 'shadow', 'accent'];
  let pairs = 0;
  for (const name of ['ink', 'paper', 'violet', 'blue']) {
    for (const r of roles) expect(pal[`${name}-${r}`]).toBeDefined();
    const [fill, text, state, edge] = ['fill', 'text', 'state', 'edge'].map((r) => resolve(pal[`${name}-${r}`]!));
    expect(contrast(text!, fill!)).toBeGreaterThanOrEqual(4.5); // the sentence on the strip
    expect(contrast(state!, fill!)).toBeGreaterThanOrEqual(4.5); // the state word on the strip
    expect(Math.max(contrast(edge!, c.ground!), contrast(fill!, c.ground!))).toBeGreaterThanOrEqual(3); // the strip is visible on the ground
    pairs += 3;
  }
  expect(Object.keys(pal)).toHaveLength(24);
  expect(pairs).toBe(12);
  console.log(`palette check: 4 palettes, ${Object.keys(pal).length} roles, ${pairs} contrast pairs read`);
});
