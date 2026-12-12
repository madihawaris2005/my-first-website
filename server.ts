import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '15mb' }));

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const RECIPE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    title: { type: Type.STRING },
    subtitle: { type: Type.STRING },
    cuisine: { type: Type.STRING },
    prepMinutes: { type: Type.INTEGER },
    cookMinutes: { type: Type.INTEGER },
    totalMinutes: { type: Type.INTEGER },
    servings: { type: Type.INTEGER },
    difficulty: {
      type: Type.STRING,
      description: 'Must be one of: Easy, Moderate, Weekend',
    },
    dietaryTags: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
        description:
          'Allowed values: Vegetarian, Vegan, Gluten-Free, Dairy-Free, High-Protein, Quick',
      },
    },
    caloriesEstimate: { type: Type.INTEGER },
    proteinGrams: { type: Type.INTEGER },
    chefNote: { type: Type.STRING },
    ingredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          amount: { type: Type.STRING },
          inFridge: { type: Type.BOOLEAN },
          substitution: { type: Type.STRING },
        },
        required: ['name', 'amount', 'inFridge'],
      },
    },
    steps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stepNumber: { type: Type.INTEGER },
          title: { type: Type.STRING },
          instruction: {
            type: Type.STRING,
            description:
              'Clear, actionable culinary step written for large-text hands-free reading while cooking.',
          },
          durationMinutes: {
            type: Type.INTEGER,
            description:
              'Optional timer duration in whole minutes when a step involves simmering, baking, boiling, or resting.',
          },
          tip: { type: Type.STRING },
        },
        required: ['stepNumber', 'title', 'instruction'],
      },
    },
  },
  required: [
    'id',
    'title',
    'subtitle',
    'cuisine',
    'prepMinutes',
    'cookMinutes',
    'totalMinutes',
    'servings',
    'difficulty',
    'dietaryTags',
    'caloriesEstimate',
    'proteinGrams',
    'ingredients',
    'steps',
    'chefNote',
  ],
};

function sanitizeDietaryTags(tags: unknown): string[] {
  const allowed = new Set([
    'Vegetarian',
    'Vegan',
    'Gluten-Free',
    'Dairy-Free',
    'High-Protein',
    'Quick',
  ]);
  if (!Array.isArray(tags)) return [];
  return tags.filter((t): t is string => typeof t === 'string' && allowed.has(t));
}

function sanitizeDifficulty(val: unknown): 'Easy' | 'Moderate' | 'Weekend' {
  if (val === 'Moderate' || val === 'Weekend') return val;
  return 'Easy';
}

function sanitizeCategory(
  val: unknown
):
  | 'Produce'
  | 'Dairy & Eggs'
  | 'Protein'
  | 'Pantry & Condiments'
  | 'Herbs & Aromatics'
  | 'Bakery & Grains' {
  const allowed = new Set([
    'Produce',
    'Dairy & Eggs',
    'Protein',
    'Pantry & Condiments',
    'Herbs & Aromatics',
    'Bakery & Grains',
  ]);
  if (typeof val === 'string' && allowed.has(val)) {
    return val as
      | 'Produce'
      | 'Dairy & Eggs'
      | 'Protein'
      | 'Pantry & Condiments'
      | 'Herbs & Aromatics'
      | 'Bakery & Grains';
  }
  return 'Produce';
}

function sanitizeFreshness(val: unknown): 'Fresh' | 'Use soon' | 'Staple' {
  if (val === 'Use soon' || val === 'Staple') return val;
  return 'Fresh';
}

