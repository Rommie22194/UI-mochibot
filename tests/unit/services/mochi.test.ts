import { describe, expect, it } from 'vitest';
import { mochiSvg } from '../../../src/character/mochiSvg';
import { MOODS } from '../../../src/services/contracts';

describe('mochiSvg', () => {
  it.each(MOODS)('draws a parseable svg for %s', (mood) => {
    const doc = new DOMParser().parseFromString(mochiSvg(mood, 160), 'image/svg+xml');
    expect(doc.querySelector('parsererror')).toBeNull();
    expect(doc.documentElement.getAttribute('aria-label')).toBe(`Mochi ${mood}`);
  });
});
