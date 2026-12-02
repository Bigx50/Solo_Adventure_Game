import { create } from 'zustand';

export type GameScene =
  | 'TITLE'
  | 'LINEUP_TEST'      // Dev verification scene (0.5m grid)
  | 'BEAVER_LAKE'      // Act I: Park exploration + Cloud Monster boss
  | 'CAR_CUTSCENE'     // Interlude: Getting into the car
  | 'DRIVING_HOME'     // Act II: Obstacle driving sequence
  | 'BIRTHDAY_PARTY';  // Finale: Surprise party & candle blow-out

export type PartyPhase = 'APPROACH' | 'DARK_ROOM' | 'SURPRISE' | 'CAKE' | 'CELEBRATE';

export interface GameState {
  // Core store fields (per DESIGN_BIBLE.md)
  currentScene: GameScene;
  chiaHealth: number;
  bossPhase: 1 | 2 | 3;
  bossHealth: number;
  hasKeys: boolean;
  driveProgress: number;
  candleLit: boolean;
  devMode: boolean;

  // Supporting gameplay & UI fields
  bossMaxHealth: number;
  bossActive: boolean;
  stormPuffsDefeated: number;
  stormPuffsTotal: number;
  act1Objective: string;
  toastMessage: string | null;
  soundEnabled: boolean;

  // Lineup Test controls
  owenCapOffPreview: boolean;
  showSiblingsPreview: boolean;

  // Cutscene & Finale state
  cutsceneCaption: string;
  partyPhase: PartyPhase;
  blowProgress: number;
  isBlowing: boolean;
  driveSlowdown: boolean;
  driveGiggles: number;

  // Actions
  setScene: (scene: GameScene) => void;
  setChiaHealth: (health: number) => void;
  damageChia: (amount?: number) => void;
  healChia: (amount?: number) => void;
  setBossState: (active: boolean, phase: 1 | 2 | 3, health: number) => void;
  setHasKeys: (hasKeys: boolean) => void;
  setStormPuffsDefeated: (count: number) => void;
  setAct1Objective: (text: string) => void;
  setDriveProgress: (progress: number) => void;
  setDriveSlowdown: (slow: boolean) => void;
  incrementDriveGiggles: () => void;
  setCandleLit: (lit: boolean) => void;
  setPartyPhase: (phase: PartyPhase) => void;
  setBlowProgress: (progress: number) => void;
  setIsBlowing: (blowing: boolean) => void;
  setCutsceneCaption: (caption: string) => void;
  showToast: (message: string, durationMs?: number) => void;
  toggleDevMode: () => void;
  toggleSound: () => void;
  toggleOwenCapOffPreview: () => void;
  toggleShowSiblingsPreview: () => void;
  startAdventure: () => void;
  replayAdventure: () => void;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useGameStore = create<GameState>((set) => ({
  currentScene: 'TITLE',
  chiaHealth: 5,
  bossPhase: 1,
  bossHealth: 12,
  bossMaxHealth: 12,
  bossActive: false,
  hasKeys: false,
  driveProgress: 0,
  candleLit: true,
  devMode: true,

  stormPuffsDefeated: 0,
  stormPuffsTotal: 4,
  act1Objective: 'Follow the lakeside trail to find the Cloud Monster!',
  toastMessage: null,
  soundEnabled: true,

  owenCapOffPreview: false,
  showSiblingsPreview: false,

  cutsceneCaption: '',
  partyPhase: 'APPROACH',
  blowProgress: 0,
  isBlowing: false,
  driveSlowdown: false,
  driveGiggles: 0,

  setScene: (scene) =>
    set(() => {
      const base: Partial<GameState> = {
        currentScene: scene,
        toastMessage: null,
      };
      if (scene === 'BEAVER_LAKE') {
        base.chiaHealth = 5;
        base.bossPhase = 1;
        base.bossHealth = 12;
        base.bossActive = false;
        base.hasKeys = false;
        base.stormPuffsDefeated = 0;
        base.act1Objective = 'The Cloud Monster swooped down and stole your car keys! Clear the Storm Puffs to unlock the trail gate!';
      } else if (scene === 'CAR_CUTSCENE') {
        base.cutsceneCaption = 'Heading back to the Beaver Lake parking lot...';
      } else if (scene === 'DRIVING_HOME') {
        base.driveProgress = 0;
        base.driveSlowdown = false;
        base.driveGiggles = 0;
      } else if (scene === 'BIRTHDAY_PARTY') {
        base.candleLit = true;
        base.partyPhase = 'APPROACH';
        base.blowProgress = 0;
        base.isBlowing = false;
      }
      return base;
    }),

  setChiaHealth: (health) => set({ chiaHealth: Math.max(1, Math.min(5, health)) }),

  damageChia: (amount = 1) =>
    set((state) => ({
      chiaHealth: Math.max(0, state.chiaHealth - amount),
    })),

  healChia: (amount = 1) =>
    set((state) => ({
      chiaHealth: Math.min(5, state.chiaHealth + amount),
    })),

  setBossState: (active, phase, health) =>
    set({
      bossActive: active,
      bossPhase: phase,
      bossHealth: Math.max(0, health),
    }),

  setHasKeys: (hasKeys) => set({ hasKeys }),
  setStormPuffsDefeated: (count) => set({ stormPuffsDefeated: count }),
  setAct1Objective: (text) => set({ act1Objective: text }),
  setDriveProgress: (progress) => set({ driveProgress: Math.max(0, Math.min(100, progress)) }),
  setDriveSlowdown: (slow) => set({ driveSlowdown: slow }),
  incrementDriveGiggles: () => set((s) => ({ driveGiggles: s.driveGiggles + 1 })),
  setCandleLit: (lit) => set({ candleLit: lit }),
  setPartyPhase: (phase) => set({ partyPhase: phase }),
  setBlowProgress: (progress) => set({ blowProgress: Math.max(0, Math.min(1, progress)) }),
  setIsBlowing: (blowing) => set({ isBlowing: blowing }),
  setCutsceneCaption: (caption) => set({ cutsceneCaption: caption }),

  showToast: (message, durationMs = 2600) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toastMessage: message });
    toastTimer = setTimeout(() => {
      set({ toastMessage: null });
    }, durationMs);
  },

  toggleDevMode: () => set((s) => ({ devMode: !s.devMode })),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  toggleOwenCapOffPreview: () => set((s) => ({ owenCapOffPreview: !s.owenCapOffPreview })),
  toggleShowSiblingsPreview: () => set((s) => ({ showSiblingsPreview: !s.showSiblingsPreview })),

  startAdventure: () =>
    set({
      currentScene: 'BEAVER_LAKE',
      chiaHealth: 5,
      bossPhase: 1,
      bossHealth: 12,
      bossActive: false,
      hasKeys: false,
      stormPuffsDefeated: 0,
      driveProgress: 0,
      candleLit: true,
      partyPhase: 'APPROACH',
      blowProgress: 0,
      toastMessage: null,
      act1Objective: 'The Cloud Monster stole your car keys! Follow Owen along the trail!',
    }),

  replayAdventure: () =>
    set({
      currentScene: 'BEAVER_LAKE',
      chiaHealth: 5,
      bossPhase: 1,
      bossHealth: 12,
      bossActive: false,
      hasKeys: false,
      stormPuffsDefeated: 0,
      driveProgress: 0,
      candleLit: true,
      partyPhase: 'APPROACH',
      blowProgress: 0,
      toastMessage: null,
      act1Objective: 'The Cloud Monster stole your car keys! Follow Owen along the trail!',
    }),
}));
