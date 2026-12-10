import React from 'react';
import {
  Backpack,
  BookOpen,
  Compass,
  Map as MapIcon,
  Save,
  Settings,
  Shirt,
  Star,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Sunset,
  Sunrise,
  CloudSnow,
} from 'lucide-react';
import { REGIONS } from '../data/regions';
import { QUESTS } from '../data/quests';
import { FragmentId, GameSaveState, GameSettings } from '../types/game';
import { InteractionTarget } from '../game/scenes/WorldScene';

interface HUDProps {
  state: GameSaveState;
  settings: GameSettings;
  nearbyTarget: InteractionTarget | null;
  activeModal: string | null;
  onOpenModal: (modal: string) => void;
  onToggleMute: () => void;
  onInteract: () => void;
  onVirtualMove: (dx: number, dy: number) => void;
}

const FRAGMENT_LIST: { id: FragmentId; label: string; color: string }[] = [
  { id: 'wonder', label: 'Wonder', color: '#67e8f9' },
  { id: 'memories', label: 'Memories', color: '#a5b4fc' },
  { id: 'hope', label: 'Hope', color: '#fde047' },
  { id: 'kindness', label: 'Kindness', color: '#fb923c' },
  { id: 'togetherness', label: 'Togetherness', color: '#f472b6' },
];

