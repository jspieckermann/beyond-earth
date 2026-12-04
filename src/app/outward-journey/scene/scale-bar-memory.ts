import { Service, signal } from '@angular/core';

/**
 * What the journey has learnt about each screen width during this visit: the smallest height seen
 * there, and whether the scale bar had to be compact. It outlives one journey, so turning the phone
 * or coming back from another view finds the scale bar in the form it had before.
 */
@Service()
export class ScaleBarMemory {
  // Widths are rounded: some phones report fractions of a pixel.
  private readonly heights = signal<ReadonlyMap<number, number>>(new Map());
  private readonly compactWidths = signal<ReadonlySet<number>>(new Set());

  /** Smallest height seen at this width, or null for a width not seen yet. */
  smallestHeight(width: number): number | null {
    return this.heights().get(Math.round(width)) ?? null;
  }

  /** True once the scale bar was compact at this width: from then on it stays compact there. */
  wasCompact(width: number): boolean {
    return this.compactWidths().has(Math.round(width));
  }

  noteHeight(width: number, height: number): void {
    const key = Math.round(width);
    const known = this.heights().get(key);
    if (known === undefined || height < known) {
      this.heights.update((m) => new Map(m).set(key, height));
    }
  }

  noteCompact(width: number): void {
    const key = Math.round(width);
    if (!this.compactWidths().has(key)) {
      this.compactWidths.update((s) => new Set(s).add(key));
    }
  }
}
