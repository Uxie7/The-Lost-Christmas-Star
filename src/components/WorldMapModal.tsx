import React from 'react';
import { Lock, MapPin, Star, X } from 'lucide-react';
import { REGIONS } from '../data/regions';
import { FragmentId, GameSaveState, RegionId } from '../types/game';

interface WorldMapModalProps {
  state: GameSaveState;
  onFastTravel: (region: RegionId) => void;
  onClose: () => void;
}

const REGION_NODES: {
  id: RegionId;
  x: string;
  y: string;
  img: string;
  fragment?: FragmentId;
}[] = [
  { id: 'snowpeak_mountain', x: '50%', y: '18%', img: '/assets/sprites/env_mountain.png', fragment: 'hope' },
  { id: 'old_workshop', x: '80%', y: '34%', img: '/assets/sprites/env_workshop.png', fragment: 'kindness' },
  { id: 'whispering_woods', x: '19%', y: '48%', img: '/assets/sprites/env_forest.png', fragment: 'wonder' },
  { id: 'frostfall_village', x: '50%', y: '52%', img: '/assets/sprites/env_village.png' },
  { id: 'glimmerglass_lake', x: '50%', y: '82%', img: '/assets/sprites/env_lake.png', fragment: 'memories' },
];

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  state,
  onFastTravel,
  onClose,
}) => {
  const workshopUnlocked =
    state.flags.workshop_unlocked || state.collectedFragments.length >= 2;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0d21]/78 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-3xl bg-[#161a36] border-2 border-[#c89b54]/75 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#eef0ff]/10">
          <div>
            <h2 className="font-display text-xl font-bold text-[#eef0ff]">
              Map of Everfrost
            </h2>
            <p className="text-xs text-[#a5add4] mt-0.5">
              Select any region to travel along Niv&apos;s winter trails.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Map"
            className="p-2 rounded-lg text-[#a5add4] hover:text-[#eef0ff] hover:bg-[#252954] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="relative h-96 sm:h-[420px] rounded-xl bg-[#0e122b] border border-[#c89b54]/30 overflow-hidden">
            {/* Connecting Trail Lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
              <line x1="50" y1="52" x2="50" y2="18" stroke="#c89b54" strokeOpacity="0.45" strokeWidth="0.7" strokeDasharray="2 2" />
              <line x1="50" y1="52" x2="19" y2="48" stroke="#c89b54" strokeOpacity="0.45" strokeWidth="0.7" strokeDasharray="2 2" />
              <line x1="50" y1="52" x2="50" y2="82" stroke="#c89b54" strokeOpacity="0.45" strokeWidth="0.7" strokeDasharray="2 2" />
              <line x1="50" y1="52" x2="80" y2="34" stroke="#c89b54" strokeOpacity="0.45" strokeWidth="0.7" strokeDasharray="2 2" />
              <line x1="19" y1="48" x2="50" y2="18" stroke="#64748b" strokeOpacity="0.4" strokeWidth="0.5" strokeDasharray="1.5 2" />
            </svg>

            {REGION_NODES.map((node) => {
              const reg = REGIONS[node.id];
              const isCurrent = state.currentRegion === node.id;
              const isLocked = node.id === 'old_workshop' && !workshopUnlocked;
              const isDiscovered = state.discoveredRegions.includes(node.id);
              const fragRecovered = node.fragment
                ? state.collectedFragments.includes(node.fragment)
                : false;

              return (
                <button
                  key={node.id}
                  disabled={isLocked}
                  onClick={() => onFastTravel(node.id)}
                  style={{ left: node.x, top: node.y }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-2 rounded-xl border text-left transition-transform flex items-center gap-2.5 ${
                    isCurrent
                      ? 'bg-[#f4b966] text-[#161936] border-[#fffbeb] shadow-lg scale-105 cursor-pointer'
                      : isLocked
                        ? 'bg-[#1a1d3a]/90 text-[#6d74a1] border-[#eef0ff]/10 cursor-not-allowed'
                        : 'bg-[#1e2247]/95 text-[#eef0ff] border-[#c89b54]/50 hover:border-[#f4b966] hover:scale-105 cursor-pointer'
                  }`}
                >
                  <img
                    src={node.img}
                    alt={reg.name}
                    className={`w-10 h-10 object-contain pixelated shrink-0 ${isLocked ? 'opacity-40 grayscale' : ''}`}
                  />
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
                      {isLocked ? (
                        <Lock className="w-3 h-3" />
                      ) : isCurrent ? (
                        <MapPin className="w-3 h-3" />
                      ) : null}
                      <span>{reg.name}</span>
                    </div>
                    <div
                      className={`text-[11px] flex items-center gap-1 mt-0.5 whitespace-nowrap ${
                        isCurrent ? 'text-[#382015]' : 'text-[#a5add4]'
                      }`}
                    >
                      {isLocked ? (
                        <span>Key or 2 Wishes</span>
                      ) : node.fragment ? (
                        <>
                          <Star
                            className="w-3 h-3"
                            style={{
                              fill: fragRecovered ? '#fde047' : 'transparent',
                              color: fragRecovered ? '#fde047' : 'currentColor',
                            }}
                          />
                          <span className="capitalize">
                            {node.fragment} · {fragRecovered ? 'Found' : 'Missing'}
                          </span>
                        </>
                      ) : (
                        <span>{isDiscovered ? 'Hub Village' : 'Explore'}</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
