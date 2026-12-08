import { NgOptimizedImage } from '@angular/common';
import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { CardKind, CardPicture } from '../../core/share-card';
import { FactSheet, FactSheetContent } from '../../core/fact-sheet';
import { localized } from '../../core/language';
import { HomeLayout, LayoutMode } from '../../core/layout-mode';
import { SettingsChrome } from '../../core/settings-chrome';
import { ShareCardDialog } from '../../core/share-card-dialog';
import { creditLine } from '../data/credits';
import { EyesPicture, GALLERY, GALLERY_SIZE, creditOf, filesOf, isFirstOf, partnerOf, pictureAt } from '../data/pictures';
import { COMPARE_SEGMENT, picturePath } from '../data/view';
import { EYES_TEXT } from '../i18n';
import { fitInto, galleryLayout } from '../layout/fit';
import { KEY_ZOOM_FACTOR, LARGE_FILE_SCALE, PAN_STEP, WHOLE, ZoomState, isZoomed, panBy, zoomAt } from '../layout/zoom';
import { EyesBackLink } from './back-link';
import { BASE_SRCSET, containedSizes, largestFile } from './picture-loader';
import { EyesPictureText } from './picture-text';
import { loadSharePicture } from './share-picture';
import { ZoomSurface } from './zoom-surface';

/** Room the bottom edge keeps for the progress bar, which the text sits above. */
export const BOTTOM_RESERVE = 52;

/**
 * Room above the picture area of an upright screen for „Zurück zum Himmel“ and the settings gear (see .top in gallery.css):
 * their top, their height of 48 px and a gap of 8 px.
 */
export function topRoom(layout: HomeLayout, width: number): number {
  const top = layout === 'phone' ? (width * 30) / 390 : layout === 'tablet' ? 28 : 34;
  return Math.ceil(top + 48 + 8);
}

/** How a picture was left: by a control (focus stays there), a key or a swipe. */
type Move = 'control' | 'key' | 'swipe';

/**
 * One gallery picture on black, as large as its area allows, with „Zurück zum Himmel“, the arrows, the text of the picture,
 * the credit and the progress bar. The text has one place per screen, the same for every picture.
 * The picture zooms and pages through `ZoomSurface` and the keys; each move leads to the picture's own address.
 */
@Component({
  selector: 'app-eyes-gallery',
  imports: [NgOptimizedImage, EyesBackLink, EyesPictureText, FactSheet, ShareCardDialog, ZoomSurface],
  host: {
    '(document:keydown)': 'key($event)',
    '(window:resize)': 'measureViewport()',
    '[style.--reserve.px]': 'reserve',
    '[attr.data-layout]': 'mode.layout()',
    '[attr.data-place]': 'layout().place',
    '[style.--area-x.px]': 'layout().area.x',
    '[style.--area-middle.px]': 'layout().area.y + layout().area.height / 2',
  },
  templateUrl: './gallery.html',
  styleUrl: './gallery.css',
})
export class EyesGallery {
  readonly n = input.required<number>();

  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  private readonly settingsChrome = inject(SettingsChrome);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly mode = inject(LayoutMode);
  protected readonly t = localized(EYES_TEXT);
  protected readonly srcset = BASE_SRCSET;
  protected readonly reserve = BOTTOM_RESERVE;
  protected readonly total = GALLERY_SIZE;
  protected readonly shareKinds: readonly CardKind[] = ['teleskopbild'];

  protected readonly picture = computed(() => pictureAt(this.n()) ?? pictureAt(1)!);
  protected readonly files = computed(() => filesOf(this.picture().stem));
  protected readonly sizes = computed(() => containedSizes(this.files()));
  protected readonly largest = computed(() => largestFile(this.files()));
  /** The next picture, loaded already so that paging shows it at once; none after the last. */
  protected readonly next = computed(() => pictureAt(this.picture().n + 1) ?? null);

  /** The texts of the shown picture; the line names its telescope, quietly, before distance and year. */
  protected readonly text = computed(() => this.textOf(this.picture()));
  protected readonly credit = computed(() => this.text().credit);
  protected readonly compare = computed(() => this.text().compare);
  /** The texts of every picture, measured unseen to find the tallest (see `band`). */
  protected readonly allTexts = computed(() => GALLERY.map((p) => this.textOf(p)));

  /** Picture 1 leads back to the start; every other picture to the one before. */
  protected readonly previousLabel = computed(() => (this.picture().n === 1 ? this.t().gallery.toStart : this.t().gallery.previous));

  /** Said once per change of picture: „Bild 6 von 20: Krebsnebel, Hubble. <Satz>“. */
  protected readonly announcement = computed(() => {
    const text = this.text();
    return this.t().gallery.announce(this.picture().n, text.name, text.telescope, text.sentence);
  });

  // --- Layout

