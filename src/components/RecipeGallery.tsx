import React, { useState } from 'react';
import {
  Bookmark,
  ChefHat,
  Clock,
  Play,
  Search,
  Utensils,
  X,
} from 'lucide-react';
import { DIETARY_FILTERS, DietaryTag, Recipe } from '../types/culinary';

interface RecipeGalleryProps {
  recipes: Recipe[];
  savedRecipeIds: string[];
  activeDietaryFilters: DietaryTag[];
  showSavedOnly: boolean;
  isGeneratingRecipes: boolean;
  onToggleDietaryFilter: (tag: DietaryTag) => void;
  onClearDietaryFilters: () => void;
  onToggleSavedOnly: (val: boolean) => void;
  onToggleSaveRecipe: (id: string) => void;
  onStartCooking: (recipe: Recipe) => void;
  onGenerateFiltered: () => void;
}

const CulinaryPlateGraphic: React.FC<{ title: string; cuisine: string }> = ({
  title,
  cuisine,
}) => (
  <div className="w-full h-full bg-[#EFF2F0] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
    <svg
      viewBox="0 0 120 120"
      className="w-20 h-20 text-[#1B6B4A]/25 mb-2"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="46" stroke="currentColor" strokeWidth="1.5" />
      <circle
        cx="60"
        cy="60"
        r="34"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <path
        d="M44 76C54 60 66 50 78 44C72 58 62 68 44 76Z"
        stroke="#1B6B4A"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
    </svg>
    <span className="text-xs font-medium text-[#525D57]">{cuisine}</span>
    <span className="font-display text-sm font-medium text-[#141816] mt-0.5 line-clamp-1 max-w-[220px]">
      {title}
    </span>
  </div>
);

