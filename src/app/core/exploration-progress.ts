import { Service, computed, inject, signal } from '@angular/core';
import { LocalStore } from './local-store';
import { ModuleId, isModuleId } from './models';

/** Explored modules under the current letters (A–E, with E "Das Unsichtbare"). */
const STORAGE_KEY = 'be.explored.v4';
/** Explored modules under the letters before "Sterne zählen" was removed (A–F, F das Unsichtbare). */
const V3_KEY = 'be.explored.v3';
/** Explored modules under the letters before "Das galaktische Jahr" became C (C Zeitmaschine, D Sterne zählen, E galaktisches Jahr). */
const V2_KEY = 'be.explored.v2';
/** Explored modules under the letters of the first version, with the Sandkorn-Welt as B. */
const LEGACY_KEY = 'be.explored';
/** v3 letter → current letter; E, "Sterne zählen", no longer exists and is dropped. */
const V3_LETTERS: Readonly<Record<string, ModuleId>> = { A: 'A', B: 'B', C: 'C', D: 'D', F: 'E' };
/** v2 letter → current letter; D, "Sterne zählen", is dropped. */
const V2_LETTERS: Readonly<Record<string, ModuleId>> = { A: 'A', B: 'B', C: 'D', E: 'C', F: 'E' };
/** First-version letter → current letter; B "Die Sandkorn-Welt" and E "Sterne zählen" are dropped. */
const LEGACY_LETTERS: Readonly<Record<string, ModuleId>> = { A: 'A', C: 'B', D: 'D', F: 'C', G: 'E' };

const isList = (value: unknown): value is unknown[] => Array.isArray(value);

/** Which modules the user has explored in depth. Persisted on the device. */
@Service()
export class ExplorationProgress {
  private readonly store = inject(LocalStore);
  private readonly explored = signal<ReadonlySet<ModuleId>>(this.load());

  readonly exploredIds = computed(() => this.explored());

  isExplored(id: ModuleId): boolean {
    return this.explored().has(id);
  }

  markExplored(id: ModuleId): void {
    this.explored.update((current) => new Set([...current, id]));
    this.store.writeJson(STORAGE_KEY, [...this.explored()]);
  }

  /** Reads the current store; on the first visit after a renumbering, carries an older store over once. */
  private load(): ReadonlySet<ModuleId> {
    if (this.store.read(STORAGE_KEY) !== null) {
      return new Set(this.store.readJson(STORAGE_KEY, isList, []).filter(isModuleId));
    }
    for (const [key, letters] of [
      [V3_KEY, V3_LETTERS],
      [V2_KEY, V2_LETTERS],
      [LEGACY_KEY, LEGACY_LETTERS],
    ] as const) {
      if (this.store.read(key) !== null) {
        return this.migrate(key, letters);
      }
    }
    return new Set();
  }

  private migrate(key: string, letters: Readonly<Record<string, ModuleId>>): ReadonlySet<ModuleId> {
    const migrated = new Set(
      this.store
        .readJson(key, isList, [])
        .filter((v): v is string => typeof v === 'string' && v in letters)
        .map((v) => letters[v]),
    );
    this.store.writeJson(STORAGE_KEY, [...migrated]);
    this.store.remove(key);
    return migrated;
  }
}