  protected readonly viewport = signal({ width: 0, height: 0 });
  /** Height of the tallest text of all pictures at the width of the screen. */
  private readonly band = signal(0);
  /** Where the picture and its text go: the same for every picture on a screen. */
  protected readonly layout = computed(() => {
    const viewport = this.viewport();
    return galleryLayout(viewport, { top: topRoom(this.mode.layout(), viewport.width), bottom: BOTTOM_RESERVE, band: this.band() });
  });
  protected readonly fit = computed(() => fitInto(this.layout().area, this.files()));
  /** The longest text does not fit its place (very small screens, large fonts): it scrolls there. */
  protected readonly textScrolls = computed(() => this.band() > this.layout().text.height + 1);

  // --- Zoom, chrome and sheets

  /** Every picture starts whole. */
  protected readonly zoom = linkedSignal<string, ZoomState>({ source: () => this.picture().stem, computation: () => WHOLE });
  protected readonly transform = computed(() => {
    const z = this.zoom();
    return `translate(${z.x}px, ${z.y}px) scale(${z.scale})`;
  });
  /** The largest file is asked for once the picture is zoomed past 1.5×, and kept until the picture changes. */
  protected readonly largeWanted = linkedSignal<{ stem: string; large: boolean }, boolean>({
    source: () => ({ stem: this.picture().stem, large: this.zoom().scale > LARGE_FILE_SCALE }),
    computation: (source, previous) => source.large || (previous?.source.stem === source.stem && previous.value),
  });
  protected readonly largeLoaded = linkedSignal({ source: () => this.picture().stem, computation: () => false });
  protected readonly zoomed = computed(() => isZoomed(this.zoom()));
  /** The controls and the text step aside while the picture is zoomed; nothing else hides them. */
  protected readonly controlsHidden = this.zoomed;
  protected readonly factsOpen = linkedSignal({ source: () => this.picture().stem, computation: () => false });
  protected readonly shareOpen = signal(false);
  protected readonly sharePicture = signal<CardPicture | null>(null);
  protected readonly shareCard = computed(() => ({ name: this.text().name, sentence: this.text().sentence }));

  protected readonly factsContent = computed<FactSheetContent>(() => ({ kicker: this.text().name, facts: [], sources: [] }));
  /**
   * Instrument, colours and one more fact of a picture; on each telescope's first picture the colours are explained in
   * full, first.
   */
  protected readonly pictureFacts = computed(() => {
    const t = this.t();
    const p = this.picture();
    const pic = t.pictures[p.stem];
    const telescope = t.telescopes[p.telescope];
    const first = isFirstOf(p);
    return [
      ...(first ? [{ label: t.facts.colours, value: telescope.colours }] : []),
      { label: t.facts.instrument, value: pic.instrument },
      ...(first ? [] : [{ label: t.facts.colours, value: telescope.coloursShort }]),
      { label: t.facts.more, value: pic.fact },
    ];
  });

  private readonly pictureText = viewChild(EyesPictureText);
  private readonly measure = viewChild<ElementRef<HTMLElement>>('measure');
  private factsOpener: HTMLElement | null = null;
  private hiddenFocus: HTMLElement | null = null;
  private lastMove: Move | null = null;

  constructor() {
    this.measureViewport();
    // The settings gear hides with the other controls.
    effect((onCleanup) => {
      if (this.controlsHidden()) {
        onCleanup(this.settingsChrome.hide());
      }
    });
    // Focus goes back to the control that was used before the controls hid.
    effect(() => {
      const hidden = this.controlsHidden();
      untracked(() => this.keepFocus(hidden));
    });
    // A control that disappears with the picture (the next arrow on the last picture) hands focus to the name.
    effect(() => {
      this.picture();
      untracked(() => queueMicrotask(() => this.rescueFocus()));
    });
    this.observeTexts();
  }

  measureViewport(): void {
    const view = this.doc.defaultView;
    this.viewport.set({ width: view?.innerWidth ?? 0, height: view?.innerHeight ?? 0 });
  }

  /** Moves focus to the picture's name. */
  focusName(): void {
    this.pictureText()?.focusName();
  }

  /** Moves focus to the comparison link, when the comparison opened from it closes. */
  focusCompare(): void {
    this.pictureText()?.focusCompare();
  }

  private textOf(p: EyesPicture) {
    const t = this.t();
    const pic = t.pictures[p.stem];
    const telescope = t.telescopes[p.telescope].short;
    const credit = creditOf(p.stem);
    const kind = credit.kind === 'illustration' ? `${t.gallery.illustration} · ` : '';
    const partner = partnerOf(p);
    return {
      stem: p.stem,
      name: pic.name,
      sentence: pic.sentence,
      line: t.gallery.line(telescope, pic.distance, p.year),
      alt: pic.alt,
      telescope,
      credit: `${kind}${t.gallery.credit}: ${creditLine(credit)}`,
      compare: partner
        ? { label: t.compare.open(t.telescopes[partner.telescope].short), path: `${picturePath(p.n)}/${COMPARE_SEGMENT}` }
        : null,
    };
  }

