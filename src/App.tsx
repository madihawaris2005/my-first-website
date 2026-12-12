import { useEffect, useRef, useState } from 'react';
import { CookingMode } from './components/CookingMode';
import { FridgeScanner } from './components/FridgeScanner';
import { Header } from './components/Header';
import { PantryInventory } from './components/PantryInventory';
import { RecipeGallery } from './components/RecipeGallery';
import {
  INITIAL_STARTER_INGREDIENTS,
  STARTER_RECIPES,
  SampleFridgePreset,
} from './data/starterRecipes';
import {
  DietaryTag,
  FridgeAnalysisResponse,
  IdentifiedIngredient,
  IngredientCategory,
  Recipe,
  RecipeGenerationResponse,
} from './types/culinary';
import { resizeImageToBase64, urlToBase64 } from './utils/imageHelper';

const SAVED_RECIPES_STORAGE_KEY = 'crisper_saved_recipes_v1';

export default function App() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fridgeSummary, setFridgeSummary] = useState<string>(
    'Sample preview stocked with brown eggs, baby spinach, vine tomatoes, lemons, cheddar, pesto, scallions, and garlic.'
  );
  const [ingredients, setIngredients] = useState<IdentifiedIngredient[]>(
    INITIAL_STARTER_INGREDIENTS
  );
  const [selectedStaples, setSelectedStaples] = useState<string[]>([
    'Olive Oil',
    'Kosher Salt & Black Pepper',
    'Garlic',
  ]);
  const [recipes, setRecipes] = useState<Recipe[]>(STARTER_RECIPES);
  const [activeDietaryFilters, setActiveDietaryFilters] = useState<
    DietaryTag[]
  >([]);
  const [cravings, setCravings] = useState('');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [savedRecipesMap, setSavedRecipesMap] = useState<
    Record<string, Recipe>
  >(() => {
    try {
      const raw = localStorage.getItem(SAVED_RECIPES_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as Record<string, Recipe>;
      }
    } catch {
      // Ignore storage parse issues
    }
    return {};
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingRecipes, setIsGeneratingRecipes] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cookingRecipe, setCookingRecipe] = useState<Recipe | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        SAVED_RECIPES_STORAGE_KEY,
        JSON.stringify(savedRecipesMap)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [savedRecipesMap]);

  const savedRecipeIds = Object.keys(savedRecipesMap);

  const runFridgeAnalysis = async (
    base64: string,
    mimeType: string,
    nextPreviewUrl: string
  ) => {
    setPreviewUrl(nextPreviewUrl);
    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/analyze-fridge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          pantryStaples: selectedStaples,
          dietaryFilters: activeDietaryFilters,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Could not analyze fridge photo.');
      }

      const data = payload as FridgeAnalysisResponse;
      setFridgeSummary(data.fridgeSummary);
      setIngredients(
        data.ingredients.map((item) => ({
          ...item,
          selected: true,
        }))
      );
      if (data.recipes.length > 0) {
        setRecipes(data.recipes);
        setShowSavedOnly(false);
      }

      const pantrySection = document.getElementById('pantry');
      if (pantrySection) {
        pantrySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to analyze refrigerator photograph.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileSelected = async (file: Blob) => {
    try {
      const encoded = await resizeImageToBase64(file, 1280);
      await runFridgeAnalysis(
        encoded.base64,
        encoded.mimeType,
        encoded.previewUrl
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to read image file.'
      );
    }
  };

  const handleSampleSelect = async (preset: SampleFridgePreset) => {
    try {
      const encoded = await urlToBase64(preset.imageUrl);
      await runFridgeAnalysis(encoded.base64, encoded.mimeType, preset.imageUrl);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to process sample fridge photograph.'
      );
    }
  };

  const handleRefreshRecipes = async () => {
    const activeNames = [
      ...ingredients.filter((i) => i.selected).map((i) => i.name),
      ...selectedStaples,
    ];

    if (activeNames.length === 0) {
      setErrorMessage('Select at least one ingredient to find recipes.');
      return;
    }

    setIsGeneratingRecipes(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ingredients: activeNames,
          dietaryFilters: activeDietaryFilters,
          cravings,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Could not generate recipes.');
      }

      const data = payload as RecipeGenerationResponse;
      if (data.recipes.length > 0) {
        setRecipes(data.recipes);
        setShowSavedOnly(false);
        const recipesEl = document.getElementById('recipes');
        if (recipesEl) {
          recipesEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to generate recipes.'
      );
    } finally {
      setIsGeneratingRecipes(false);
    }
  };

  const handleToggleIngredient = (id: string) => {
    setIngredients((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, selected: !item.selected } : item
      )
    );
  };

  const handleRemoveIngredient = (id: string) => {
    setIngredients((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddIngredient = (name: string, category: IngredientCategory) => {
    const newItem: IdentifiedIngredient = {
      id: `manual-${Date.now()}`,
      name,
      quantity: 'Added',
      category,
      freshnessNote: 'Fresh',
      selected: true,
    };
    setIngredients((prev) => [newItem, ...prev]);
  };

  const handleToggleStaple = (staple: string) => {
    setSelectedStaples((prev) =>
      prev.includes(staple)
        ? prev.filter((s) => s !== staple)
        : [...prev, staple]
    );
  };

  const handleToggleDietaryFilter = (tag: DietaryTag) => {
    setActiveDietaryFilters((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleToggleSaveRecipe = (id: string) => {
    setSavedRecipesMap((prev) => {
      const next = { ...prev };
      if (next[id]) {
        delete next[id];
      } else {
        const found = recipes.find((r) => r.id === id);
        if (found) next[id] = found;
      }
      return next;
    });
  };

  // Combine active scan recipes and any saved recipes when viewing Saved tab
  const galleryRecipes = showSavedOnly
    ? Object.values(savedRecipesMap)
    : recipes;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F7] text-[#141816]">
      <Header
        savedCount={savedRecipeIds.length}
        onUploadClick={() => fileInputRef.current?.click()}
        onSelectSavedFilter={() => {
          setShowSavedOnly(true);
          document
            .getElementById('recipes')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      />

      <main className="flex-1">
        <FridgeScanner
          fileInputRef={fileInputRef}
          previewUrl={previewUrl}
          fridgeSummary={fridgeSummary}
          isAnalyzing={isAnalyzing}
          errorMessage={errorMessage}
          onDismissError={() => setErrorMessage(null)}
          onFileSelected={handleFileSelected}
          onSampleSelect={handleSampleSelect}
        />

        <PantryInventory
          ingredients={ingredients}
          selectedStaples={selectedStaples}
          activeDietaryFilters={activeDietaryFilters}
          cravings={cravings}
          isGeneratingRecipes={isGeneratingRecipes}
          onToggleIngredient={handleToggleIngredient}
          onRemoveIngredient={handleRemoveIngredient}
          onAddIngredient={handleAddIngredient}
          onToggleStaple={handleToggleStaple}
          onCravingsChange={setCravings}
          onRefreshRecipes={handleRefreshRecipes}
        />

        <RecipeGallery
          recipes={galleryRecipes}
          savedRecipeIds={savedRecipeIds}
          activeDietaryFilters={activeDietaryFilters}
          showSavedOnly={showSavedOnly}
          isGeneratingRecipes={isGeneratingRecipes}
          onToggleDietaryFilter={handleToggleDietaryFilter}
          onClearDietaryFilters={() => setActiveDietaryFilters([])}
          onToggleSavedOnly={setShowSavedOnly}
          onToggleSaveRecipe={handleToggleSaveRecipe}
          onStartCooking={(recipe) => setCookingRecipe(recipe)}
          onGenerateFiltered={handleRefreshRecipes}
        />
      </main>

      <footer className="border-t border-[#E2E6E3] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#525D57]">
          <span>Crisper · Smart Fridge Culinary Assistant</span>
          <span>
            Saved recipes stay in your browser for quick weeknight access.
          </span>
        </div>
      </footer>

      {cookingRecipe && (
        <CookingMode
          recipe={cookingRecipe}
          onClose={() => setCookingRecipe(null)}
        />
      )}
    </div>
  );
}
