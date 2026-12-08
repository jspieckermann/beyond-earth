import { START, parseView, picturePath, viewPath } from './view';

describe('parseView', () => {
  it('reads the start, the gallery pictures and the comparisons', () => {
    expect(parseView()).toEqual(START);
    expect(parseView('1')).toEqual({ kind: 'picture', n: 1 });
    expect(parseView('20')).toEqual({ kind: 'picture', n: 20 });
    expect(parseView('6', 'vergleich')).toEqual({ kind: 'compare', n: 6 });
    expect(parseView('9', 'vergleich')).toEqual({ kind: 'compare', n: 9 });
  });

  it('knows no other address', () => {
    for (const parts of [['mars'], ['hubble'], ['21'], ['0'], ['05'], ['3.5'], ['3', 'vergleich'], ['7', 'compare'], [undefined, 'vergleich']]) {
      expect(parseView(...parts)).toBeNull();
    }
  });

  it('writes the address of each view back', () => {
    for (const path of ['/module/augen-im-all', '/module/augen-im-all/7', '/module/augen-im-all/20', '/module/augen-im-all/8/vergleich']) {
      const parts = path.split('/').slice(3);
      const view = parseView(...parts);
      expect(view && viewPath(view)).toBe(path);
    }
    expect(picturePath(0)).toBe('/module/augen-im-all');
  });
});
