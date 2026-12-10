import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundManager } from './audio/SoundManager';
import { DialogueBox } from './components/DialogueBox';
import { HUD } from './components/HUD';
import { InventoryModal } from './components/InventoryModal';
import { JournalModal } from './components/JournalModal';
import { PuzzleOverlay } from './components/PuzzleOverlay';
import { SaveLoadModal, SettingsModal } from './components/SaveLoadSettingsModals';
import { TitleScreen } from './components/TitleScreen';
import { WardrobeModal } from './components/WardrobeModal';
import { WorldMapModal } from './components/WorldMapModal';
import { JOURNAL_LORE } from './data/quests';
import { REGIONS } from './data/regions';
import { createPhaserGame } from './game/GameEngine';
import { InteractionTarget, WorldScene } from './game/scenes/WorldScene';
import { useGameStore } from './state/useGameStore';
import { DialogueChoice, PuzzleId, RegionId } from './types/game';

export default function App() {
  const {
    state,
    settings,
    setSettings,
    toast,
    notify,
    startNewGame,
    saveToSlot,
    loadFromSlot,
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
  } = useGameStore();

  const [showTitle, setShowTitle] = useState(true);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [inventoryTab, setInventoryTab] = useState<'bag' | 'shop' | 'craft'>('bag');
  const [dialogueNodeId, setDialogueNodeId] = useState<string | null>(null);
  const [activePuzzle, setActivePuzzle] = useState<PuzzleId | null>(null);
  const [nearbyTarget, setNearbyTarget] = useState<InteractionTarget | null>(null);
  const [loreModal, setLoreModal] = useState<{ title: string; author: string; content: string } | null>(
    null
  );

  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<WorldScene | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const handleInteractRef = useRef<(t: InteractionTarget) => void>(() => {});
  const handlePortalRef = useRef<
    (region: RegionId, spawn: { tx: number; ty: number }, requiresFlag?: string) => void
  >(() => {});

  const handleInteract = useCallback(
    (target: InteractionTarget) => {
      soundManager.startMusic();
      const s = stateRef.current;

      if (target.kind === 'npc' && target.npc) {
        soundManager.play('talk');
        meetCharacter(target.npc.id);
        let nodeId = target.npc.defaultDialogueId;
        if (target.npc.id === 'elder_rowan') {
          if (s.everlightRestored) nodeId = 'elder_rowan_restored';
          else if (s.collectedFragments.length >= 5) nodeId = 'elder_rowan_ready_restore';
        } else if (target.npc.id === 'sylvan' && s.solvedPuzzles.includes('mushrooms_wonder')) {
          nodeId = 'sylvan_solved';
        }
        setDialogueNodeId(nodeId);
        return;
      }

      if (target.kind === 'prop' && target.prop) {
        const p = target.prop;
        if (p.interactType === 'chest') {
          openChest(p.id, p.lootItemId, p.lootCoins);
        } else if (p.interactType === 'collectible') {
          collectKeepsake(p.id, p.lootItemId);
        } else if (p.interactType === 'shop') {
          soundManager.play('bell');
          setInventoryTab('shop');
          setActiveModal('inventory');
        } else if (p.interactType === 'craft') {
          soundManager.play('bell');
          setInventoryTab('craft');
          setActiveModal('inventory');
        } else if (p.interactType === 'fish') {
          soundManager.play('splash');
          setActivePuzzle('fishing');
        } else if (p.interactType === 'puzzle' && p.puzzleId) {
          soundManager.play('bell');
          setActivePuzzle(p.puzzleId);
        } else if (p.interactType === 'rest') {
          restAtInn();
        } else if (p.interactType === 'mailbox' && p.loreId) {
          const entry = JOURNAL_LORE.find((l) => l.id === p.loreId);
          if (entry) {
            discoverLore(entry.id, entry.title);
            setLoreModal(entry);
          }
        } else if (p.interactType === 'everlight_pedestal') {
          if (s.everlightRestored) {
            notify('The Everlight shines radiantly above Frostfall Square!');
          } else if (s.collectedFragments.length >= 5) {
            restoreEverlight();
          } else {
            notify(
              `The Everlight Pedestal holds ${s.collectedFragments.length}/5 ancient wishes.`
            );
          }
        } else if (p.interactType === 'portal' && p.targetRegion && p.targetSpawn) {
          handlePortalRef.current(p.targetRegion, p.targetSpawn, p.requiresFlag);
        }
      }
    },
    [
      meetCharacter,
      openChest,
      collectKeepsake,
      restAtInn,
      discoverLore,
      restoreEverlight,
      notify,
    ]
  );

  const handlePortalEnter = useCallback(
    (targetRegion: RegionId, spawn: { tx: number; ty: number }, requiresFlag?: string) => {
      const s = stateRef.current;
      if (requiresFlag === 'workshop_unlocked') {
        const unlocked = s.flags.workshop_unlocked || s.collectedFragments.length >= 2;
        if (!unlocked) {
          soundManager.play('talk');
          notify(
            'The Old Workshop gate is locked. Earn Niv’s Workshop Brass Key or recover 2 Everlight fragments.'
          );
          return;
        }
      }
      soundManager.play('bell');
      moveRegion(targetRegion, spawn);
      sceneRef.current?.loadRegion(targetRegion, spawn);
      notify(`Arrived in ${REGIONS[targetRegion].name}`);
    },
    [moveRegion, notify]
  );

  handleInteractRef.current = handleInteract;
  handlePortalRef.current = handlePortalEnter;

  // Boot Phaser Game once
  useEffect(() => {
    if (!canvasHostRef.current) return;
    const { game, getScene } = createPhaserGame(canvasHostRef.current, stateRef.current, {
      onInteract: (t) => handleInteractRef.current(t),
      onNearbyChanged: (t) => setNearbyTarget(t),
      onPlayerMove: (tx, ty) => updatePlayerTile(tx, ty),
      onPortalEnter: (reg, sp, flag) => handlePortalRef.current(reg, sp, flag),
    });
    sceneRef.current = getScene();

    return () => {
      game.destroy(true);
      sceneRef.current = null;
    };
  }, [updatePlayerTile]);

  // Lock Phaser movement whenever Title or Modal/Dialogue/Puzzle is open
  useEffect(() => {
    const locked = Boolean(
      showTitle || activeModal || dialogueNodeId || activePuzzle || loreModal
    );
    sceneRef.current?.setInputLocked(locked);
  }, [showTitle, activeModal, dialogueNodeId, activePuzzle, loreModal]);

  // Sync wardrobe texture updates
  useEffect(() => {
    sceneRef.current?.updateWardrobe(state.wardrobe);
  }, [state.wardrobe]);

  // Sync chests, keepsakes, Everlight state, time & weather
  useEffect(() => {
    sceneRef.current?.syncWorldFlags(
      state.openedChests,
      state.collectedKeepsakes,
      state.everlightRestored,
      state.timeOfDay,
      state.weather
    );
  }, [
    state.openedChests,
    state.collectedKeepsakes,
    state.everlightRestored,
    state.timeOfDay,
    state.weather,
  ]);

  const handleDialogueChoice = (choice: DialogueChoice) => {
    soundManager.play('talk');
    if (choice.action) {
      switch (choice.action.type) {
        case 'close':
          setDialogueNodeId(null);
          return;
        case 'open_shop':
          setDialogueNodeId(null);
          setInventoryTab('shop');
          setActiveModal('inventory');
          return;
        case 'open_craft':
          setDialogueNodeId(null);
          setInventoryTab('craft');
          setActiveModal('inventory');
          return;
        case 'open_puzzle':
          setDialogueNodeId(null);
          setActivePuzzle(choice.action.puzzleId);
          return;
        case 'start_quest':
          startQuest(choice.action.questId);
          setDialogueNodeId(null);
          return;
        case 'advance_quest':
          advanceQuest(choice.action.questId, choice.action.stepIndex ?? 1);
          break;
        case 'complete_quest':
          completeQuest(choice.action.questId);
          setDialogueNodeId(null);
          return;
        case 'restore_everlight':
          restoreEverlight();
          break;
        default:
          break;
      }
    }
    if (choice.nextNodeId) {
      setDialogueNodeId(choice.nextNodeId);
    } else {
      setDialogueNodeId(null);
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0c0f24] select-none">
      {/* Live Phaser Isometric World */}
      <div ref={canvasHostRef} className="w-full h-full pixelated" />

      {/* Title Screen */}
      {showTitle && (
        <TitleScreen
          onContinue={() => {
            soundManager.startMusic();
            soundManager.play('bell');
            setShowTitle(false);
          }}
          onNewGame={() => {
            soundManager.startMusic();
            soundManager.play('bell');
            const fresh = startNewGame();
            sceneRef.current?.loadRegion(fresh.currentRegion, fresh.playerTile);
            setShowTitle(false);
          }}
          onOpenLoad={() => {
            soundManager.startMusic();
            setActiveModal('save');
          }}
        />
      )}

      {/* Main In-Game HUD */}
      {!showTitle && (
        <HUD
          state={state}
          settings={settings}
          nearbyTarget={nearbyTarget}
          activeModal={activeModal || dialogueNodeId || activePuzzle}
          onOpenModal={(id) => {
            soundManager.play('talk');
            if (id === 'inventory') setInventoryTab('bag');
            setActiveModal((prev) => (prev === id ? null : id));
          }}
          onToggleMute={() =>
            setSettings((prev) => ({ ...prev, muted: !prev.muted }))
          }
          onInteract={() => sceneRef.current?.triggerNearbyInteract()}
          onVirtualMove={(dx, dy) => sceneRef.current?.setVirtualInput(dx, dy)}
        />
      )}

      {/* Branching Dialogue */}
      {dialogueNodeId && (
        <DialogueBox
          nodeId={dialogueNodeId}
          state={state}
          onSelectChoice={handleDialogueChoice}
          onGiveGift={giveGiftToNPC}
          onClose={() => setDialogueNodeId(null)}
        />
      )}

      {/* Modals */}
      {activeModal === 'inventory' && (
        <InventoryModal
          initialTab={inventoryTab}
          state={state}
          onBuy={buyShopItem}
          onSell={sellItem}
          onCraft={craftItem}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'wardrobe' && (
        <WardrobeModal
          state={state}
          onSelectOrBuy={equipOrBuyWardrobe}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'journal' && (
        <JournalModal state={state} onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'map' && (
        <WorldMapModal
          state={state}
          onFastTravel={(regionId) => {
            const reg = REGIONS[regionId];
            moveRegion(regionId, reg.spawn);
            sceneRef.current?.loadRegion(regionId, reg.spawn);
            soundManager.play('bell');
            setActiveModal(null);
            notify(`Traveled to ${reg.name}`);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'save' && (
        <SaveLoadModal
          onSaveSlot={(slot) => saveToSlot(slot)}
          onLoadSlot={(slot) => {
            const loaded = loadFromSlot(slot);
            if (loaded) {
              sceneRef.current?.loadRegion(loaded.currentRegion, loaded.playerTile);
              setActiveModal(null);
              setShowTitle(false);
            }
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          state={state}
          settings={settings}
          onUpdateSettings={setSettings}
          onSetTimeWeather={setTimeManually}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* Environmental Puzzles & Fishing */}
      {activePuzzle && (
        <PuzzleOverlay
          puzzleId={activePuzzle}
          state={state}
          onSolveFragment={collectFragment}
          onCatchFish={catchFish}
          onClose={() => setActivePuzzle(null)}
        />
      )}

      {/* Mailbox / Lore Letter Reader */}
      {loreModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0b0d21]/75 p-4">
          <div className="w-full max-w-md bg-[#161936] border border-[#f4b966]/45 rounded-xl p-6 shadow-2xl">
            <h3 className="font-display text-xl font-bold text-[#f4b966]">
              {loreModal.title}
            </h3>
            <div className="text-xs text-[#a5add4] mt-0.5 mb-3">
              Recorded by {loreModal.author}
            </div>
            <p className="text-sm text-[#eef0ff] leading-relaxed mb-5">
              {loreModal.content}
            </p>
            <button
              onClick={() => setLoreModal(null)}
              className="w-full py-2.5 rounded-lg bg-[#f4b966] text-[#161936] font-semibold text-xs hover:bg-[#ffe3a8] cursor-pointer"
            >
              Save to Journal
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-[#161936]/95 border border-[#f4b966]/60 text-xs sm:text-sm font-medium text-[#ffe3a8] shadow-xl pointer-events-none"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