  /** The `sizes` of another picture, such as the next one loaded ahead. */
  protected sizesOf(stem: string): string {
    return containedSizes(filesOf(stem));
  }

  // --- Paging

  protected goNext(how: Move): void {
    const next = this.next();
    if (next) {
      this.navigate(next.n, how);
    }
  }

  /** From picture 1 back to the start. */
  protected goPrevious(how: Move): void {
    this.navigate(this.picture().n - 1, how);
  }

  protected swipe(direction: 1 | -1): void {
    if (direction > 0) {
      this.goNext('swipe');
    } else {
      this.goPrevious('swipe');
    }
  }

  private navigate(n: number, how: Move): void {
    this.lastMove = how;
    void this.router.navigateByUrl(picturePath(n));
  }

  // --- Zoom and keys

  protected key(event: KeyboardEvent): void {
    if (this.factsOpen() || this.shareOpen() || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const zoomed = this.zoomed();
    if (isTextEntry(event.target)) {
      return;
    }
    const box = this.fit().box;
    const centre = { x: 0, y: 0 };
    const step = { x: box.width * PAN_STEP, y: box.height * PAN_STEP };
    const actions: Record<string, () => void> = {
      '+': () => this.zoom.set(zoomAt(this.zoom(), KEY_ZOOM_FACTOR, centre, box)),
      '=': () => this.zoom.set(zoomAt(this.zoom(), KEY_ZOOM_FACTOR, centre, box)),
      '-': () => this.zoom.set(zoomAt(this.zoom(), 1 / KEY_ZOOM_FACTOR, centre, box)),
      Escape: () => this.zoom.set(WHOLE),
      ArrowRight: () => (zoomed ? this.zoom.set(panBy(this.zoom(), -step.x, 0, box)) : this.goNext('key')),
      ArrowLeft: () => (zoomed ? this.zoom.set(panBy(this.zoom(), step.x, 0, box)) : this.goPrevious('key')),
      ArrowUp: () => zoomed && this.zoom.set(panBy(this.zoom(), 0, step.y, box)),
      ArrowDown: () => zoomed && this.zoom.set(panBy(this.zoom(), 0, -step.y, box)),
    };
    const action = actions[event.key];
    if (action && (zoomed || !['ArrowUp', 'ArrowDown', 'Escape'].includes(event.key))) {
      event.preventDefault();
      action();
    }
  }

  // --- Fact sheet and sharing

  protected openFacts(opener: EventTarget | null): void {
    this.factsOpener = opener instanceof HTMLElement ? opener : null;
    this.factsOpen.set(true);
  }

  protected closeFacts(): void {
    this.factsOpen.set(false);
    const opener = this.factsOpener;
    queueMicrotask(() => opener?.focus());
  }

  protected openShare(): void {
    const p = this.picture();
    this.sharePicture.set(null);
    this.shareOpen.set(true);
    const credit = this.credit();
    void loadSharePicture(p.stem, this.text().name, credit).then((picture) => {
      if (this.picture().stem === p.stem) {
        this.sharePicture.set(picture);
      }
    });
  }

  // --- Focus

  private keepFocus(hidden: boolean): void {
    if (hidden) {
      const active = this.doc.activeElement;
      this.hiddenFocus = active instanceof HTMLElement && this.host.contains(active) ? active : null;
      return;
    }
    const target = this.hiddenFocus;
    this.hiddenFocus = null;
    if (target?.isConnected && (this.doc.activeElement === this.doc.body || this.doc.activeElement === null)) {
      queueMicrotask(() => target.focus());
    }
  }

  private rescueFocus(): void {
    const how = this.lastMove;
    this.lastMove = null;
    const active = this.doc.activeElement;
    if (how === 'control' && (active === this.doc.body || active === null || !active.isConnected)) {
      this.focusName();
    }
  }

  /** Follows the height of the tallest text, which changes with the width of the screen, the language and the font size. */
  private observeTexts(): void {
    const Observer = this.doc.defaultView?.ResizeObserver;
    if (!Observer) {
      return;
    }
    const observer = new Observer((entries) => {
      const height = entries[0]?.borderBoxSize?.[0]?.blockSize ?? entries[0]?.contentRect.height ?? 0;
      this.band.set(Math.ceil(height));
    });
    effect(() => {
      const el = this.measure()?.nativeElement;
      observer.disconnect();
      if (el) {
        observer.observe(el);
      }
    });
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }
}

/** Keys that belong to a focused field. */
function isTextEntry(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement;
}
