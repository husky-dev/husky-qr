import { addLogo, getLogoSrc, isLogoList, removeLogo, resolveSelectedLogoId } from './logos';

const a = { id: 'a', name: 'A', src: 'data:image/png;base64,AAA' };
const b = { id: 'b', name: 'B', src: 'data:image/png;base64,BBB' };

describe('isLogoList', () => {
  it('should accept a valid list', () => {
    expect(isLogoList([a, b])).toBe(true);
  });

  it('should reject invalid items', () => {
    expect(isLogoList([{ id: 'x', name: 'X', src: 'https://example.com/x.png' }])).toBe(false);
    expect(isLogoList([{ id: '', name: 'X', src: a.src }])).toBe(false);
    expect(isLogoList('nope')).toBe(false);
  });
});

describe('addLogo / removeLogo', () => {
  it('should append a logo', () => {
    expect(addLogo([a], b)).toEqual([a, b]);
  });

  it('should replace a logo with the same id', () => {
    const a2 = { ...a, name: 'A2' };
    expect(addLogo([a, b], a2)).toEqual([b, a2]);
  });

  it('should remove a logo by id', () => {
    expect(removeLogo([a, b], 'a')).toEqual([b]);
  });
});

describe('resolveSelectedLogoId', () => {
  it('should keep an existing id', () => {
    expect(resolveSelectedLogoId([a, b], 'b')).toBe('b');
  });

  it('should fall back to the first logo', () => {
    expect(resolveSelectedLogoId([a, b], 'missing')).toBe('a');
    expect(resolveSelectedLogoId([a])).toBe('a');
  });

  it('should return undefined when there are no logos', () => {
    expect(resolveSelectedLogoId([], 'a')).toBeUndefined();
    expect(resolveSelectedLogoId([])).toBeUndefined();
  });
});

describe('getLogoSrc', () => {
  it('should return the selected logo src', () => {
    expect(getLogoSrc([a, b], 'b')).toBe(b.src);
  });

  it('should return undefined when nothing is selected', () => {
    expect(getLogoSrc([a], 'missing')).toBeUndefined();
    expect(getLogoSrc([a])).toBeUndefined();
  });
});