function normalizeRecipes(rawRecipes: unknown[]): unknown[] {
  if (!Array.isArray(rawRecipes)) return [];
  return rawRecipes.map((r: any, idx: number) => ({
    id: typeof r?.id === 'string' && r.id ? r.id : `recipe-${Date.now()}-${idx}`,
    title: String(r?.title || 'Chef Skillet Special'),
    subtitle: String(r?.subtitle || 'Prepared from your visible fridge ingredients.'),
    cuisine: String(r?.cuisine || 'Modern Home'),
    prepMinutes: Number(r?.prepMinutes) || 10,
    cookMinutes: Number(r?.cookMinutes) || 15,
    totalMinutes:
      Number(r?.totalMinutes) || (Number(r?.prepMinutes) || 10) + (Number(r?.cookMinutes) || 15),
    servings: Number(r?.servings) || 2,
    difficulty: sanitizeDifficulty(r?.difficulty),
    dietaryTags: sanitizeDietaryTags(r?.dietaryTags),
    caloriesEstimate: Number(r?.caloriesEstimate) || 420,
    proteinGrams: Number(r?.proteinGrams) || 18,
    chefNote: String(
      r?.chefNote || 'Taste and adjust seasoning right before serving.'
    ),
    ingredients: Array.isArray(r?.ingredients)
      ? r.ingredients.map((ing: any) => ({
          name: String(ing?.name || 'Ingredient'),
          amount: String(ing?.amount || 'To taste'),
          inFridge: Boolean(ing?.inFridge),
          ...(ing?.substitution ? { substitution: String(ing.substitution) } : {}),
        }))
      : [],
    steps: Array.isArray(r?.steps)
      ? r.steps.map((s: any, sIdx: number) => ({
          stepNumber: Number(s?.stepNumber) || sIdx + 1,
          title: String(s?.title || `Step ${sIdx + 1}`),
          instruction: String(s?.instruction || ''),
          ...(typeof s?.durationMinutes === 'number' && s.durationMinutes > 0
            ? { durationMinutes: Math.round(s.durationMinutes) }
            : {}),
          ...(s?.tip ? { tip: String(s.tip) } : {}),
        }))
      : [],
  }));
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('400')) {
    return {
      status: 400,
      message:
        'Your Gemini API key appears invalid. Please verify it in the Settings > Secrets panel.',
    };
  }
  if (rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('403')) {
    return {
      status: 403,
      message:
        'Permission denied by the Gemini API. Please check your API key in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      message:
        'Rate limit or quota reached for the Gemini API. Please wait a moment or check your key in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, message: rawMessage };
  }
  return {
    status: 500,
    message: rawMessage || 'Unexpected error communicating with Gemini.',
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/analyze-fridge', async (req, res) => {
  try {
    const { imageBase64, mimeType, pantryStaples = [], dietaryFilters = [] } = req.body ?? {};

    if (typeof imageBase64 !== 'string' || !imageBase64.trim()) {
      res.status(400).json({ error: 'Please upload a valid fridge photograph.' });
      return;
    }

    const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    const safeMimeType =
      typeof mimeType === 'string' && mimeType.startsWith('image/')
        ? mimeType
        : 'image/jpeg';

    const ai = getAiClient();

    const staplesText =
      Array.isArray(pantryStaples) && pantryStaples.length > 0
        ? `Assume the user also has these pantry staples on hand: ${pantryStaples.join(', ')}.`
        : 'Assume standard basics like salt, black pepper, and water are on hand.';

    const dietaryText =
      Array.isArray(dietaryFilters) && dietaryFilters.length > 0
        ? `Prioritize recipes matching these dietary preferences: ${dietaryFilters.join(', ')}.`
        : 'Include a thoughtful mix of omnivore, vegetarian, vegan/dairy-free, gluten-free, high-protein, and quick (<25 min) recipes so the user can filter easily.';

    const promptText = `Inspect this refrigerator photo carefully and identify every clearly visible food ingredient, condiment, herb, dairy item, produce, or protein. Do not invent hidden items that are not visible in the photo.

${staplesText}
${dietaryText}

Return:
1. A crisp 1-sentence editorial summary of what is inside the fridge.
2. All identified visible ingredients with realistic estimated quantities (e.g., "6 visible", "1 bunch", "1 jar"), category, and freshnessNote ("Fresh", "Use soon" for delicate greens/herbs/ripe produce, or "Staple" for jars/condiments).
3. Exactly 6 realistic, delicious, well-structured recipes built primarily from the detected ingredients. For every ingredient in each recipe, accurately set inFridge=true if it was visible in the fridge photo or in the provided pantry staples, and inFridge=false if the user would need to grab it (and provide a practical substitution if possible).
4. Write each cooking step for a large-text kitchen counter display: concise, vivid, direct, with durationMinutes set on steps that require timed cooking (e.g., simmering, boiling, roasting, resting).`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: safeMimeType,
              data: cleanBase64,
            },
          },
          { text: promptText },
        ],
      },
      config: {
        systemInstruction:
          'You are an observant, pragmatic culinary chef and kitchen organizer. Extract only genuinely visible ingredients from refrigerator photos and design practical, appetizing home recipes with crisp step-by-step instructions.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fridgeSummary: { type: Type.STRING },
            ingredients: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  quantity: { type: Type.STRING },
                  category: {
                    type: Type.STRING,
                    description:
                      'One of: Produce, Dairy & Eggs, Protein, Pantry & Condiments, Herbs & Aromatics, Bakery & Grains',
                  },
                  freshnessNote: {
                    type: Type.STRING,
                    description: 'One of: Fresh, Use soon, Staple',
                  },
                },
                required: ['id', 'name', 'quantity', 'category', 'freshnessNote'],
              },
            },
            recipes: {
              type: Type.ARRAY,
              items: RECIPE_SCHEMA,
            },
          },
          required: ['fridgeSummary', 'ingredients', 'recipes'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());

    const ingredients = Array.isArray(parsed.ingredients)
      ? parsed.ingredients.map((item: any, idx: number) => ({
          id: typeof item?.id === 'string' && item.id ? item.id : `ing-${Date.now()}-${idx}`,
          name: String(item?.name || 'Unknown Item'),
          quantity: String(item?.quantity || '1 unit'),
          category: sanitizeCategory(item?.category),
          freshnessNote: sanitizeFreshness(item?.freshnessNote),
        }))
      : [];

    const recipes = normalizeRecipes(parsed.recipes);

    res.json({
      fridgeSummary:
        typeof parsed.fridgeSummary === 'string' && parsed.fridgeSummary
          ? parsed.fridgeSummary
          : 'Fridge scan complete with visible fresh ingredients ready to cook.',
      ingredients,
      recipes,
    });
  } catch (err) {
    console.error('Error analyzing fridge image:', err);
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/recipes', async (req, res) => {
  try {
    const { ingredients = [], dietaryFilters = [], cravings = '' } = req.body ?? {};

    if (!Array.isArray(ingredients) || ingredients.length === 0) {
      res.status(400).json({ error: 'Select at least one ingredient to generate recipes.' });
      return;
    }

    const ai = getAiClient();

    const dietaryStr =
      Array.isArray(dietaryFilters) && dietaryFilters.length > 0
        ? `Every recipe MUST strictly satisfy all of these dietary filters: ${dietaryFilters.join(', ')}.`
        : 'Provide a varied collection covering vegetarian, high-protein, gluten-free, and quick weeknight options.';

    const cravingStr =
      typeof cravings === 'string' && cravings.trim()
        ? `User preference / mood note: "${cravings.trim()}".`
        : '';

    const promptText = `Available fridge & pantry ingredients: ${ingredients.join(', ')}.
${dietaryStr}
${cravingStr}

Create 4 distinct, deeply satisfying recipes using primarily these available ingredients. Set inFridge=true for ingredients matching the available list above (plus salt, pepper, water) and inFridge=false for any extra pantry item needed (including a smart substitution). Ensure step instructions are crisp, actionable, and include durationMinutes whenever a step has an active cooking or resting time.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptText,
      config: {
        systemInstruction:
          'You are a pragmatic culinary recipe developer. Generate accurate, flavorful recipes tailored strictly to the requested ingredients and dietary constraints.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recipes: {
              type: Type.ARRAY,
              items: RECIPE_SCHEMA,
            },
          },
          required: ['recipes'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    const recipes = normalizeRecipes(parsed.recipes);

    res.json({ recipes });
  } catch (err) {
    console.error('Error generating recipes:', err);
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Crisper server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
