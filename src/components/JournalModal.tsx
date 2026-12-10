import React, { useState } from 'react';
import { X, Heart, CheckCircle2, Circle } from 'lucide-react';
import { CHARACTER_BIOS } from '../data/dialogues';
import { ITEMS } from '../data/items';
import { JOURNAL_LORE, QUESTS } from '../data/quests';
import { REGIONS } from '../data/regions';
import { getCharacterPortraitSrc } from '../game/assets/PixelArtGenerator';
import { GameSaveState, RegionId } from '../types/game';
import { ItemIcon } from './ItemIcon';

interface JournalModalProps {
  state: GameSaveState;
  onClose: () => void;
}

export const JournalModal: React.FC<JournalModalProps> = ({ state, onClose }) => {
  const [tab, setTab] = useState<'quests' | 'people' | 'places' | 'lore'>('quests');

  const questEntries = Object.values(QUESTS).filter(
    (q) => state.quests[q.id]?.status !== 'locked'
  );

  const regionOrder: RegionId[] = [
    'frostfall_village',
    'whispering_woods',
    'glimmerglass_lake',
    'snowpeak_mountain',
    'old_workshop',
  ];

  const fishList = ['frostfin_trout', 'starlight_carp', 'aurora_perch'];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0d21]/70 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-3xl bg-[#161936] border border-[#f4b966]/35 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#eef0ff]/10">
          <h2 className="font-display text-xl font-bold text-[#eef0ff]">
            Everfrost Field Journal
          </h2>
          <button
            onClick={onClose}
            aria-label="Close Journal"
            className="p-2 rounded-lg text-[#a5add4] hover:text-[#eef0ff] hover:bg-[#252954] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 px-6 py-3 bg-[#12142d] border-b border-[#eef0ff]/10">
          {(
            [
              ['quests', 'Quests'],
              ['people', 'Characters'],
              ['places', 'Regions'],
              ['lore', 'Lore & Catch'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                tab === id
                  ? 'bg-[#f4b966] text-[#161936]'
                  : 'text-[#c5cbe8] hover:text-[#eef0ff] hover:bg-[#252954]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {tab === 'quests' && (
            <div className="space-y-3">
              {questEntries.map((q) => {
                const prog = state.quests[q.id];
                const done = prog.status === 'completed';
                return (
                  <div
                    key={q.id}
                    className="p-4 rounded-lg bg-[#1d2145] border border-[#eef0ff]/10"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-[#34d399]" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#f4b966]" />
                        )}
                        <span className="font-display text-base font-semibold text-[#eef0ff]">
                          {q.title}
                        </span>
                      </div>
                      <span className="text-xs text-[#a5add4]">
                        {q.type === 'main' ? 'Main Story' : 'Side Quest'} · {done ? 'Completed' : 'In Progress'}
                      </span>
                    </div>
                    <p className="text-xs text-[#c5cbe8] leading-relaxed mb-3">{q.summary}</p>
                    <div className="space-y-1.5 border-t border-[#eef0ff]/10 pt-2.5">
                      {q.steps.map((s, idx) => {
                        const stepDone = done || idx < prog.currentStepIndex;
                        const stepCurrent = !done && idx === prog.currentStepIndex;
                        return (
                          <div
                            key={s.id}
                            className={`text-xs flex items-center gap-2 ${
                              stepDone
                                ? 'text-[#8d94bd] line-through'
                                : stepCurrent
                                  ? 'text-[#f4b966] font-medium'
                                  : 'text-[#6d74a1]'
                            }`}
                          >
                            <span>{stepDone ? '✓' : stepCurrent ? '→' : '·'}</span>
                            <span>{s.description}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'people' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.entries(CHARACTER_BIOS).map(([id, info]) => {
                const met = state.metCharacters.includes(id) || id === 'elder_rowan' || id === 'lumi';
                const hearts = state.relationships[id] || 0;
                return (
                  <div
                    key={id}
                    className="flex items-start gap-3 p-3.5 rounded-lg bg-[#1d2145] border border-[#eef0ff]/10"
                  >
                    <img
                      src={getCharacterPortraitSrc(id)}
                      alt={info.name}
                      className={`w-14 h-14 object-contain p-1 rounded-lg pixelated bg-[#131630] border border-[#f4b966]/25 shrink-0 ${
                        met ? '' : 'brightness-0 opacity-40'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#eef0ff]">
                          {met ? info.name : 'Undiscovered'}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((h) => (
                            <Heart
                              key={h}
                              className="w-3 h-3"
                              style={{
                                color: h <= hearts ? '#f472b6' : '#474c78',
                                fill: h <= hearts ? '#f472b6' : 'transparent',
                              }}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="text-[11px] text-[#f4b966] mt-0.5">
                        {met ? `${info.role} · ${info.region}` : 'Explore Everfrost to meet'}
                      </div>
                      {met && (
                        <>
                          <p className="text-xs text-[#b5bce0] mt-1.5 leading-relaxed">{info.bio}</p>
                          <div className="text-[11px] text-[#93c5fd] mt-1">
                            Favorite: {info.favoriteGift}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'places' && (
            <div className="space-y-3">
              {regionOrder.map((rId) => {
                const reg = REGIONS[rId];
                const discovered = state.discoveredRegions.includes(rId);
                const envMap: Record<RegionId, string> = {
                  frostfall_village: '/assets/sprites/env_village.png',
                  whispering_woods: '/assets/sprites/env_forest.png',
                  glimmerglass_lake: '/assets/sprites/env_lake.png',
                  snowpeak_mountain: '/assets/sprites/env_mountain.png',
                  old_workshop: '/assets/sprites/env_workshop.png',
                };
                return (
                  <div
                    key={rId}
                    className="flex items-start gap-4 p-4 rounded-lg bg-[#1d2145] border border-[#eef0ff]/10"
                  >
                    <img
                      src={envMap[rId]}
                      alt={reg.name}
                      className={`w-16 h-16 object-contain pixelated rounded-lg bg-[#131630] p-1 border border-[#f4b966]/20 shrink-0 ${
                        discovered ? '' : 'brightness-0 opacity-40'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-semibold text-[#eef0ff]">
                          {discovered ? reg.name : 'Unexplored Region'}
                        </span>
                        <span className="text-xs text-[#f4b966]">
                          {discovered ? reg.subtitle : 'Travel further to discover'}
                        </span>
                      </div>
                      <p className="text-xs text-[#b5bce0] mt-1.5 leading-relaxed">
                        {discovered
                          ? reg.description
                          : 'Follow the paths or secret trails leading out of Frostfall Village.'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'lore' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-xs font-semibold text-[#f4b966] mb-2.5">
                  Chronicles &amp; Letters ({state.discoveredLore.length}/{JOURNAL_LORE.length})
                </h3>
                <div className="space-y-2.5">
                  {JOURNAL_LORE.map((entry) => {
                    const found = state.discoveredLore.includes(entry.id);
                    return (
                      <div
                        key={entry.id}
                        className="p-3.5 rounded-lg bg-[#1d2145] border border-[#eef0ff]/10"
                      >
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-semibold text-[#eef0ff]">
                            {found ? entry.title : 'Unfound Chronicle'}
                          </span>
                          <span className="text-[#a5add4]">
                            {found ? entry.author : REGIONS[entry.region].name}
                          </span>
                        </div>
                        <p className="text-xs text-[#b5bce0] leading-relaxed">
                          {found
                            ? entry.content
                            : 'Inspect mailboxes and carved posts in this region to record this story.'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#f4b966] mb-2.5">
                  Glimmerglass Fish Compendium ({state.caughtFish.length}/{fishList.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {fishList.map((fId) => {
                    const caught = state.caughtFish.includes(fId);
                    const item = ITEMS[fId];
                    return (
                      <div
                        key={fId}
                        className="flex items-center gap-2.5 p-3 rounded-lg bg-[#1d2145] border border-[#eef0ff]/10"
                      >
                        <div className={caught ? '' : 'opacity-25 grayscale'}>
                          <ItemIcon item={item} size={24} />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-[#eef0ff]">
                            {caught ? item.name : '???'}
                          </div>
                          <div className="text-[11px] text-[#a5add4]">
                            {caught ? 'Caught' : 'Fish at Glimmerglass'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
