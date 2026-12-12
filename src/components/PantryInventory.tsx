import React, { useState } from 'react';
import { Check, Plus, RefreshCw, SlidersHorizontal, Trash2 } from 'lucide-react';
import { COMMON_PANTRY_STAPLES } from '../data/starterRecipes';
import {
  DietaryTag,
  INGREDIENT_CATEGORIES,
  IdentifiedIngredient,
  IngredientCategory,
} from '../types/culinary';

interface PantryInventoryProps {
  ingredients: IdentifiedIngredient[];
  selectedStaples: string[];
  activeDietaryFilters: DietaryTag[];
  cravings: string;
  isGeneratingRecipes: boolean;
  onToggleIngredient: (id: string) => void;
  onRemoveIngredient: (id: string) => void;
  onAddIngredient: (name: string, category: IngredientCategory) => void;
  onToggleStaple: (staple: string) => void;
  onCravingsChange: (value: string) => void;
  onRefreshRecipes: () => void;
}

export const PantryInventory: React.FC<PantryInventoryProps> = ({
  ingredients,
  selectedStaples,
  activeDietaryFilters,
  cravings,
  isGeneratingRecipes,
  onToggleIngredient,
  onRemoveIngredient,
  onAddIngredient,
  onToggleStaple,
  onCravingsChange,
  onRefreshRecipes,
}) => {
  const [activeCategory, setActiveCategory] = useState<'All' | IngredientCategory>(
    'All'
  );
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] =
    useState<IngredientCategory>('Produce');

  const selectedCount = ingredients.filter((i) => i.selected).length;

  const visibleIngredients =
    activeCategory === 'All'
      ? ingredients
      : ingredients.filter((i) => i.category === activeCategory);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newItemName.trim();
    if (!trimmed) return;
    onAddIngredient(trimmed, newItemCategory);
    setNewItemName('');
  };

  return (
    <section
      id="pantry"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-[#E2E6E3]"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141816] tracking-tight">
            01. Identified Fridge Inventory
          </h2>
          <p className="text-sm text-[#525D57] mt-1 tabular-nums">
            {selectedCount} of {ingredients.length} fridge items selected ·{' '}
            {selectedStaples.length} pantry staples active
          </p>
        </div>

        <form
          onSubmit={handleAddSubmit}
          className="flex flex-wrap sm:flex-nowrap items-center gap-2"
        >
          <input
            type="text"
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            placeholder="Add extra item (e.g., Tofu, Avocado)"
            aria-label="Add extra ingredient"
            className="min-h-[42px] w-full sm:w-60 px-3.5 py-2 rounded-lg border border-[#D7DDD9] bg-white text-sm text-[#141816] placeholder:text-[#525D57]/70 focus:outline-none focus:ring-2 focus:ring-[#1B6B4A]"
          />
          <select
            value={newItemCategory}
            onChange={(e) =>
              setNewItemCategory(e.target.value as IngredientCategory)
            }
            aria-label="Ingredient category"
            className="min-h-[42px] px-3 py-2 rounded-lg border border-[#D7DDD9] bg-white text-sm text-[#141816] focus:outline-none focus:ring-2 focus:ring-[#1B6B4A]"
          >
            {INGREDIENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="min-h-[42px] px-4 py-2 inline-flex items-center gap-1.5 rounded-lg border border-[#D7DDD9] bg-white hover:bg-[#EFF2F0] text-sm font-medium text-[#141816] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </form>
      </div>

      <div
        role="tablist"
        aria-label="Filter ingredients by category"
        className="flex flex-wrap items-center gap-1.5 mb-5"
      >
        <button
          type="button"
          onClick={() => setActiveCategory('All')}
          className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeCategory === 'All'
              ? 'bg-[#141816] text-white'
              : 'bg-[#EFF2F0] text-[#525D57] hover:text-[#141816]'
          }`}
        >
          All ({ingredients.length})
        </button>
        {INGREDIENT_CATEGORIES.map((cat) => {
          const count = ingredients.filter((i) => i.category === cat).length;
          if (count === 0) return null;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#141816] text-white'
                  : 'bg-[#EFF2F0] text-[#525D57] hover:text-[#141816]'
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {visibleIngredients.length === 0 ? (
        <div className="rounded-xl border border-[#E2E6E3] bg-white p-8 text-center">
          <p className="text-sm text-[#525D57]">
            No ingredients in this category yet. Upload a fridge photo or add an
            item above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {visibleIngredients.map((item) => (
            <div
              key={item.id}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 transition-colors ${
                item.selected
                  ? 'border-[#1B6B4A]/40 bg-white'
                  : 'border-[#E2E6E3] bg-[#EFF2F0]/50 opacity-75'
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleIngredient(item.id)}
                className="flex items-start gap-3 text-left min-w-0 flex-1 cursor-pointer focus-visible:outline-none"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                    item.selected
                      ? 'bg-[#1B6B4A] border-[#1B6B4A] text-white'
                      : 'bg-white border-[#D7DDD9] text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#141816] truncate">
                    {item.name}
                  </div>
                  <div className="text-xs text-[#525D57] truncate">
                    <span>{item.quantity}</span>
                    <span aria-hidden="true"> · </span>
                    <span
                      className={
                        item.freshnessNote === 'Use soon'
                          ? 'text-[#B45309] font-medium'
                          : ''
                      }
                    >
                      {item.freshnessNote}
                    </span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onRemoveIngredient(item.id)}
                aria-label={`Remove ${item.name}`}
                className="p-2 text-[#525D57] hover:text-[#DC2626] rounded-lg hover:bg-[#EFF2F0] transition-colors shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 pt-6 border-t border-[#E2E6E3] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex-1">
          <p className="text-xs font-medium text-[#525D57] mb-2.5">
            Include pantry staples on hand:
          </p>
          <div className="flex flex-wrap gap-2">
            {COMMON_PANTRY_STAPLES.map((staple) => {
              const active = selectedStaples.includes(staple);
              return (
                <button
                  key={staple}
                  type="button"
                  onClick={() => onToggleStaple(staple)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#1B6B4A] bg-[#1B6B4A]/10 text-[#145339]'
                      : 'border-[#D7DDD9] bg-white text-[#525D57] hover:text-[#141816]'
                  }`}
                >
                  <span>{active ? 'Included:' : '+'}</span>
                  <span>{staple}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <div className="relative">
            <SlidersHorizontal className="w-4 h-4 text-[#525D57] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={cravings}
              onChange={(e) => onCravingsChange(e.target.value)}
              placeholder="Mood or craving (optional)"
              aria-label="Mood or craving note"
              className="min-h-[44px] w-full sm:w-60 pl-9 pr-3 py-2 rounded-lg border border-[#D7DDD9] bg-white text-sm text-[#141816] placeholder:text-[#525D57]/70 focus:outline-none focus:ring-2 focus:ring-[#1B6B4A]"
            />
          </div>
          <button
            type="button"
            disabled={isGeneratingRecipes || selectedCount === 0}
            onClick={onRefreshRecipes}
            className="min-h-[44px] px-5 py-2.5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#141816] hover:bg-[#272D2A] disabled:opacity-50 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 ${isGeneratingRecipes ? 'animate-spin' : ''}`}
            />
            <span>
              {isGeneratingRecipes
                ? 'Tailoring Recipes...'
                : activeDietaryFilters.length > 0
                ? 'Generate Filtered Recipes'
                : 'Generate Fresh Recipes'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