export const RecipeGallery: React.FC<RecipeGalleryProps> = ({
  recipes,
  savedRecipeIds,
  activeDietaryFilters,
  showSavedOnly,
  isGeneratingRecipes,
  onToggleDietaryFilter,
  onClearDietaryFilters,
  onToggleSavedOnly,
  onToggleSaveRecipe,
  onStartCooking,
  onGenerateFiltered,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [detailRecipe, setDetailRecipe] = useState<Recipe | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const filteredRecipes = recipes.filter((recipe) => {
    if (showSavedOnly && !savedRecipeIds.includes(recipe.id)) {
      return false;
    }

    if (activeDietaryFilters.length > 0) {
      const matchesAll = activeDietaryFilters.every((filter) => {
        if (filter === 'Quick') {
          return (
            recipe.dietaryTags.includes('Quick') || recipe.totalMinutes <= 25
          );
        }
        return recipe.dietaryTags.includes(filter);
      });
      if (!matchesAll) return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const inTitle = recipe.title.toLowerCase().includes(q);
      const inCuisine = recipe.cuisine.toLowerCase().includes(q);
      const inIngredients = recipe.ingredients.some((i) =>
        i.name.toLowerCase().includes(q)
      );
      if (!inTitle && !inCuisine && !inIngredients) return false;
    }

    return true;
  });

  return (
    <section
      id="recipes"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#E2E6E3]"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141816] tracking-tight">
            02. Matching Recipes
          </h2>
          <p className="text-sm text-[#525D57] mt-1 tabular-nums">
            Showing {filteredRecipes.length} of {recipes.length} recipes tailored
            to your ingredients
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-[#525D57] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dish or ingredient..."
              aria-label="Search recipes"
              className="min-h-[42px] w-full sm:w-64 pl-9 pr-3 py-2 rounded-lg border border-[#D7DDD9] bg-white text-sm text-[#141816] placeholder:text-[#525D57]/70 focus:outline-none focus:ring-2 focus:ring-[#1B6B4A]"
            />
          </div>

          <div className="flex items-center p-1 rounded-lg bg-[#EFF2F0]">
            <button
              type="button"
              onClick={() => onToggleSavedOnly(false)}
              className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !showSavedOnly
                  ? 'bg-white text-[#141816] shadow-xs'
                  : 'text-[#525D57] hover:text-[#141816]'
              }`}
            >
              All Recipes
            </button>
            <button
              type="button"
              onClick={() => onToggleSavedOnly(true)}
              className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showSavedOnly
                  ? 'bg-white text-[#141816] shadow-xs'
                  : 'text-[#525D57] hover:text-[#141816]'
              }`}
            >
              Saved ({savedRecipeIds.length})
            </button>
          </div>
        </div>
      </div>

      <div
        role="group"
        aria-label="Dietary filters"
        className="flex flex-wrap items-center gap-2 mb-8"
      >
        <button
          type="button"
          onClick={onClearDietaryFilters}
          className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeDietaryFilters.length === 0
              ? 'bg-[#1B6B4A] text-white'
              : 'border border-[#D7DDD9] bg-white text-[#525D57] hover:text-[#141816]'
          }`}
        >
          All Diets
        </button>

        {DIETARY_FILTERS.map((tag) => {
          const active = activeDietaryFilters.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              onClick={() => onToggleDietaryFilter(tag)}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#1B6B4A] text-white'
                  : 'border border-[#D7DDD9] bg-white text-[#525D57] hover:text-[#141816]'
              }`}
            >
              {tag === 'Quick' ? 'Quick (25 min or less)' : tag}
            </button>
          );
        })}
      </div>

      {filteredRecipes.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E6E3] bg-white p-10 text-center">
          <Utensils className="w-8 h-8 mx-auto mb-3 text-[#525D57]" />
          <h3 className="font-display text-xl font-semibold text-[#141816] mb-1.5">
            No recipes match this combination
          </h3>
          <p className="text-sm text-[#525D57] max-w-md mx-auto mb-5">
            {showSavedOnly
              ? 'Bookmark any recipe card to keep it handy here for weeknight cooking.'
              : 'Ask Crisper to compose fresh recipes around your current dietary filters and fridge ingredients.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {!showSavedOnly && (
              <button
                type="button"
                disabled={isGeneratingRecipes}
                onClick={onGenerateFiltered}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#1B6B4A] hover:bg-[#145339] disabled:opacity-50 text-white text-sm font-medium cursor-pointer"
              >
                {isGeneratingRecipes
                  ? 'Generating Matching Recipes...'
                  : 'Create Recipes for These Filters'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onClearDietaryFilters();
                onToggleSavedOnly(false);
                setSearchQuery('');
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#D7DDD9] bg-white hover:bg-[#EFF2F0] text-sm font-medium text-[#141816] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecipes.map((recipe) => {
            const onHandCount = recipe.ingredients.filter(
              (i) => i.inFridge
            ).length;
            const missingItems = recipe.ingredients.filter((i) => !i.inFridge);
            const isSaved = savedRecipeIds.includes(recipe.id);
            const showPhoto = Boolean(recipe.imageUrl && !brokenImages[recipe.id]);

            return (
              <article
                key={recipe.id}
                className="flex flex-col rounded-2xl border border-[#E2E6E3] bg-white overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] w-full bg-[#EFF2F0] overflow-hidden border-b border-[#E2E6E3]">
                  {showPhoto ? (
                    <img
                      src={recipe.imageUrl}
                      alt={recipe.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({
                          ...prev,
                          [recipe.id]: true,
                        }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <CulinaryPlateGraphic
                      title={recipe.title}
                      cuisine={recipe.cuisine}
                    />
                  )}
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#525D57] tabular-nums mb-2">
                    <span>
                      {recipe.totalMinutes} min · Serves {recipe.servings} ·{' '}
                      {onHandCount}/{recipe.ingredients.length} on hand
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSaveRecipe(recipe.id)}
                      aria-label={
                        isSaved
                          ? `Remove ${recipe.title} from saved`
                          : `Save ${recipe.title}`
                      }
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isSaved
                          ? 'text-[#1B6B4A] bg-[#1B6B4A]/10'
                          : 'text-[#525D57] hover:text-[#141816] hover:bg-[#EFF2F0]'
                      }`}
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={isSaved ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  <h3 className="font-display text-xl font-semibold text-[#141816] leading-snug mb-2 line-clamp-2">
                    {recipe.title}
                  </h3>

                  <p className="text-sm text-[#525D57] leading-relaxed line-clamp-2 mb-3">
                    {recipe.subtitle}
                  </p>

                  {recipe.dietaryTags.length > 0 && (
                    <p className="text-xs font-medium text-[#1B6B4A] mb-4">
                      {recipe.dietaryTags.join(' · ')}
                    </p>
                  )}

                  <div className="mt-auto pt-4 border-t border-[#E2E6E3]">
                    <p className="text-xs text-[#525D57] mb-4 line-clamp-1">
                      {missingItems.length === 0 ? (
                        <span className="text-[#145339] font-medium">
                          All ingredients detected in your fridge
                        </span>
                      ) : (
                        <span>
                          Need: {missingItems.map((m) => m.name).join(', ')}
                        </span>
                      )}
                    </p>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onStartCooking(recipe)}
                        className="min-h-[42px] flex-1 px-4 py-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B6B4A] hover:bg-[#145339] text-white text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Start Cooking</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDetailRecipe(recipe)}
                        className="min-h-[42px] px-4 py-2 rounded-xl border border-[#D7DDD9] bg-white hover:bg-[#EFF2F0] text-sm font-medium text-[#141816] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {detailRecipe && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={detailRecipe.title}
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl max-h-[90vh] rounded-2xl bg-white border border-[#E2E6E3] flex flex-col overflow-hidden">
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E2E6E3]">
              <div>
                <p className="text-xs font-medium text-[#525D57] tabular-nums mb-1">
                  {detailRecipe.cuisine} · {detailRecipe.totalMinutes} min ·
                  Serves {detailRecipe.servings} · {detailRecipe.caloriesEstimate}{' '}
                  kcal · {detailRecipe.proteinGrams}g protein
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#141816]">
                  {detailRecipe.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailRecipe(null)}
                aria-label="Close recipe details"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-[#EFF2F0] text-[#525D57] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-5 space-y-6">
              <p className="text-sm text-[#525D57] leading-relaxed">
                {detailRecipe.subtitle}
              </p>

              <div>
                <h4 className="text-sm font-semibold text-[#141816] mb-3">
                  Ingredients
                </h4>
                <ul className="divide-y divide-[#E2E6E3] border border-[#E2E6E3] rounded-xl bg-[#F7F8F7]/60">
                  {detailRecipe.ingredients.map((ing, idx) => (
                    <li
                      key={`${ing.name}-${idx}`}
                      className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm"
                    >
                      <div>
                        <span className="font-medium text-[#141816]">
                          {ing.name}
                        </span>
                        <span className="text-[#525D57]"> · {ing.amount}</span>
                        {ing.substitution && !ing.inFridge && (
                          <div className="text-xs text-[#525D57] mt-0.5">
                            Swap: {ing.substitution}
                          </div>
                        )}
                      </div>
                      <span
                        className={`text-xs font-medium shrink-0 ${
                          ing.inFridge ? 'text-[#1B6B4A]' : 'text-[#B45309]'
                        }`}
                      >
                        {ing.inFridge ? 'On hand' : 'Missing'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-[#141816] mb-3">
                  Preparation Steps ({detailRecipe.steps.length})
                </h4>
                <ol className="space-y-3">
                  {detailRecipe.steps.map((step) => (
                    <li
                      key={step.stepNumber}
                      className="p-3.5 rounded-xl border border-[#E2E6E3] bg-white"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-sm font-semibold text-[#141816]">
                          {step.stepNumber}. {step.title}
                        </span>
                        {step.durationMinutes && (
                          <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-[#525D57]">
                            <Clock className="w-3.5 h-3.5" />
                            {step.durationMinutes} min
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#525D57] leading-relaxed">
                        {step.instruction}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="p-4 rounded-xl bg-[#EFF2F0] text-sm text-[#141816]">
                <span className="font-semibold">Chef note: </span>
                <span className="text-[#525D57]">{detailRecipe.chefNote}</span>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#E2E6E3] flex items-center justify-between gap-4 bg-[#F7F8F7]">
              <button
                type="button"
                onClick={() => setDetailRecipe(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D7DDD9] bg-white hover:bg-[#EFF2F0] text-sm font-medium text-[#141816] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = detailRecipe;
                  setDetailRecipe(null);
                  onStartCooking(chosen);
                }}
                className="min-h-[44px] px-5 py-2 inline-flex items-center gap-2 rounded-xl bg-[#1B6B4A] hover:bg-[#145339] text-white text-sm font-medium cursor-pointer"
              >
                <ChefHat className="w-4 h-4" />
                <span>Launch Cooking Mode</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
