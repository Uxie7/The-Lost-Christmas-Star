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
  fragment?: FragmentId;
}[] = [
  { id: 'snowpeak_mountain', x: '50%', y: '18%', fragment: 'hope' },
  { id: 'old_workshop', x: '78%', y: '34%', fragment: 'kindness' },
  { id: 'whispering_woods', x: '20%', y: '48%', fragment: 'wonder' },
  { id: 'frostfall_village', x: '50%', y: '52%' },
  { id: 'glimmerglass_lake', x: '50%', y: '82%', fragment: 'memories' },
];

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  state,
  onFastTravel,
  onClose,
}) => {
  const workshopUnlocked =
    state.flags.workshop_unlocked || state.collectedFragments.length >= 2;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0d21]/75 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-2xl bg-[#161936] border border-[#f4b966]/35 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#eef0ff]/10">
          <div>
            <h2 className="font-display text-xl font-bold text-[#eef0ff]">
              Map of Everfrost
            </h2>
            <p className="text-xs text-[#a5add4] mt-0.5">
              Select any discovered region to travel along Niv&apos;s winter trails.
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
          <div className="relative h-80 sm:h-96 rounded-xl bg-[#0e122b] border border-[#eef0ff]/10 overflow-hidden">
            {/* Connecting Trail Lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
              <line x1="50" y1="52" x2="50" y2="18" stroke="#474c78" strokeWidth="0.7" strokeDasharray="2 2" />
              <line x1="50" y1="52" x2="20" y2="48" stroke="#474c78" strokeWidth="0.7" strokeDasharray="2 2" />
              <line x1="50" y1="52" x2="50" y2="82" stroke="#474c78" strokeWidth="0.7" strokeDasharray="2 2" />
              <line x1="50" y1="52" x2="78" y2="34" stroke="#474c78" strokeWidth="0.7" strokeDasharray="2 2" />
              <line x1="20" y1="48" x2="50" y2="18" stroke="#334155" strokeWidth="0.5" strokeDasharray="1.5 2" />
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
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-3.5 py-2 rounded-lg border text-left transition-transform ${
                    isCurrent
                      ? 'bg-[#f4b966] text-[#161936] border-[#fffbeb] shadow-lg scale-105 cursor-pointer'
                      : isLocked
                        ? 'bg-[#1a1d3a] text-[#6d74a1] border-[#eef0ff]/10 cursor-not-allowed'
                        : 'bg-[#1e2247] text-[#eef0ff] border-[#f4b966]/35 hover:border-[#f4b966] hover:scale-105 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
                    {isLocked ? (
                      <Lock className="w-3.5 h-3.5" />
                    ) : isCurrent ? (
                      <MapPin className="w-3.5 h-3.5" />
                    ) : null}
                    <span>{reg.name}</span>
                  </div>
                  <div
                    className={`text-[11px] flex items-center gap-1 mt-0.5 ${
                      isCurrent ? 'text-[#382015]' : 'text-[#a5add4]'
                    }`}
                  >
                    {isLocked ? (
                      <span>Needs Key or 2 Wishes</span>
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
                          {node.fragment} {fragRecovered ? 'Recovered' : 'Missing'}
                        </span>
                      </>
                    ) : (
                      <span>{isDiscovered ? 'Hub Village' : 'Explore'}</span>
                    )}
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
