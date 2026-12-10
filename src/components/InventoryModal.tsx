import React, { useState } from 'react';
import { X, ShoppingBag, Hammer, Backpack } from 'lucide-react';
import { CRAFTING_RECIPES, ITEMS, SHOP_ITEM_IDS } from '../data/items';
import { GameSaveState, ItemCategory } from '../types/game';
import { ItemIcon } from './ItemIcon';

interface InventoryModalProps {
  initialTab?: 'bag' | 'shop' | 'craft';
  state: GameSaveState;
  onBuy: (itemId: string) => void;
  onSell: (itemId: string) => void;
  onCraft: (recipeId: string) => void;
  onClose: () => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  initialTab = 'bag',
  state,
  onBuy,
  onSell,
  onCraft,
  onClose,
}) => {
  const [tab, setTab] = useState<'bag' | 'shop' | 'craft'>(initialTab);
  const [catFilter, setCatFilter] = useState<'all' | ItemCategory>('all');

  const bagItems = Object.entries(state.inventory)
    .filter(([id, qty]) => qty > 0 && ITEMS[id])
    .map(([id, qty]) => ({ item: ITEMS[id], qty }))
    .filter(({ item }) => catFilter === 'all' || item.category === catFilter);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0d21]/70 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-3xl bg-[#161936] border border-[#f4b966]/35 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#eef0ff]/10">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-xl font-bold text-[#eef0ff]">
              Traveler&apos;s Satchel &amp; Market
            </h2>
            <span className="text-xs font-mono-tabular text-[#f4b966] font-semibold">
              {state.starcoins} Starcoins
            </span>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Satchel"
            className="p-2 rounded-lg text-[#a5add4] hover:text-[#eef0ff] hover:bg-[#252954] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Tabs */}
        <div className="flex items-center gap-2 px-6 py-3 bg-[#12142d] border-b border-[#eef0ff]/10">
          {[
            { id: 'bag' as const, label: 'Inventory', Icon: Backpack },
            { id: 'shop' as const, label: "Mara's Shop", Icon: ShoppingBag },
            { id: 'craft' as const, label: 'Crafting Bench', Icon: Hammer },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === id
                  ? 'bg-[#f4b966] text-[#161936]'
                  : 'text-[#c5cbe8] hover:text-[#eef0ff] hover:bg-[#252954]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {tab === 'bag' && (
            <div>
              <div className="flex flex-wrap items-center gap-1.5 mb-4">
                {(
                  [
                    ['all', 'All'],
                    ['quest', 'Wishes & Keys'],
                    ['ingredient', 'Ingredients'],
                    ['gift', 'Gifts'],
                    ['fish', 'Fish'],
                    ['keepsake', 'Keepsakes'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setCatFilter(key)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                      catFilter === key
                        ? 'bg-[#2e3366] text-[#f4b966] border border-[#f4b966]/40'
                        : 'bg-[#1e2247] text-[#a5add4] hover:text-[#eef0ff]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {bagItems.length === 0 ? (
                <div className="text-center py-10 text-sm text-[#a5add4]">
                  No items in this category yet. Explore chests, fish at Glimmerglass, or browse Mara&apos;s Shop!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {bagItems.map(({ item, qty }) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 p-3.5 rounded-lg bg-[#1d2145] border border-[#eef0ff]/10"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="p-2 rounded-lg bg-[#131630] shrink-0">
                          <ItemIcon item={item} size={26} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#eef0ff] truncate">
                              {item.name}
                            </span>
                            <span className="text-xs font-mono-tabular text-[#f4b966]">
                              x{qty}
                            </span>
                          </div>
                          <p className="text-xs text-[#a5add4] mt-1 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      {item.category !== 'quest' && item.value > 0 && (
                        <button
                          onClick={() => onSell(item.id)}
                          className="shrink-0 px-2.5 py-1.5 rounded-md bg-[#282d5c] hover:bg-[#353b75] text-[11px] font-medium text-[#f4b966] cursor-pointer whitespace-nowrap"
                        >
                          Sell +{Math.max(5, Math.floor(item.value * 0.7))}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'shop' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SHOP_ITEM_IDS.map((id) => {
                const item = ITEMS[id];
                const canAfford = state.starcoins >= item.value;
                const owned = state.inventory[id] || 0;
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#1d2145] border border-[#eef0ff]/10"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="p-2 rounded-lg bg-[#131630] shrink-0">
                        <ItemIcon item={item} size={26} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#eef0ff]">{item.name}</div>
                        <div className="text-[11px] text-[#a5add4] mt-0.5">
                          In Bag: <span className="font-mono-tabular text-[#eef0ff]">{owned}</span>
                        </div>
                        <p className="text-xs text-[#b5bce0] mt-1 line-clamp-2">{item.description}</p>
                      </div>
                    </div>

                    <button
                      disabled={!canAfford}
                      onClick={() => onBuy(id)}
                      className={`shrink-0 px-3 py-2 rounded-lg text-xs font-semibold font-mono-tabular whitespace-nowrap transition-colors ${
                        canAfford
                          ? 'bg-[#f4b966] text-[#161936] hover:bg-[#ffe3a8] cursor-pointer'
                          : 'bg-[#252954] text-[#6d74a1] cursor-not-allowed'
                      }`}
                    >
                      Buy · {item.value}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'craft' && (
            <div className="grid grid-cols-1 gap-3">
              {CRAFTING_RECIPES.map((recipe) => {
                const result = ITEMS[recipe.resultItemId];
                const canCraft = recipe.ingredients.every(
                  (ing) => (state.inventory[ing.itemId] || 0) >= ing.quantity
                );
                return (
                  <div
                    key={recipe.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-[#1d2145] border border-[#eef0ff]/10"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-lg bg-[#131630] shrink-0">
                        <ItemIcon item={result} size={28} />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-[#eef0ff]">{result.name}</div>
                        <p className="text-xs text-[#b5bce0] mt-0.5">{recipe.description}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs">
                          {recipe.ingredients.map((ing) => {
                            const ingItem = ITEMS[ing.itemId];
                            const have = state.inventory[ing.itemId] || 0;
                            const ok = have >= ing.quantity;
                            return (
                              <span
                                key={ing.itemId}
                                className={`font-mono-tabular ${ok ? 'text-[#34d399]' : 'text-[#fda4af]'}`}
                              >
                                {ingItem.name}: {have}/{ing.quantity}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <button
                      disabled={!canCraft}
                      onClick={() => onCraft(recipe.id)}
                      className={`shrink-0 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                        canCraft
                          ? 'bg-[#f4b966] text-[#161936] hover:bg-[#ffe3a8] cursor-pointer'
                          : 'bg-[#252954] text-[#6d74a1] cursor-not-allowed'
                      }`}
                    >
                      Craft {result.name}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