export const HUD: React.FC<HUDProps> = ({
  state,
  settings,
  nearbyTarget,
  activeModal,
  onOpenModal,
  onToggleMute,
  onInteract,
  onVirtualMove,
}) => {
  const region = REGIONS[state.currentRegion];

  const activeQuestIds = Object.entries(state.quests)
    .filter(([, p]) => p.status === 'active')
    .map(([id]) => id);
  const primaryQuestId =
    activeQuestIds.find((id) => QUESTS[id]?.type === 'main' && id !== 'main_missing_star') ||
    activeQuestIds[0];
  const primaryQuest = primaryQuestId ? QUESTS[primaryQuestId] : null;
  const primaryStep = primaryQuest
    ? primaryQuest.steps[state.quests[primaryQuest.id].currentStepIndex]
    : null;

  const TimeIcon =
    state.timeOfDay === 'dawn'
      ? Sunrise
      : state.timeOfDay === 'day'
        ? Sun
        : state.timeOfDay === 'dusk'
          ? Sunset
          : Moon;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        {/* Region & Time/Weather */}
        <div className="pointer-events-auto bg-[#161a36]/92 border-2 border-[#c89b54]/65 rounded-xl px-4 py-2.5 shadow-xl">
          <div className="flex items-center gap-3">
            <Compass className="w-4 h-4 text-[#f4b966] shrink-0" />
            <div>
              <div className="font-display text-base font-semibold text-[#eef0ff] leading-tight">
                {region.name}
              </div>
              <div className="flex items-center gap-2 text-xs text-[#b5bce0] mt-0.5">
                <span className="inline-flex items-center gap-1 capitalize">
                  <TimeIcon className="w-3.5 h-3.5 text-[#f4b966]" />
                  {state.timeOfDay}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 capitalize">
                  <CloudSnow className="w-3.5 h-3.5 text-[#93c5fd]" />
                  {state.weather}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">Day {state.dayCount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Everlight Fragments & Starcoins */}
        <div className="pointer-events-auto flex items-center gap-4 bg-[#161a36]/92 border-2 border-[#c89b54]/65 rounded-xl px-4 py-2.5 shadow-xl">
          <div className="flex items-center gap-2" title="Everlight Wishes Restored">
            {FRAGMENT_LIST.map((f) => {
              const owned = state.collectedFragments.includes(f.id);
              return (
                <div
                  key={f.id}
                  title={`${f.label}: ${owned ? 'Recovered' : 'Missing'}`}
                  className="flex flex-col items-center"
                >
                  <Star
                    className="w-4 h-4 transition-transform"
                    style={{
                      color: owned ? f.color : '#474c78',
                      fill: owned ? f.color : 'transparent',
                    }}
                  />
                </div>
              );
            })}
            <span className="text-xs font-mono-tabular text-[#eef0ff] ml-1">
              {state.collectedFragments.length}/5
            </span>
          </div>

          <div className="h-4 w-px bg-[#eef0ff]/15" />

          <div className="text-xs font-mono-tabular text-[#f4b966] font-semibold whitespace-nowrap">
            {state.starcoins} Starcoins
          </div>

          <button
            onClick={onToggleMute}
            aria-label={settings.muted ? 'Unmute Audio' : 'Mute Audio'}
            className="p-1.5 rounded-md text-[#c5cbe8] hover:text-[#eef0ff] hover:bg-[#252954] transition-colors cursor-pointer"
          >
            {settings.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Bottom Area matching reference UI Elements */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-3">
        {/* Quest Tracker Card with Star Icon */}
        <div className="pointer-events-auto bg-[#161a36]/92 border-2 border-[#c89b54]/65 rounded-xl px-4 py-3 max-w-xs shadow-xl">
          {state.everlightRestored ? (
            <div className="flex items-start gap-2.5">
              <img
                src="/assets/sprites/fx_star.png"
                alt=""
                className="w-6 h-6 pixelated shrink-0 mt-0.5"
              />
              <div>
                <div className="font-display text-sm text-[#f4b966] font-semibold">
                  Winter Festival Restored
                </div>
                <p className="text-xs text-[#dce2ff] mt-0.5 leading-relaxed">
                  The Everlight shines over Frostfall! Keep exploring, fishing, and gifting villagers.
                </p>
              </div>
            </div>
          ) : primaryQuest && primaryStep ? (
            <div className="flex items-start gap-2.5">
              <img
                src="/assets/sprites/fx_star.png"
                alt=""
                className="w-6 h-6 pixelated shrink-0 mt-0.5"
              />
              <div className="min-w-0">
                <div className="font-display text-sm font-semibold text-[#f4b966] truncate">
                  {primaryQuest.title}
                </div>
                <p className="text-xs text-[#eef0ff] mt-0.5 leading-relaxed">
                  • {primaryStep.description}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Center Interaction Prompt + Optional Touch D-Pad */}
        <div className="flex flex-col items-center gap-2">
          {nearbyTarget && !activeModal && (
            <button
              onClick={onInteract}
              className="pointer-events-auto inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-[#f4b966] border border-[#fffbeb]/60 text-[#161936] font-semibold text-xs sm:text-sm shadow-xl hover:bg-[#ffe3a8] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="px-1.5 py-0.5 rounded bg-[#161936] text-[#f4b966] font-mono-tabular text-[11px]">
                E
              </span>
              <span>{nearbyTarget.label}</span>
            </button>
          )}

          {settings.showTouchControls && !activeModal && (
            <div className="pointer-events-auto grid grid-cols-3 gap-1 bg-[#161936]/85 p-1.5 rounded-lg border border-[#c89b54]/40">
              <div />
              <button
                onPointerDown={() => onVirtualMove(0, -1)}
                onPointerUp={() => onVirtualMove(0, 0)}
                onPointerLeave={() => onVirtualMove(0, 0)}
                className="w-10 h-10 rounded bg-[#252954] text-[#eef0ff] text-xs font-bold"
              >
                ▲
              </button>
              <div />
              <button
                onPointerDown={() => onVirtualMove(-1, 0)}
                onPointerUp={() => onVirtualMove(0, 0)}
                onPointerLeave={() => onVirtualMove(0, 0)}
                className="w-10 h-10 rounded bg-[#252954] text-[#eef0ff] text-xs font-bold"
              >
                ◀
              </button>
              <button
                onPointerDown={() => onVirtualMove(0, 1)}
                onPointerUp={() => onVirtualMove(0, 0)}
                onPointerLeave={() => onVirtualMove(0, 0)}
                className="w-10 h-10 rounded bg-[#252954] text-[#eef0ff] text-xs font-bold"
              >
                ▼
              </button>
              <button
                onPointerDown={() => onVirtualMove(1, 0)}
                onPointerUp={() => onVirtualMove(0, 0)}
                onPointerLeave={() => onVirtualMove(0, 0)}
                className="w-10 h-10 rounded bg-[#252954] text-[#eef0ff] text-xs font-bold"
              >
                ▶
              </button>
            </div>
          )}
        </div>

        {/* Ornate Menu Stack + Emblem Shortcuts matching reference UI Elements */}
        <div className="pointer-events-auto flex items-end gap-2.5 self-end">
          <div className="bg-[#161a36]/92 border-2 border-[#c89b54]/65 rounded-xl p-1.5 shadow-xl flex flex-col gap-1 min-w-[132px]">
            {[
              { id: 'inventory', label: 'Inventory', Icon: Backpack },
              { id: 'journal', label: 'Journal', Icon: BookOpen },
              { id: 'map', label: 'Map', Icon: MapIcon },
              { id: 'wardrobe', label: 'Outfit', Icon: Shirt },
              { id: 'save', label: 'Save', Icon: Save },
              { id: 'settings', label: 'Settings', Icon: Settings },
            ].map(({ id, label, Icon }) => {
              const active = activeModal === id;
              return (
                <button
                  key={id}
                  onClick={() => onOpenModal(id)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#f4b966] text-[#161936] font-semibold'
                      : 'text-[#dce2ff] hover:text-[#fffbeb] hover:bg-[#232852]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex flex-col gap-2">
            <button
              onClick={() => onOpenModal('map')}
              title="World Map"
              className="w-11 h-11 rounded-full bg-[#161a36]/92 border-2 border-[#c89b54]/70 hover:border-[#fde047] flex items-center justify-center p-1 shadow-lg cursor-pointer transition-transform hover:scale-105"
            >
              <img src="/assets/sprites/ui_icon_compass.png" alt="Map" className="w-8 h-8 object-contain pixelated" />
            </button>
            <button
              onClick={() => onOpenModal('inventory')}
              title="Inventory"
              className="w-11 h-11 rounded-full bg-[#161a36]/92 border-2 border-[#c89b54]/70 hover:border-[#fde047] flex items-center justify-center p-1 shadow-lg cursor-pointer transition-transform hover:scale-105"
            >
              <img src="/assets/sprites/ui_icon_bag.png" alt="Inventory" className="w-8 h-8 object-contain pixelated" />
            </button>
            <button
              onClick={() => onOpenModal('settings')}
              title="Settings"
              className="w-11 h-11 rounded-full bg-[#161a36]/92 border-2 border-[#c89b54]/70 hover:border-[#fde047] flex items-center justify-center p-1 shadow-lg cursor-pointer transition-transform hover:scale-105"
            >
              <img src="/assets/sprites/ui_icon_gear.png" alt="Settings" className="w-8 h-8 object-contain pixelated" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
