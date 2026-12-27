import { describe, expect, it } from 'vitest';
import { Mochi } from '../../../src/character';
import { MOODS } from '../../../src/services/contracts';

describe('Mochi', () => {
  it.each(MOODS)('shows an emote image for %s', (mood) => {
    const img = Mochi(mood, 96);
    expect(img.getAttribute('src')).toMatch(new RegExp(`${mood}\\.gif`));
    expect(img.alt).toBe(`Mochi ${mood}`);
    expect(img.width).toBe(96);
  });
});
