import React, { useMemo, useState } from 'react';
import { X, Check } from 'lucide-react';
import { WARDROBE_ITEMS } from '../data/items';
import { getCharacterPortraitSrc } from '../game/assets/PixelArtGenerator';
import { GameSaveState } from '../types/game';

interface WardrobeModalProps {
  state: GameSaveState;
  onSelectOrBuy: (itemId: string) => void;
  onClose: () => void;
}

export const WardrobeModal: React.FC<WardrobeModalProps> = ({
  state,
  onSelectOrBuy,
  onClose,
}) => {
  const [slot, setSlot] = useState<'hat' | 'coat' | 'scarf' | 'boots'>('scarf');

  const previewUrl = useMemo(
    () => getCharacterPortraitSrc('player', state.wardrobe),
    [state.wardrobe]
  );

  const items = WARDROBE_ITEMS.filter((w) => w.slot === slot);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0d21]/70 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-2xl bg-[#161936] border border-[#f4b966]/35 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#eef0ff]/10">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-xl font-bold text-[#eef0ff]">
              Wanderer&apos;s Winter Wardrobe
            </h2>
            <span className="text-xs font-mono-tabular text-[#f4b966]">
              {state.starcoins} Starcoins
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Wardrobe"
            className="p-2 rounded-lg text-[#a5add4] hover:text-[#eef0ff] hover:bg-[#252954] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Live Character Preview */}
          <div className="flex flex-col items-center justify-center bg-[#1d2145] border border-[#eef0ff]/10 rounded-xl p-5">
            <img
              src={previewUrl}
              alt="Your Wanderer"
              className="w-32 h-32 pixelated rounded-lg border border-[#f4b966]/35 bg-[#131630] mb-3"
            />
            <div className="text-sm font-semibold text-[#eef0ff]">Your Outfit</div>
            <div className="text-xs text-[#a5add4] mt-1 text-center">
              Changes appear immediately on the map and in portraits.
            </div>
          </div>

          {/* Slot Tabs + Options */}
          <div className="md:col-span-2 flex flex-col gap-4">
            <div className="flex items-center gap-1.5">
              {(['hat', 'coat', 'scarf', 'boots'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setSlot(s)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors ${
                    slot === s
                      ? 'bg-[#f4b966] text-[#161936]'
                      : 'bg-[#1d2145] text-[#c5cbe8] hover:text-[#eef0ff]'
                  }`}
                >
                  {s === 'hat' ? 'Hats' : s === 'coat' ? 'Coats' : s === 'scarf' ? 'Scarves' : 'Boots'}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2.5">
              {items.map((item) => {
                const unlocked = state.unlockedWardrobe.includes(item.id);
                const equipped = state.wardrobe[slot] === item.id;
                const canAfford = state.starcoins >= item.price;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 p-3.5 rounded-lg border ${
                      equipped
                        ? 'bg-[#252954] border-[#f4b966]/60'
                        : 'bg-[#1d2145] border-[#eef0ff]/10'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-8 h-8 rounded-md border border-[#eef0ff]/20 shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${item.primaryColor} 60%, ${item.secondaryColor} 60%)`,
                        }}
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#eef0ff]">{item.name}</div>
                        <div className="text-xs text-[#a5add4] truncate">{item.description}</div>
                      </div>
                    </div>

                    {equipped ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#34d399] shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        Equipped
                      </span>
                    ) : unlocked ? (
                      <button
                        onClick={() => onSelectOrBuy(item.id)}
                        className="px-3.5 py-1.5 rounded-md bg-[#31366b] hover:bg-[#3f4687] text-xs font-semibold text-[#eef0ff] cursor-pointer shrink-0"
                      >
                        Equip
                      </button>
                    ) : (
                      <button
                        disabled={!canAfford}
                        onClick={() => onSelectOrBuy(item.id)}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-semibold font-mono-tabular shrink-0 ${
                          canAfford
                            ? 'bg-[#f4b966] text-[#161936] hover:bg-[#ffe3a8] cursor-pointer'
                            : 'bg-[#252954] text-[#6d74a1] cursor-not-allowed'
                        }`}
                      >
                        Unlock · {item.price}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
