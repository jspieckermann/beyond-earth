import { TestBed } from '@angular/core/testing';
import { Language } from '../../core/language';
import { LIGHT, MIRROR, SPECTRUM, EyesVersus, spectrumAt, webbSegments } from './versus';

describe('EyesVersus', () => {
  describe('drawings to scale', () => {
    it('lays Webb out as 18 hexagons in two rings around a gap, about 6.6 m across', () => {
      const cells = webbSegments();
      expect(cells).toHaveLength(18);
      expect(cells.some((c) => Math.hypot(c.x, c.y) < 0.01)).toBe(false);
      const r = MIRROR.webb.segmentFlat / Math.sqrt(3);
      const width = Math.max(...cells.map((c) => c.x)) - Math.min(...cells.map((c) => c.x)) + MIRROR.webb.segmentFlat;
      const height = Math.max(...cells.map((c) => c.y)) - Math.min(...cells.map((c) => c.y)) + 2 * r;
      expect(width).toBeCloseTo(6.6, 1);
      expect(height).toBeLessThan(width);
    });

    it('puts the wavelengths on one logarithmic axis, with the visible band inside both ranges’ neighbourhood', () => {
      expect(spectrumAt(SPECTRUM.from)).toBeCloseTo(0);
      expect(spectrumAt(SPECTRUM.to)).toBeCloseTo(1);
      expect(spectrumAt(1)).toBeCloseTo(1 / Math.log10(300));
      const [hFrom, hTo] = LIGHT.hubble;
      expect(hFrom).toBeLessThan(SPECTRUM.visible[0]);
      expect(hTo).toBeGreaterThan(SPECTRUM.visible[1]);
      expect(LIGHT.webb[0]).toBeGreaterThan(SPECTRUM.visible[0]);
    });
  });

  describe('the table', () => {
    let el: HTMLElement;

    async function render(lang: 'de' | 'en' = 'de') {
      TestBed.inject(Language).set(lang);
      const fixture = TestBed.createComponent(EyesVersus);
      await fixture.whenStable();
      el = fixture.nativeElement as HTMLElement;
    }

    afterEach(() => localStorage.clear());

    it('keeps every value as text, the drawings hidden from screen readers', async () => {
      await render();
      const cells = [...el.querySelectorAll('tbody td')].map((td) => td.textContent?.replace(/\s+/g, ' ').trim());
      expect(cells).toEqual([
        '24. April 1990',
        '25. Dezember 2021',
        '2,4 Meter',
        '6,5 Meter, 18 goldene Waben',
        'Ultraviolett, sichtbares Licht, nahes Infrarot',
        'nahes und mittleres Infrarot',
        'ca. 540 km über der Erde',
        'ca. 1,5 Millionen km von der Erde',
        'NASA und ESA',
        'NASA, ESA und CSA',
      ]);
      for (const drawing of el.querySelectorAll('svg.draw, .spectrum, .track')) {
        expect(drawing.getAttribute('aria-hidden')).toBe('true');
      }
    });

    it('shows the year large, both mirrors in one box, and the agencies as badges', async () => {
      await render('en');
      expect([...el.querySelectorAll('.year')].map((y) => y.textContent)).toEqual(['1990', '2021']);
      const boxes = [...el.querySelectorAll('svg.draw')].map((s) => s.getAttribute('viewBox'));
      expect(boxes).toHaveLength(2);
      expect(boxes[0]).toBe(boxes[1]);
      expect(el.querySelectorAll('td.webb polygon.glass')).toHaveLength(18);
      expect([...el.querySelectorAll('td.webb .chip')].map((c) => c.textContent)).toEqual(['NASA', 'ESA', 'CSA']);
      expect(el.querySelector('.note')?.textContent).toContain('1.8 m');
    });
  });
});
