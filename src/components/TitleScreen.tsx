import React from 'react';
import { Sparkles, Play, RotateCcw, FolderOpen } from 'lucide-react';
import { GameSaveState } from '../types/game';
import { hasAutoSave } from '../state/useGameStore';

interface TitleScreenProps {
  onContinue: () => void;
  onNewGame: () => void;
  onOpenLoad: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onContinue,
  onNewGame,
  onOpenLoad,
}) => {
  const existing: GameSaveState | null = hasAutoSave();

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0b0d21]/72 backdrop-blur-[3px] p-6">
      <div className="w-full max-w-xl bg-[#161936]/95 border border-[#f4b966]/35 rounded-xl p-8 shadow-2xl text-center">
        <div className="inline-flex items-center gap-2 text-xs tracking-wider text-[#f4b966] mb-3">
          <Sparkles className="w-4 h-4" />
          <span>Cozy Isometric Winter RPG</span>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#eef0ff] tracking-tight text-balance mb-3">
          The Lost Christmas Star
        </h1>

        <p className="text-sm sm:text-base text-[#c5cbe8] leading-relaxed max-w-md mx-auto mb-7">
          The Everlight vanished above Frostfall Village, scattering five ancient wishes across Everfrost. Explore five winter regions, befriend villagers, solve puzzles, and rekindle the star.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 mb-7">
          {existing && (
            <button
              onClick={onContinue}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#f4b966] text-[#161936] font-semibold text-sm hover:bg-[#ffe3a8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" />
              <span>Continue Journey</span>
            </button>
          )}

          <button
            onClick={onNewGame}
            className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              existing
                ? 'bg-[#252954] text-[#eef0ff] border border-[#f4b966]/30 hover:bg-[#31366b]'
                : 'bg-[#f4b966] text-[#161936] hover:bg-[#ffe3a8]'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>{existing ? 'New Journey' : 'Start Journey'}</span>
          </button>

          <button
            onClick={onOpenLoad}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#20244a] text-[#c5cbe8] border border-[#eef0ff]/15 hover:text-[#eef0ff] hover:border-[#f4b966]/40 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FolderOpen className="w-4 h-4" />
            <span>Save Slots</span>
          </button>
        </div>

        <div className="border-t border-[#eef0ff]/10 pt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#a5add4]">
          <div>
            <span className="text-[#eef0ff] font-semibold block mb-0.5">Move &amp; Explore</span>
            <span>WASD, Arrows, or Click</span>
          </div>
          <div>
            <span className="text-[#eef0ff] font-semibold block mb-0.5">Talk &amp; Interact</span>
            <span>Press E, Space, or Click</span>
          </div>
          <div>
            <span className="text-[#eef0ff] font-semibold block mb-0.5">No Combat</span>
            <span>Puzzles, Fishing &amp; Gifts</span>
          </div>
        </div>
      </div>
    </div>
  );
};
