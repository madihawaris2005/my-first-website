import { IdentifiedIngredient, Recipe } from '../types/culinary';

export interface SampleFridgePreset {
  id: string;
  label: string;
  subtitle: string;
  imageUrl: string;
}

export const SAMPLE_FRIDGES: SampleFridgePreset[] = [
  {
    id: 'weeknight',
    label: 'Weeknight Essentials',
    subtitle: 'Eggs, spinach, tomatoes, cheddar, lemons, pesto',
    imageUrl: '/src/assets/images/sample_fridge_weeknight_1797098266371.jpg',
  },
  {
    id: 'mediterranean',
    label: 'Mediterranean Larder',
    subtitle: 'Feta, cherry tomatoes, cucumber, olives, chickpeas, herbs',
    imageUrl: '/src/assets/images/sample_fridge_mediterranean_1797098267183.jpg',
  },
];

export const COMMON_PANTRY_STAPLES: string[] = [
  'Olive Oil',
  'Kosher Salt & Black Pepper',
  'Garlic',
  'Unsalted Butter',
  'Soy Sauce',
  'Dry Pasta or Rice',
  'Red Pepper Flakes',
  'Honey or Maple Syrup',
];

export const INITIAL_STARTER_INGREDIENTS: IdentifiedIngredient[] = [
  {
    id: 'starter-eggs',
    name: 'Brown Eggs',
    quantity: '8 visible',
    category: 'Dairy & Eggs',
    freshnessNote: 'Fresh',
    selected: true,
  },
  {
    id: 'starter-spinach',
    name: 'Baby Spinach',
    quantity: '1 clamshell',
    category: 'Produce',
    freshnessNote: 'Use soon',
    selected: true,
  },
  {
    id: 'starter-tomatoes',
    name: 'Vine Tomatoes',
    quantity: '4 whole',
    category: 'Produce',
    freshnessNote: 'Fresh',
    selected: true,
  },
  {
    id: 'starter-lemons',
    name: 'Yellow Lemons',
    quantity: '3 whole',
    category: 'Produce',
    freshnessNote: 'Fresh',
    selected: true,
  },
  {
    id: 'starter-cheddar',
    name: 'Aged Cheddar',
    quantity: '1 wedge',
    category: 'Dairy & Eggs',
    freshnessNote: 'Fresh',
    selected: true,
  },
  {
    id: 'starter-pesto',
    name: 'Basil Pesto',
    quantity: '1 jar',
    category: 'Pantry & Condiments',
    freshnessNote: 'Staple',
    selected: true,
  },
  {
    id: 'starter-scallions',
    name: 'Scallions',
    quantity: '1 bunch',
    category: 'Herbs & Aromatics',
    freshnessNote: 'Use soon',
    selected: true,
  },
  {
    id: 'starter-garlic',
    name: 'Fresh Garlic',
    quantity: '1 mesh bag',
    category: 'Herbs & Aromatics',
    freshnessNote: 'Staple',
    selected: true,
  },
];

