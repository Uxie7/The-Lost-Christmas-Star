import { useCallback, useEffect, useState } from 'react';
import { CRAFTING_RECIPES, ITEMS, WARDROBE_ITEMS } from '../data/items';
import { QUESTS } from '../data/quests';
import { soundManager } from '../audio/SoundManager';
import {
  FragmentId,
  GameSaveState,
  GameSettings,
  PuzzleId,
  RegionId,
  TimeOfDay,
  WardrobeSelection,
  WeatherType,
} from '../types/game';

const AUTOSAVE_KEY = 'everfrost_autosave_v1';
const SLOT_PREFIX = 'everfrost_slot_v1_';
const SETTINGS_KEY = 'everfrost_settings_v1';

export function createInitialSaveState(playerName = 'Wanderer'): GameSaveState {
  const initialQuests: GameSaveState['quests'] = {};
  Object.keys(QUESTS).forEach((qId) => {
    initialQuests[qId] = {
      status: qId === 'main_missing_star' ? 'active' : 'locked',
      currentStepIndex: 0,
    };
  });

  return {
    version: 1,
    savedAt: new Date().toISOString(),
    playerName,
    currentRegion: 'frostfall_village',
    playerTile: { tx: 9, ty: 12 },
    starcoins: 60,
    inventory: {
      frostberry: 2,
      cinnamon_pinecone: 1,
      silver_wool: 1,
    },
    wardrobe: {
      hat: 'hat_festive',
      coat: 'coat_crimson',
      scarf: 'scarf_red',
      boots: 'boots_oak',
    },
    unlockedWardrobe: WARDROBE_ITEMS.filter((w) => w.unlockedByDefault).map((w) => w.id),
    quests: initialQuests,
    relationships: {
      elder_rowan: 1,
      mara: 1,
      lumi: 2,
      niv: 0,
      sylvan: 0,
      pippin: 0,
      barnaby: 0,
      pip: 0,
      snowy: 0,
    },
    collectedFragments: [],
    openedChests: [],
    collectedKeepsakes: [],
    discoveredRegions: ['frostfall_village'],
    metCharacters: [],
    discoveredLore: [],
    caughtFish: [],
    unlockedRegions: [
      'frostfall_village',
      'whispering_woods',
      'glimmerglass_lake',
      'snowpeak_mountain',
    ],
    solvedPuzzles: [],
    flags: {},
    timeOfDay: 'dusk',
    weather: 'snow',
    dayCount: 1,
    everlightRestored: false,
  };
}

export function getSaveSlots(): { slot: number; data: GameSaveState | null }[] {
  return [1, 2, 3].map((slot) => {
    try {
      const raw = localStorage.getItem(`${SLOT_PREFIX}${slot}`);
      return { slot, data: raw ? (JSON.parse(raw) as GameSaveState) : null };
    } catch {
      return { slot, data: null };
    }
  });
}

export function hasAutoSave(): GameSaveState | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    return raw ? (JSON.parse(raw) as GameSaveState) : null;
  } catch {
    return null;
  }
}

