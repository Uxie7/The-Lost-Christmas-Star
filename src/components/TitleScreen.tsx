import React from 'react';
import { Play, RotateCcw, FolderOpen } from 'lucide-react';
import { GameSaveState } from '../types/game';
import { hasAutoSave } from '../state/useGameStore';

interface TitleScreenProps {
  onContinue: () => void;
  onNewGame: () => void;
  onOpenLoad: () => void;
}

const REGION_PREVIEWS = [
  { id: 'village', name: 'Frostfall Village', src: '/assets/sprites/env_village.png' },
  { id: 'forest', name: 'Whispering Woods', src: '/assets/sprites/env_forest.png' },
  { id: 'lake', name: 'Glimmerglass Lake', src: '/assets/sprites/env_lake.png' },
  { id: 'mountain', name: 'Snowpeak Mountain', src: '/assets/sprites/env_mountain.png' },
  { id: 'workshop', name: 'The Old Workshop', src: '/assets/sprites/env_workshop.png' },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onContinue,
  onNewGame,
  onOpenLoad,
}) => {
  const existing: GameSaveState | null = hasAutoSave();

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0b0e24]/82 backdrop-blur-[3px] p-4 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-4xl bg-[#151936]/96 border-2 border-[#c89b54]/80 ring-1 ring-[#f4b966]/25 rounded-xl p-6 sm:p-8 shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Hero Diorama & Wanderer */}
          <div className="lg:col-span-6 relative rounded-xl bg-[#0e122b] border border-[#c89b54]/35 p-4 flex items-center justify-center overflow-hidden">
            <img
              src="/assets/sprites/hero_village.png"
              alt="Frostfall Village in Everfrost"
              className="w-full max-w-[440px] h-auto pixelated drop-shadow-2xl"
            />
            <img
              src="/assets/sprites/player_standing.png"
              alt="Young Wanderer"
              className="w-16 sm:w-20 h-auto pixelated absolute bottom-3 right-4 drop-shadow-xl"
            />
          </div>

          {/* Right Title Logo & Menu */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
            <img
              src="/assets/sprites/title_logo.png"
              alt="The Lost Christmas Star"
              className="w-64 sm:w-72 h-auto pixelated mb-3"
            />

            <p className="text-sm text-[#c5cbe8] leading-relaxed mb-5 max-w-md">
              The Everlight vanished above Frostfall Village, scattering five ancient wishes across Everfrost. Explore five winter regions, befriend villagers, solve puzzles, and restore the star.
            </p>

            <div className="w-full flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch gap-2.5 mb-5">
              {existing && (
                <button
                  onClick={onContinue}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#f4b966] text-[#161936] font-semibold text-sm hover:bg-[#ffe3a8] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4" />
                  <span>Continue Journey</span>
                </button>
              )}

              <button
                onClick={onNewGame}
                className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap ${
                  existing
                    ? 'bg-[#232852] text-[#eef0ff] border border-[#c89b54]/45 hover:bg-[#2f356b]'
                    : 'bg-[#f4b966] text-[#161936] hover:bg-[#ffe3a8]'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>{existing ? 'New Journey' : 'Start Journey'}</span>
              </button>

              <button
                onClick={onOpenLoad}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1d2247] text-[#c5cbe8] border border-[#eef0ff]/15 hover:text-[#eef0ff] hover:border-[#c89b54]/50 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <FolderOpen className="w-4 h-4" />
                <span>Save Slots</span>
              </button>
            </div>

            <div className="w-full border-t border-[#c89b54]/25 pt-4">
              <div className="text-[11px] font-medium text-[#f4b966] mb-2">
                Five Interconnected Regions of Everfrost
              </div>
              <div className="grid grid-cols-5 gap-2">
                {REGION_PREVIEWS.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-col items-center text-center bg-[#10132d] border border-[#c89b54]/20 rounded-lg p-1.5"
                  >
                    <img
                      src={r.src}
                      alt={r.name}
                      className="w-10 h-10 object-contain pixelated"
                    />
                    <span className="text-[10px] text-[#c5cbe8] leading-tight mt-1">
                      {r.name.split(' ')[0]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