export const STARTER_RECIPES: Recipe[] = [
  {
    id: 'starter-skillet-shakshuka',
    title: 'Charred Tomato & Herb Skillet Eggs',
    subtitle:
      'Simmered vine tomatoes and garlic cradling softly set eggs with melted cheddar or feta and fresh scallions.',
    cuisine: 'Mediterranean',
    prepMinutes: 8,
    cookMinutes: 16,
    totalMinutes: 24,
    servings: 2,
    difficulty: 'Easy',
    dietaryTags: ['Vegetarian', 'Gluten-Free', 'High-Protein', 'Quick'],
    caloriesEstimate: 390,
    proteinGrams: 22,
    imageUrl: '/src/assets/images/dish_skillet_shakshuka_1797098269930.jpg',
    chefNote:
      'Pull the skillet off the heat while the egg centers still jiggle slightly—residual cast-iron heat finishes them cleanly.',
    ingredients: [
      { name: 'Brown Eggs', amount: '4 large', inFridge: true },
      { name: 'Vine Tomatoes', amount: '4 ripe, diced', inFridge: true },
      { name: 'Fresh Garlic', amount: '3 cloves, thinly sliced', inFridge: true },
      { name: 'Scallions', amount: '3 stalks, sliced', inFridge: true },
      {
        name: 'Aged Cheddar or Feta',
        amount: '1/3 cup crumbled or grated',
        inFridge: true,
      },
      { name: 'Olive Oil', amount: '2 tbsp', inFridge: true },
      {
        name: 'Crusty Sourdough Bread',
        amount: '2 thick slices',
        inFridge: false,
        substitution: 'Serve over warm cooked rice or toasted pita.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Sauté aromatics in olive oil',
        instruction:
          'Warm 2 tablespoons of olive oil in a 10-inch skillet over medium heat. Add sliced garlic and the white parts of the scallions, stirring until fragrant and pale gold.',
        durationMinutes: 2,
        tip: 'Keep heat at medium so garlic sweetens rather than browns.',
      },
      {
        stepNumber: 2,
        title: 'Simmer the tomato base',
        instruction:
          'Add diced tomatoes with a generous pinch of kosher salt and black pepper. Crush gently with a wooden spoon and simmer until thickened into a glossy sauce.',
        durationMinutes: 8,
      },
      {
        stepNumber: 3,
        title: 'Nestle and poach the eggs',
        instruction:
          'Use the back of a spoon to create 4 shallow wells in the sauce. Crack one egg into each well, season the yolks lightly, cover with a lid, and cook until whites set.',
        durationMinutes: 5,
      },
      {
        stepNumber: 4,
        title: 'Finish with cheese and greens',
        instruction:
          'Scatter grated cheddar or crumbled feta and green scallion tops over the skillet. Let rest for 1 minute before serving straight from the pan.',
        durationMinutes: 1,
      },
    ],
  },
  {
    id: 'starter-miso-greens-bowl',
    title: 'Wilted Spinach & Jammy Egg Rice Bowl',
    subtitle:
      'Garlicky sautéed baby spinach tossed with lemon and butter over warm grains, crowned with a 7-minute soft egg.',
    cuisine: 'Modern Asian',
    prepMinutes: 5,
    cookMinutes: 12,
    totalMinutes: 17,
    servings: 2,
    difficulty: 'Easy',
    dietaryTags: ['Vegetarian', 'Gluten-Free', 'High-Protein', 'Quick'],
    caloriesEstimate: 440,
    proteinGrams: 19,
    imageUrl: '/src/assets/images/dish_miso_greens_bowl_1797098268904.jpg',
    chefNote:
      'Plunging the boiled eggs directly into ice water stops cooking instantly and makes peeling effortless.',
    ingredients: [
      { name: 'Brown Eggs', amount: '2 large', inFridge: true },
      { name: 'Baby Spinach', amount: '4 packed cups', inFridge: true },
      { name: 'Scallions', amount: '2 stalks, thinly sliced', inFridge: true },
      { name: 'Fresh Garlic', amount: '2 cloves, minced', inFridge: true },
      { name: 'Yellow Lemons', amount: '1/2 lemon, juiced', inFridge: true },
      { name: 'Soy Sauce', amount: '1 tbsp', inFridge: true },
      {
        name: 'Cooked Rice or Grains',
        amount: '2 cups warm',
        inFridge: false,
        substitution: 'Use leftover quinoa, farro, or toasted sourdough.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Boil jammy 7-minute eggs',
        instruction:
          'Lower cold eggs gently into a small pot of simmering water. Set a timer for 7 minutes for custardy, golden yolks.',
        durationMinutes: 7,
      },
      {
        stepNumber: 2,
        title: 'Shock eggs in cold water',
        instruction:
          'Transfer the eggs immediately into a bowl of cold water with ice cubes for 2 minutes, then peel carefully and slice in half.',
        durationMinutes: 2,
      },
      {
        stepNumber: 3,
        title: 'Wilt spinach with garlic and soy',
        instruction:
          'In a wide pan over medium-high heat, sauté garlic in a splash of oil for 30 seconds. Add all the baby spinach and soy sauce, tossing until bright green and wilted.',
        durationMinutes: 3,
      },
      {
        stepNumber: 4,
        title: 'Assemble bowls with lemon brightness',
        instruction:
          'Divide warm rice into bowls, top with wilted spinach and halved jammy eggs, squeeze fresh lemon juice over the greens, and finish with sliced scallions.',
      },
    ],
  },
  {
    id: 'starter-lemon-herb-pasta',
    title: 'Blistered Tomato & Lemon Pesto Pasta',
    subtitle:
      'Silky pasta coated in bright lemon zest, garlic, basil pesto, and sweet burst tomatoes.',
    cuisine: 'Italian',
    prepMinutes: 6,
    cookMinutes: 14,
    totalMinutes: 20,
    servings: 2,
    difficulty: 'Easy',
    dietaryTags: ['Vegetarian', 'Quick'],
    caloriesEstimate: 510,
    proteinGrams: 16,
    imageUrl: '/src/assets/images/dish_lemon_herb_pasta_1797098268075.jpg',
    chefNote:
      'Always reserve half a cup of starchy pasta cooking water—it turns basil pesto into a glossy restaurant-grade emulsion.',
    ingredients: [
      { name: 'Vine Tomatoes', amount: '3 medium, halved', inFridge: true },
      { name: 'Basil Pesto', amount: '3 tbsp', inFridge: true },
      { name: 'Yellow Lemons', amount: '1 whole, zested & juiced', inFridge: true },
      { name: 'Fresh Garlic', amount: '2 cloves, smashed', inFridge: true },
      { name: 'Baby Spinach', amount: '2 handfuls', inFridge: true },
      { name: 'Dry Pasta', amount: '200g spaghetti or linguine', inFridge: true },
      {
        name: 'Shaved Parmesan',
        amount: '1/4 cup',
        inFridge: false,
        substitution: 'Grate your aged cheddar finely or omit for dairy-free.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Boil salted pasta water',
        instruction:
          'Bring a large pot of well-salted water to a rolling boil. Cook pasta until al dente, about 1 minute shy of package instructions.',
        durationMinutes: 9,
      },
      {
        stepNumber: 2,
        title: 'Blister tomatoes with garlic',
        instruction:
          'While pasta boils, sear halved tomatoes and smashed garlic in olive oil over medium-high heat until edges char and juices release.',
        durationMinutes: 5,
      },
      {
        stepNumber: 3,
        title: 'Emulsify pesto and lemon off the heat',
        instruction:
          'Scoop 1/2 cup of pasta water before draining. Toss hot drained pasta with tomatoes, spinach, basil pesto, lemon zest, and splashes of pasta water until silky.',
        durationMinutes: 2,
      },
      {
        stepNumber: 4,
        title: 'Plate with lemon juice and cheese',
        instruction:
          'Finish with a squeeze of fresh lemon juice, cracked black pepper, and shaved cheese.',
      },
    ],
  },
];
