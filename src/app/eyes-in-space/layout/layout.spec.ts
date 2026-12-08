import { MIN_AREA_SHARE, SIDE_MAX, SIDE_MIN, SIDE_SHARE, fitInto, fitPicture, galleryLayout } from './fit';
import { MAX_SCALE, WHOLE, clampPan, isZoomed, panBy, zoomAt } from './zoom';

describe('fitPicture', () => {
  it('fits a landscape picture to the width of an upright phone, with black margins above and below', () => {
    const { box, margins } = fitPicture({ width: 390, height: 844 }, { width: 2560, height: 1440 });
    expect(box.width).toBeCloseTo(390);
    expect(box.height).toBeCloseTo(219.375);
    expect(margins.top).toBeCloseTo(margins.bottom);
    expect(margins.left).toBe(0);
  });

  it('fits a tall picture to the height of a desktop, with margins left and right', () => {
    const { box, margins } = fitPicture({ width: 1440, height: 900 }, { width: 1500, height: 2560 });
    expect(box.height).toBeCloseTo(900);
    expect(margins.left).toBeCloseTo((1440 - box.width) / 2);
    expect(margins.bottom).toBeCloseTo(0);
  });

  it('never makes a picture larger than the viewport', () => {
    for (const viewport of [
      { width: 320, height: 640 },
      { width: 1440, height: 900 },
    ]) {
      for (const picture of [
        { width: 5120, height: 1197 },
        { width: 1417, height: 1417 },
        { width: 1468, height: 2560 },
      ]) {
        const { box } = fitPicture(viewport, picture);
        expect(box.width).toBeLessThanOrEqual(viewport.width + 1e-9);
        expect(box.height).toBeLessThanOrEqual(viewport.height + 1e-9);
        expect(box.width / box.height).toBeCloseTo(picture.width / picture.height);
      }
    }
  });
});

describe('fitInto', () => {
  it('fits a picture into an area and keeps it there', () => {
    const { box } = fitInto({ x: 400, y: 0, width: 1040, height: 848 }, { width: 1000, height: 1000 });
    expect(box).toEqual({ x: 496, y: 0, width: 848, height: 848 });
  });
});

describe('galleryLayout', () => {
  const room = { top: 86, bottom: 52, band: 300 };

  it('puts the text in a band below the picture area on an upright screen', () => {
    const { place, area, text } = galleryLayout({ width: 390, height: 844 }, room);
    expect(place).toBe('below');
    expect(area).toEqual({ x: 0, y: 86, width: 390, height: 844 - 52 - 86 - 300 });
    expect(text.y).toBe(area.y + area.height);
    expect(text.height).toBe(300);
  });

  it('puts the text in a column left of the picture area on a wide screen, starting where the tallest text needs', () => {
    const { place, area, text } = galleryLayout({ width: 1440, height: 900 }, room);
    expect(place).toBe('side');
    expect(text).toEqual({ x: 0, y: 900 - 52 - 300, width: SIDE_MAX, height: 300 });
    expect(area).toEqual({ x: SIDE_MAX, y: 0, width: 1440 - SIDE_MAX, height: 900 - 52 });
  });

  it('keeps the column between its limits', () => {
    expect(galleryLayout({ width: 844, height: 390 }, room).text.width).toBe(SIDE_MIN);
    expect(galleryLayout({ width: 1280, height: 800 }, room).text.width).toBe(Math.round(1280 * SIDE_SHARE));
  });

  it('does not depend on the picture: one layout per screen', () => {
    // The layout takes no picture at all; only the screen and the room of the tallest text.
    expect(galleryLayout({ width: 834, height: 1194 }, room)).toEqual(galleryLayout({ width: 834, height: 1194 }, room));
  });

  it('leaves the picture area a share of the height when the texts are very long', () => {
    const { area, text } = galleryLayout({ width: 320, height: 640 }, { ...room, band: 600 });
    expect(area.height).toBeCloseTo(640 * MIN_AREA_SHARE);
    expect(text.height).toBeLessThan(600);
  });
});

describe('zoom', () => {
  const box = { width: 400, height: 300 };

  it('keeps the point it zooms about in place', () => {
    const point = { x: 100, y: -50 };
    const state = zoomAt(WHOLE, 2, point, box);
    // The picture point under (100, -50) was (100, -50) at scale 1; after zooming it maps to state.x + 100 * 2.
    expect(state.scale).toBe(2);
    expect(state.x + 100 * 2).toBeCloseTo(point.x);
    expect(state.y - 50 * 2).toBeCloseTo(point.y);
  });

  it('never zooms beyond four times or below the whole picture', () => {
    let state = WHOLE;
    for (let i = 0; i < 10; i++) {
      state = zoomAt(state, 1.5, { x: 0, y: 0 }, box);
    }
    expect(state.scale).toBe(MAX_SCALE);
    for (let i = 0; i < 10; i++) {
      state = zoomAt(state, 1 / 1.5, { x: 0, y: 0 }, box);
    }
    expect(state).toEqual(WHOLE);
    expect(isZoomed(state)).toBe(false);
  });

  it('never moves the edges inside the fitted box', () => {
    const zoomed = zoomAt(WHOLE, 2, { x: 0, y: 0 }, box);
    const moved = panBy(zoomed, 10_000, -10_000, box);
    expect(moved.x).toBe(200);
    expect(moved.y).toBe(-150);
    expect(panBy(WHOLE, 50, 50, box)).toEqual(WHOLE);
    expect(clampPan({ scale: 1, x: 30, y: 30 }, box)).toEqual(WHOLE);
  });

  it('pulls the picture back in when zooming out near an edge', () => {
    const zoomed = panBy(zoomAt(WHOLE, 4, { x: 0, y: 0 }, box), 600, 0, box);
    const out = zoomAt(zoomed, 0.5, { x: 0, y: 0 }, box);
    expect(out.scale).toBe(2);
    expect(Math.abs(out.x)).toBeLessThanOrEqual(200);
  });
});
