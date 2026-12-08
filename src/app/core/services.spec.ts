import { TestBed } from '@angular/core/testing';
import { ExplorationProgress } from './exploration-progress';
import { BROWSER_STORAGE } from './local-store';
import { isModuleId } from './models';
import { SavedMoments } from './saved-moments';

function blockedStorage(): Storage {
  const fail = () => {
    throw new Error('blocked');
  };
  return { length: 0, clear: fail, getItem: fail, key: fail, removeItem: fail, setItem: fail };
}

describe('isModuleId', () => {
  it('accepts the six module letters only', () => {
    expect(['A', 'B', 'C', 'D', 'E', 'F'].every(isModuleId)).toBe(true);
    expect(isModuleId('G')).toBe(false);
    expect(isModuleId(1)).toBe(false);
  });
});

describe('ExplorationProgress', () => {
  beforeEach(() => localStorage.clear());

  const stored = () => JSON.parse(localStorage.getItem('be.explored.v4') ?? '[]').sort();

  it('starts with nothing explored', () => {
    const progress = TestBed.inject(ExplorationProgress);
    expect(progress.exploredIds().size).toBe(0);
    expect(progress.isExplored('B')).toBe(false);
  });

  it('persists explored modules across visits', () => {
    TestBed.inject(ExplorationProgress).markExplored('B');
    expect(stored()).toEqual(['B']);

    TestBed.resetTestingModule();
    const nextVisit = TestBed.inject(ExplorationProgress);
    expect(nextVisit.isExplored('B')).toBe(true);
    expect(nextVisit.isExplored('A')).toBe(false);
  });

  it('ignores unknown or malformed stored values', () => {
    localStorage.setItem('be.explored.v4', '["B","X","G",3]');
    expect([...TestBed.inject(ExplorationProgress).exploredIds()]).toEqual(['B']);
    TestBed.resetTestingModule();
    localStorage.setItem('be.explored.v4', '{"B":true}');
    expect(TestBed.inject(ExplorationProgress).exploredIds().size).toBe(0);
  });

  it('moves "Das Unsichtbare" from F to E and drops "Sterne zählen"', () => {
    // v3 letters: D Zeitmaschine, E Sterne zählen, F das Unsichtbare.
    localStorage.setItem('be.explored.v3', '["D","E","F"]');
    const progress = TestBed.inject(ExplorationProgress);
    expect([...progress.exploredIds()].sort()).toEqual(['D', 'E']);
    expect(localStorage.getItem('be.explored.v3')).toBeNull();
    expect(stored()).toEqual(['D', 'E']);
  });

  it('never marks "Die Augen im All" explored from an F stored under the v3 letters', () => {
    localStorage.setItem('be.explored.v3', '["F"]');
    const progress = TestBed.inject(ExplorationProgress);
    expect(progress.isExplored('E')).toBe(true);
    expect(progress.isExplored('F')).toBe(false);
  });

  it('leaves "Die Augen im All" unexplored when A to E are stored under the current letters', () => {
    localStorage.setItem('be.explored.v4', '["A","B","C","D","E"]');
    expect(TestBed.inject(ExplorationProgress).isExplored('F')).toBe(false);
  });

  it('keeps "Die Augen im All" explored once it is stored under the current letters', () => {
    TestBed.inject(ExplorationProgress).markExplored('F');
    TestBed.resetTestingModule();
    expect(TestBed.inject(ExplorationProgress).isExplored('F')).toBe(true);
  });

  it('moves "Das galaktische Jahr" to C and "Licht als Zeitmaschine" to D from v2, dropping "Sterne zählen"', () => {
    // v2 letters: C Zeitmaschine, D Sterne zählen, E galaktisches Jahr, F das Unsichtbare.
    localStorage.setItem('be.explored.v2', '["A","C","D","E","F"]');
    const progress = TestBed.inject(ExplorationProgress);
    expect([...progress.exploredIds()].sort()).toEqual(['A', 'C', 'D', 'E']);
    expect(localStorage.getItem('be.explored.v2')).toBeNull();
    expect(stored()).toEqual(['A', 'C', 'D', 'E']);
  });

  it('shows "Das Unsichtbare" unexplored when only "Das galaktische Jahr" was stored under its earlier letter E', () => {
    localStorage.setItem('be.explored.v2', '["E"]');
    const progress = TestBed.inject(ExplorationProgress);
    expect(progress.isExplored('C')).toBe(true);
    expect(progress.isExplored('E')).toBe(false);
  });

  it('carries every first-version letter over and drops the Sandkorn-Welt and "Sterne zählen"', () => {
    // First letters: A Reise, B Sandkorn-Welt, C Lichtgeschwindigkeit, D Zeitmaschine, E Sterne zählen, F galaktisches Jahr, G Unsichtbares.
    localStorage.setItem('be.explored', '["A","B","C","D","E","F","G"]');
    const progress = TestBed.inject(ExplorationProgress);
    expect([...progress.exploredIds()].sort()).toEqual(['A', 'B', 'C', 'D', 'E']);
    expect(localStorage.getItem('be.explored')).toBeNull();
    expect(stored()).toEqual(['A', 'B', 'C', 'D', 'E']);
  });

  it('maps the light-speed module from old C to new B and forgets the old B', () => {
    localStorage.setItem('be.explored', '["A","C","B"]');
    const progress = TestBed.inject(ExplorationProgress);
    expect([...progress.exploredIds()].sort()).toEqual(['A', 'B']);
    expect(progress.isExplored('C')).toBe(false);
  });

  it('prefers the newest stored key and migrates only once', () => {
    localStorage.setItem('be.explored.v3', '["F"]');
    localStorage.setItem('be.explored', '["C"]');
    expect([...TestBed.inject(ExplorationProgress).exploredIds()]).toEqual(['E']);
    TestBed.resetTestingModule();
    // An old key that appears again later (another tab of an old version) does not override the migrated state.
    localStorage.setItem('be.explored.v3', '["A"]');
    expect([...TestBed.inject(ExplorationProgress).exploredIds()]).toEqual(['E']);
  });

  it('shows nothing explored when storage is unavailable', () => {
    TestBed.configureTestingModule({ providers: [{ provide: BROWSER_STORAGE, useValue: blockedStorage() }] });
    const progress = TestBed.inject(ExplorationProgress);
    expect(progress.exploredIds().size).toBe(0);
    progress.markExplored('A');
    expect(progress.isExplored('A')).toBe(true);
  });
});

describe('SavedMoments', () => {
  beforeEach(() => localStorage.clear());

  it('defaults to zero', () => {
    expect(TestBed.inject(SavedMoments).count()).toBe(0);
  });

  it('persists the count across visits', () => {
    TestBed.inject(SavedMoments).setCount(2);
    TestBed.resetTestingModule();
    expect(TestBed.inject(SavedMoments).count()).toBe(2);
  });

  it('rejects invalid counts', () => {
    localStorage.setItem('be.moments', '-1');
    const moments = TestBed.inject(SavedMoments);
    expect(moments.count()).toBe(0);
    moments.setCount(1.5);
    expect(moments.count()).toBe(0);
  });

  it('defaults to zero when storage is unavailable', () => {
    TestBed.configureTestingModule({ providers: [{ provide: BROWSER_STORAGE, useValue: blockedStorage() }] });
    expect(TestBed.inject(SavedMoments).count()).toBe(0);
  });
});