export function useGameStore() {
  const [state, setState] = useState<GameSaveState>(() => {
    const existing = hasAutoSave();
    return existing || createInitialSaveState();
  });

  const [settings, setSettings] = useState<GameSettings>(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) return JSON.parse(raw) as GameSettings;
    } catch {
      // ignore
    }
    return {
      musicVolume: 0.35,
      sfxVolume: 0.55,
      muted: false,
      showTouchControls: false,
      dayNightSpeed: 'normal',
    };
  });

  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Persist auto-save
  useEffect(() => {
    try {
      const toSave: GameSaveState = { ...state, savedAt: new Date().toISOString() };
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(toSave));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Persist & apply audio settings
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
    soundManager.setVolumes(settings.musicVolume, settings.sfxVolume, settings.muted);
  }, [settings]);

  // Day/Night & Weather cycle timer
  useEffect(() => {
    if (settings.dayNightSpeed === 'paused') return;
    const interval = setInterval(() => {
      setState((prev) => {
        const times: TimeOfDay[] = ['dawn', 'day', 'dusk', 'night'];
        const nextIdx = (times.indexOf(prev.timeOfDay) + 1) % times.length;
        const nextTime = times[nextIdx];
        const nextDay = nextIdx === 0 ? prev.dayCount + 1 : prev.dayCount;
        const weathers: WeatherType[] =
          nextTime === 'night'
            ? ['aurora', 'clear', 'snow']
            : ['snow', 'flurry', 'clear'];
        const nextWeather = weathers[(nextDay + nextIdx) % weathers.length];
        return {
          ...prev,
          timeOfDay: nextTime,
          weather: prev.everlightRestored && nextTime === 'night' ? 'aurora' : nextWeather,
          dayCount: nextDay,
        };
      });
    }, 55000);
    return () => clearInterval(interval);
  }, [settings.dayNightSpeed]);

  const startNewGame = useCallback(() => {
    const fresh = createInitialSaveState();
    setState(fresh);
    notify('A new winter journey begins in Frostfall Village.');
    return fresh;
  }, [notify]);

  const saveToSlot = useCallback(
    (slot: number) => {
      const toSave: GameSaveState = { ...state, savedAt: new Date().toISOString() };
      localStorage.setItem(`${SLOT_PREFIX}${slot}`, JSON.stringify(toSave));
      soundManager.play('bell');
      notify(`Saved journey to Slot ${slot}.`);
    },
    [state, notify]
  );

  const loadFromSlot = useCallback(
    (slot: number): GameSaveState | null => {
      try {
        const raw = localStorage.getItem(`${SLOT_PREFIX}${slot}`);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as GameSaveState;
        setState(parsed);
        soundManager.play('bell');
        notify(`Loaded journey from Slot ${slot}.`);
        return parsed;
      } catch {
        return null;
      }
    },
    [notify]
  );

  const addItem = useCallback((itemId: string, qty = 1) => {
    setState((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        [itemId]: (prev.inventory[itemId] || 0) + qty,
      },
    }));
  }, []);

  const removeItem = useCallback((itemId: string, qty = 1) => {
    setState((prev) => {
      const current = prev.inventory[itemId] || 0;
      const next = Math.max(0, current - qty);
      const inv = { ...prev.inventory };
      if (next === 0) delete inv[itemId];
      else inv[itemId] = next;
      return { ...prev, inventory: inv };
    });
  }, []);

  const moveRegion = useCallback((region: RegionId, spawn: { tx: number; ty: number }) => {
    setState((prev) => {
      const discovered = prev.discoveredRegions.includes(region)
        ? prev.discoveredRegions
        : [...prev.discoveredRegions, region];

      // Auto-start region main quest when stepping into region
      const nextQuests = { ...prev.quests };
      if (region === 'whispering_woods' && nextQuests.main_wonder?.status === 'locked') {
        nextQuests.main_wonder = { status: 'active', currentStepIndex: 1 };
      }
      if (region === 'glimmerglass_lake' && nextQuests.main_memories?.status === 'locked') {
        nextQuests.main_memories = { status: 'active', currentStepIndex: 1 };
      }
      if (region === 'snowpeak_mountain' && nextQuests.main_hope?.status === 'locked') {
        nextQuests.main_hope = { status: 'active', currentStepIndex: 1 };
      }
      if (region === 'old_workshop' && nextQuests.main_workshop?.status === 'locked') {
        nextQuests.main_workshop = { status: 'active', currentStepIndex: 1 };
      }

      return {
        ...prev,
        currentRegion: region,
        playerTile: spawn,
        discoveredRegions: discovered,
        quests: nextQuests,
      };
    });
  }, []);

  const updatePlayerTile = useCallback((tx: number, ty: number) => {
    setState((prev) => ({
      ...prev,
      playerTile: { tx, ty },
    }));
  }, []);

  const meetCharacter = useCallback((npcId: string) => {
    setState((prev) => {
      if (prev.metCharacters.includes(npcId)) return prev;
      return { ...prev, metCharacters: [...prev.metCharacters, npcId] };
    });
  }, []);

  const giveGiftToNPC = useCallback(
    (npcId: string, itemId: string) => {
      const item = ITEMS[itemId];
      if (!item) return;
      setState((prev) => {
        if ((prev.inventory[itemId] || 0) <= 0) return prev;
        const isFav = item.favoriteOf?.includes(npcId);
        const gain = isFav ? (item.giftHearts || 1) + 1 : item.giftHearts || 1;
        const currentHearts = prev.relationships[npcId] || 0;
        const nextHearts = Math.min(5, currentHearts + gain);

        const inv = { ...prev.inventory };
        inv[itemId] -= 1;
        if (inv[itemId] <= 0) delete inv[itemId];

        return {
          ...prev,
          inventory: inv,
          relationships: { ...prev.relationships, [npcId]: nextHearts },
        };
      });
      soundManager.play('bell');
      notify(`Gave ${item.name} — relationship deepened!`);
    },
    [notify]
  );

  const startQuest = useCallback(
    (questId: string) => {
      setState((prev) => {
        if (prev.quests[questId]?.status !== 'locked') return prev;
        return {
          ...prev,
          quests: {
            ...prev.quests,
            [questId]: { status: 'active', currentStepIndex: 0 },
          },
        };
      });
      soundManager.play('bell');
      notify(`Quest Started: ${QUESTS[questId]?.title || questId}`);
    },
    [notify]
  );

  const advanceQuest = useCallback((questId: string, stepIndex: number) => {
    setState((prev) => {
      const q = prev.quests[questId];
      if (!q || q.status === 'completed') return prev;
      return {
        ...prev,
        quests: {
          ...prev.quests,
          [questId]: { status: 'active', currentStepIndex: Math.max(q.currentStepIndex, stepIndex) },
        },
      };
    });
  }, []);

  const completeQuest = useCallback(
    (questId: string) => {
      const def = QUESTS[questId];
      if (!def) return;
      setState((prev) => {
        if (prev.quests[questId]?.status === 'completed') return prev;
        const inv = { ...prev.inventory };

        // Deduct quest turn-in items
        if (questId === 'side_mara_spices' && inv.gingerbread_star) {
          inv.gingerbread_star -= 1;
          if (inv.gingerbread_star <= 0) delete inv.gingerbread_star;
        }
        if (questId === 'side_angler' && inv.starlight_carp) {
          inv.starlight_carp -= 1;
          if (inv.starlight_carp <= 0) delete inv.starlight_carp;
        }
        if (questId === 'side_snowman_cocoa' && inv.hot_cocoa) {
          inv.hot_cocoa -= 1;
          if (inv.hot_cocoa <= 0) delete inv.hot_cocoa;
        }
        if (questId === 'side_niv_passages') {
          if (inv.cozy_knit_gift) {
            inv.cozy_knit_gift -= 1;
            if (inv.cozy_knit_gift <= 0) delete inv.cozy_knit_gift;
          } else if (inv.frostfin_trout) {
            inv.frostfin_trout -= 1;
            if (inv.frostfin_trout <= 0) delete inv.frostfin_trout;
          }
        }

        if (def.rewardItemId) {
          inv[def.rewardItemId] = (inv[def.rewardItemId] || 0) + 1;
        }

        const nextFlags = { ...prev.flags };
        let nextUnlocked = [...prev.unlockedRegions];
        if (def.rewardItemId === 'workshop_key') {
          nextFlags.workshop_unlocked = true;
          if (!nextUnlocked.includes('old_workshop')) nextUnlocked.push('old_workshop');
        }

        const rel = { ...prev.relationships };
        rel[def.giverId] = Math.min(5, (rel[def.giverId] || 0) + 1);

        return {
          ...prev,
          inventory: inv,
          starcoins: prev.starcoins + def.rewardCoins,
          quests: {
            ...prev.quests,
            [questId]: { status: 'completed', currentStepIndex: def.steps.length - 1 },
          },
          flags: nextFlags,
          unlockedRegions: nextUnlocked,
          relationships: rel,
        };
      });
      soundManager.play('puzzle');
      notify(`Quest Completed: ${def.title}!`);
    },
    [notify]
  );

  const collectFragment = useCallback(
    (fragments: FragmentId[], puzzleId: PuzzleId) => {
      setState((prev) => {
        const nextFrags = [...prev.collectedFragments];
        const inv = { ...prev.inventory };
        fragments.forEach((f) => {
          if (!nextFrags.includes(f)) nextFrags.push(f);
          const itemKey = `fragment_${f}`;
          inv[itemKey] = 1;
        });

        const nextSolved = prev.solvedPuzzles.includes(puzzleId)
          ? prev.solvedPuzzles
          : [...prev.solvedPuzzles, puzzleId];

        const nextFlags = { ...prev.flags };
        let nextUnlocked = [...prev.unlockedRegions];
        if (nextFrags.length >= 2) {
          nextFlags.workshop_unlocked = true;
          if (!nextUnlocked.includes('old_workshop')) nextUnlocked.push('old_workshop');
        }

        const nextQuests = { ...prev.quests };
        if (puzzleId === 'mushrooms_wonder') {
          nextQuests.main_wonder = { status: 'completed', currentStepIndex: 1 };
        } else if (puzzleId === 'mirrors_memories') {
          nextQuests.main_memories = { status: 'completed', currentStepIndex: 1 };
        } else if (puzzleId === 'constellation_hope') {
          nextQuests.main_hope = { status: 'completed', currentStepIndex: 1 };
        } else if (puzzleId === 'workshop_kindness') {
          nextQuests.main_workshop = { status: 'completed', currentStepIndex: 1 };
        }

        if (nextFrags.length >= 5 && nextQuests.main_missing_star?.status === 'active') {
          nextQuests.main_missing_star = { status: 'active', currentStepIndex: 3 };
        }

        return {
          ...prev,
          collectedFragments: nextFrags,
          inventory: inv,
          solvedPuzzles: nextSolved,
          flags: nextFlags,
          unlockedRegions: nextUnlocked,
          quests: nextQuests,
          starcoins: prev.starcoins + 75,
        };
      });
      soundManager.play('puzzle');
      const names = fragments.map((f) => f.charAt(0).toUpperCase() + f.slice(1)).join(' & ');
      notify(`Recovered Fragment of ${names}!`);
    },
    [notify]
  );

  const restoreEverlight = useCallback(() => {
    setState((prev) => ({
      ...prev,
      everlightRestored: true,
      weather: 'aurora',
      quests: {
        ...prev.quests,
        main_missing_star: { status: 'completed', currentStepIndex: 3 },
      },
      starcoins: prev.starcoins + 150,
    }));
    soundManager.play('puzzle');
    notify('The Everlight shines over Frostfall once more!');
  }, [notify]);

  const openChest = useCallback(
    (chestId: string, itemId?: string, coins = 0) => {
      setState((prev) => {
        if (prev.openedChests.includes(chestId)) return prev;
        const inv = { ...prev.inventory };
        if (itemId) inv[itemId] = (inv[itemId] || 0) + 1;
        return {
          ...prev,
          openedChests: [...prev.openedChests, chestId],
          inventory: inv,
          starcoins: prev.starcoins + coins,
        };
      });
      soundManager.play('pickup');
      const itemLabel = itemId ? ITEMS[itemId]?.name : '';
      notify(`Opened chest: ${[itemLabel, coins ? `${coins} Starcoins` : ''].filter(Boolean).join(' + ')}`);
    },
    [notify]
  );

  const collectKeepsake = useCallback(
    (propId: string, itemId?: string) => {
      setState((prev) => {
        if (prev.collectedKeepsakes.includes(propId)) return prev;
        const inv = { ...prev.inventory };
        if (itemId) inv[itemId] = (inv[itemId] || 0) + 1;
        return {
          ...prev,
          collectedKeepsakes: [...prev.collectedKeepsakes, propId],
          inventory: inv,
        };
      });
      soundManager.play('pickup');
      notify(`Collected ${itemId ? ITEMS[itemId]?.name : 'Keepsake'}!`);
    },
    [notify]
  );

  const discoverLore = useCallback(
    (loreId: string, title: string) => {
      setState((prev) => {
        if (prev.discoveredLore.includes(loreId)) return prev;
        return { ...prev, discoveredLore: [...prev.discoveredLore, loreId] };
      });
      soundManager.play('bell');
      notify(`Journal Updated: ${title}`);
    },
    [notify]
  );

  const catchFish = useCallback(
    (fishId: string) => {
      setState((prev) => {
        const inv = { ...prev.inventory };
        inv[fishId] = (inv[fishId] || 0) + 1;
        const caught = prev.caughtFish.includes(fishId) ? prev.caughtFish : [...prev.caughtFish, fishId];
        return {
          ...prev,
          inventory: inv,
          caughtFish: caught,
          starcoins: prev.starcoins + 10,
        };
      });
      soundManager.play('pickup');
      notify(`Caught a ${ITEMS[fishId]?.name || fishId}!`);
    },
    [notify]
  );

  const buyShopItem = useCallback(
    (itemId: string) => {
      const item = ITEMS[itemId];
      if (!item) return;
      setState((prev) => {
        if (prev.starcoins < item.value) return prev;
        return {
          ...prev,
          starcoins: prev.starcoins - item.value,
          inventory: {
            ...prev.inventory,
            [itemId]: (prev.inventory[itemId] || 0) + 1,
          },
        };
      });
      soundManager.play('pickup');
      notify(`Purchased ${item.name}`);
    },
    [notify]
  );

  const sellItem = useCallback(
    (itemId: string) => {
      const item = ITEMS[itemId];
      if (!item || item.category === 'quest') return;
      const sellVal = Math.max(5, Math.floor(item.value * 0.7));
      setState((prev) => {
        if ((prev.inventory[itemId] || 0) <= 0) return prev;
        const inv = { ...prev.inventory };
        inv[itemId] -= 1;
        if (inv[itemId] <= 0) delete inv[itemId];
        return {
          ...prev,
          inventory: inv,
          starcoins: prev.starcoins + sellVal,
        };
      });
      soundManager.play('bell');
      notify(`Sold ${item.name} for ${sellVal} Starcoins`);
    },
    [notify]
  );

  const craftItem = useCallback(
    (recipeId: string) => {
      const recipe = CRAFTING_RECIPES.find((r) => r.id === recipeId);
      if (!recipe) return;
      setState((prev) => {
        const canCraft = recipe.ingredients.every(
          (ing) => (prev.inventory[ing.itemId] || 0) >= ing.quantity
        );
        if (!canCraft) return prev;
        const inv = { ...prev.inventory };
        recipe.ingredients.forEach((ing) => {
          inv[ing.itemId] -= ing.quantity;
          if (inv[ing.itemId] <= 0) delete inv[ing.itemId];
        });
        inv[recipe.resultItemId] = (inv[recipe.resultItemId] || 0) + recipe.resultQuantity;
        return { ...prev, inventory: inv };
      });
      soundManager.play('puzzle');
      notify(`Crafted ${ITEMS[recipe.resultItemId]?.name}!`);
    },
    [notify]
  );

  const equipOrBuyWardrobe = useCallback(
    (itemId: string) => {
      const w = WARDROBE_ITEMS.find((i) => i.id === itemId);
      if (!w) return;
      setState((prev) => {
        const unlocked = prev.unlockedWardrobe.includes(itemId);
        if (!unlocked && prev.starcoins < w.price) return prev;
        return {
          ...prev,
          starcoins: unlocked ? prev.starcoins : prev.starcoins - w.price,
          unlockedWardrobe: unlocked ? prev.unlockedWardrobe : [...prev.unlockedWardrobe, itemId],
          wardrobe: {
            ...prev.wardrobe,
            [w.slot]: itemId,
          } as WardrobeSelection,
        };
      });
      soundManager.play('bell');
      notify(`Equipped ${w.name}`);
    },
    [notify]
  );

  const restAtInn = useCallback(() => {
    setState((prev) => {
      const order: TimeOfDay[] = ['dawn', 'day', 'dusk', 'night'];
      const nextTime = order[(order.indexOf(prev.timeOfDay) + 1) % order.length];
      const nextDay = nextTime === 'dawn' ? prev.dayCount + 1 : prev.dayCount;
      const nextWeather: WeatherType =
        nextTime === 'night' ? 'aurora' : nextTime === 'dusk' ? 'snow' : 'clear';
      return {
        ...prev,
        timeOfDay: nextTime,
        dayCount: nextDay,
        weather: nextWeather,
      };
    });
    soundManager.play('bell');
    notify('Rested by the warm Frostfall Inn hearth.');
  }, [notify]);

  const setTimeManually = useCallback((time: TimeOfDay, weather: WeatherType) => {
    setState((prev) => ({ ...prev, timeOfDay: time, weather }));
  }, []);

  return {
    state,
    settings,
    setSettings,
    toast,
    notify,
    startNewGame,
    saveToSlot,
    loadFromSlot,
    addItem,
    removeItem,
    moveRegion,
    updatePlayerTile,
    meetCharacter,
    giveGiftToNPC,
    startQuest,
    advanceQuest,
    completeQuest,
    collectFragment,
    restoreEverlight,
    openChest,
    collectKeepsake,
    discoverLore,
    catchFish,
    buyShopItem,
    sellItem,
    craftItem,
    equipOrBuyWardrobe,
    restAtInn,
    setTimeManually,
  };
}
