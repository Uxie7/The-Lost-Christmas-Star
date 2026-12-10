import React, { useMemo, useState } from 'react';
import { Gift, Heart, X } from 'lucide-react';
import { DIALOGUES } from '../data/dialogues';
import { ITEMS } from '../data/items';
import { getCharacterPortraitSrc } from '../game/assets/PixelArtGenerator';
import { DialogueChoice, GameSaveState } from '../types/game';
import { ItemIcon } from './ItemIcon';

interface DialogueBoxProps {
  nodeId: string;
  state: GameSaveState;
  onSelectChoice: (choice: DialogueChoice) => void;
  onGiveGift: (npcId: string, itemId: string) => void;
  onClose: () => void;
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({
  nodeId,
  state,
  onSelectChoice,
  onGiveGift,
  onClose,
}) => {
  const [giftMode, setGiftMode] = useState(false);
  const node = DIALOGUES[nodeId];

  const portraitUrl = useMemo(() => {
    if (!node) return '';
    return getCharacterPortraitSrc(node.speakerId, state.wardrobe);
  }, [node, state.wardrobe]);

  if (!node) return null;

  const hearts = state.relationships[node.speakerId] || 0;

  const visibleChoices = node.choices.filter((c) => {
    if (c.requiresItemId && (state.inventory[c.requiresItemId] || 0) <= 0) {
      return false;
    }
    if (c.requiresQuest) {
      const q = state.quests[c.requiresQuest.questId];
      if (!q || q.status !== c.requiresQuest.status) return false;
      if (
        c.requiresQuest.stepIndex !== undefined &&
        q.currentStepIndex !== c.requiresQuest.stepIndex
      ) {
        return false;
      }
    }
    if (
      c.requiresFragmentCount !== undefined &&
      state.collectedFragments.length < c.requiresFragmentCount
    ) {
      return false;
    }
    return true;
  });

  const giftableItems = Object.entries(state.inventory)
    .filter(([id, qty]) => {
      const item = ITEMS[id];
      return qty > 0 && item && (item.category === 'gift' || item.category === 'fish');
    })
    .map(([id, qty]) => ({ item: ITEMS[id], qty }));

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-4 sm:p-6 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-3xl bg-[#161a36]/96 border-2 border-[#c89b54]/85 ring-1 ring-[#f4b966]/25 rounded-xl p-5 shadow-2xl relative">
        <div className="flex flex-col sm:flex-row gap-4 items-start">
          {/* Ornate Framed Portrait matching reference UI Elements */}
          <div className="shrink-0 flex sm:flex-col items-center gap-3 sm:gap-2">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg border-2 border-[#c89b54]/75 bg-[#10142c] flex items-center justify-center p-1.5 overflow-hidden">
              <img
                src={portraitUrl}
                alt={node.speakerName}
                className="w-full h-full object-contain pixelated"
              />
            </div>
            <div className="flex items-center gap-0.5" title={`Friendship: ${hearts}/5`}>
              {[1, 2, 3, 4, 5].map((h) => (
                <Heart
                  key={h}
                  className="w-3.5 h-3.5"
                  style={{
                    color: h <= hearts ? '#f472b6' : '#474c78',
                    fill: h <= hearts ? '#f472b6' : 'transparent',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-display font-bold text-[#f4b966] text-base">
                  {node.speakerName}
                </span>
                <span className="text-[#8d94bd]">·</span>
                <span className="text-xs text-[#b5bce0]">{node.speakerRole}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setGiftMode((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    giftMode
                      ? 'bg-[#f472b6] text-[#161936]'
                      : 'bg-[#232852] text-[#eef0ff] border border-[#c89b54]/30 hover:bg-[#31366b]'
                  }`}
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>Give Gift</span>
                </button>
                <button
                  onClick={onClose}
                  aria-label="Close Dialogue"
                  className="p-1.5 rounded-md text-[#a5add4] hover:text-[#eef0ff] hover:bg-[#252954] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!giftMode ? (
              <>
                <p className="text-sm sm:text-[15px] text-[#eef0ff] leading-relaxed mb-4 pr-4">
                  {node.text}
                </p>

                <div className="flex flex-col gap-2">
                  {visibleChoices.map((choice, idx) => (
                    <button
                      key={idx}
                      onClick={() => onSelectChoice(choice)}
                      className="text-left px-3.5 py-2 rounded-lg bg-[#1e2347] hover:bg-[#2c3266] border border-[#c89b54]/30 hover:border-[#f4b966] text-xs sm:text-sm text-[#eef0ff] transition-colors cursor-pointer"
                    >
                      {choice.label}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div>
                <p className="text-xs text-[#c5cbe8] mb-3">
                  Choose a crafted treat, keepsake, or catch to share with {node.speakerName}:
                </p>
                {giftableItems.length === 0 ? (
                  <p className="text-xs text-[#a5add4] py-3">
                    You have no gifts or fish in your bag right now. Try baking at Mara’s or fishing at Glimmerglass Lake!
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                    {giftableItems.map(({ item, qty }) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          onGiveGift(node.speakerId, item.id);
                          setGiftMode(false);
                        }}
                        className="flex items-center gap-2.5 p-2 rounded-lg bg-[#1e2347] hover:bg-[#2c3266] border border-[#c89b54]/30 text-left cursor-pointer"
                      >
                        <ItemIcon item={item} size={24} />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-[#eef0ff] truncate">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-[#a5add4] font-mono-tabular">
                            Owned: {qty}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <span
          aria-hidden="true"
          className="absolute bottom-3 right-4 text-[#f4b966] text-xs select-none"
        >
          ▼
        </span>
      </div>
    </div>
  );
};
