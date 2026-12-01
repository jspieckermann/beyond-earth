import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlaceholderPage } from './placeholder-page';
import { Lang, Language } from '../core/language';

describe('PlaceholderPage', () => {
  async function render(heading: string) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PlaceholderPage);
    fixture.componentRef.setInput('pageName', () => heading);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('names the destination and says it is coming soon', async () => {
    const el = await render('Das Unsichtbare');
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Das Unsichtbare');
    expect(el.textContent).toContain('Bald verfügbar');
  });

  it('links back to the home screen', async () => {
    const el = await render('Heute Nacht');
    const back = el.querySelector('a');
    expect(back?.getAttribute('href')).toBe('/');
    expect(back?.textContent).toContain('Zurück zum Himmel');
  });

  it('speaks English when the app does', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(Language).set('en');
    const fixture = TestBed.createComponent(PlaceholderPage);
    fixture.componentRef.setInput('pageName', (lang: Lang) => (lang === 'en' ? 'My stars' : 'Meine Sterne'));
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('My stars');
    expect(el.textContent).toContain('Coming soon');
    expect(el.querySelector('a')?.textContent).toContain('Back to the sky');
    localStorage.clear();
  });

  it('moves focus to the heading', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PlaceholderPage);
    document.body.appendChild(fixture.nativeElement);
    fixture.componentRef.setInput('pageName', () => 'Einstellungen');
    await fixture.whenStable();
    expect(document.activeElement?.textContent?.trim()).toBe('Einstellungen');
    fixture.nativeElement.remove();
  });
});
