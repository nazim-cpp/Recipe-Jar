// ==========================================================================
// 1. Recipe Data (same 12 recipes as the other pages)
// --------------------------------------------------------------------------
// - Ingredient amounts are for ONE serving. Scaling = amount x servings.
// - spicy: true marks ingredients that change with the Spicy level option.
// - extra is the optional item the user can add (for example Naan).
// ==========================================================================
const recipes = [
  {
    id: 1, title: "Chicken Karahi", cuisine: "Pakistani", image: "../images/chicken-karahi.jpg",
    extra: { name: "Naan", amount: 1, unit: "" },
    ingredients: [
      { name: "Chicken (with bone)", amount: 125, unit: "g" },
      { name: "Tomatoes (medium)", amount: 1, unit: "" },
      { name: "Ginger garlic paste", amount: 0.5, unit: "tbsp" },
      { name: "Green chillies", amount: 1, unit: "", spicy: true },
      { name: "Cooking oil", amount: 1, unit: "tbsp" },
      { name: "Red chilli powder", amount: 0.25, unit: "tsp", spicy: true },
      { name: "Salt", amount: 0.5, unit: "tsp" }
    ]
  },
  {
    id: 2, title: "Aloo Paratha", cuisine: "Breakfast", image: "../images/aloo-paratha.jpg",
    extra: { name: "Extra yogurt", amount: 2, unit: "tbsp" },
    ingredients: [
      { name: "Whole wheat flour", amount: 60, unit: "g" },
      { name: "Boiled potatoes", amount: 80, unit: "g" },
      { name: "Cumin seeds", amount: 0.25, unit: "tsp" },
      { name: "Salt", amount: 0.25, unit: "tsp" },
      { name: "Water", amount: 40, unit: "ml" },
      { name: "Ghee", amount: 1, unit: "tsp" }
    ]
  },
  {
    id: 3, title: "Beef Biryani", cuisine: "Pakistani", image: "../images/beef-biryani.jpg",
    extra: { name: "Raita", amount: 3, unit: "tbsp" },
    ingredients: [
      { name: "Basmati rice", amount: 80, unit: "g" },
      { name: "Beef", amount: 125, unit: "g" },
      { name: "Onion, sliced", amount: 50, unit: "g" },
      { name: "Yogurt", amount: 2, unit: "tbsp" },
      { name: "Biryani masala", amount: 1, unit: "tsp" },
      { name: "Cooking oil", amount: 1, unit: "tbsp" },
      { name: "Salt", amount: 0.5, unit: "tsp" }
    ]
  },
  {
    id: 4, title: "Palak Paneer", cuisine: "Desi", image: "../images/palak-paneer.jpg",
    extra: { name: "Naan", amount: 1, unit: "" },
    ingredients: [
      { name: "Spinach", amount: 100, unit: "g" },
      { name: "Paneer", amount: 50, unit: "g" },
      { name: "Tomato puree", amount: 2, unit: "tbsp" },
      { name: "Garlic cloves", amount: 1, unit: "" },
      { name: "Fresh cream", amount: 1, unit: "tbsp" },
      { name: "Cooking oil", amount: 1, unit: "tbsp" },
      { name: "Salt", amount: 0.25, unit: "tsp" }
    ]
  },
  {
    id: 5, title: "Masala Omelette", cuisine: "Breakfast", image: "../images/masala-omelette.jpg",
    extra: { name: "Toast slice", amount: 1, unit: "" },
    ingredients: [
      { name: "Eggs", amount: 2, unit: "" },
      { name: "Onion, chopped", amount: 2, unit: "tbsp" },
      { name: "Tomato, chopped", amount: 2, unit: "tbsp" },
      { name: "Green chillies", amount: 1, unit: "", spicy: true },
      { name: "Fresh coriander", amount: 1, unit: "tbsp" },
      { name: "Salt", amount: 0.25, unit: "tsp" },
      { name: "Cooking oil", amount: 1, unit: "tsp" }
    ]
  },
  {
    id: 6, title: "Gulab Jamun", cuisine: "Dessert", image: "../images/gulab-jamun.jpg",
    extra: { name: "Extra pistachios", amount: 1, unit: "tbsp" },
    ingredients: [
      { name: "Milk powder", amount: 40, unit: "g" },
      { name: "Plain flour", amount: 10, unit: "g" },
      { name: "Milk", amount: 2, unit: "tbsp" },
      { name: "Sugar", amount: 60, unit: "g" },
      { name: "Water", amount: 100, unit: "ml" },
      { name: "Cardamom pods", amount: 1, unit: "" },
      { name: "Cooking oil (for frying)", amount: 100, unit: "ml" }
    ]
  },
  {
    id: 7, title: "Seekh Kebab", cuisine: "Pakistani", image: "../images/placeholder.svg",
    extra: { name: "Mint chutney", amount: 1, unit: "tbsp" },
    ingredients: [
      { name: "Beef mince", amount: 125, unit: "g" },
      { name: "Onion, grated", amount: 30, unit: "g" },
      { name: "Ginger garlic paste", amount: 0.5, unit: "tbsp" },
      { name: "Seekh kebab masala", amount: 1, unit: "tsp" },
      { name: "Green chillies", amount: 1, unit: "", spicy: true },
      { name: "Fresh coriander", amount: 1, unit: "tbsp" },
      { name: "Salt", amount: 0.25, unit: "tsp" }
    ]
  },
  {
    id: 8, title: "Daal Chawal", cuisine: "Desi", image: "../images/placeholder.svg",
    extra: { name: "Lemon wedge", amount: 1, unit: "" },
    ingredients: [
      { name: "Yellow lentils (masoor)", amount: 50, unit: "g" },
      { name: "Basmati rice", amount: 70, unit: "g" },
      { name: "Water", amount: 250, unit: "ml" },
      { name: "Garlic cloves", amount: 1, unit: "" },
      { name: "Cumin seeds", amount: 0.5, unit: "tsp" },
      { name: "Turmeric powder", amount: 0.25, unit: "tsp" },
      { name: "Cooking oil", amount: 1, unit: "tbsp" },
      { name: "Salt", amount: 0.5, unit: "tsp" }
    ]
  },
  {
    id: 9, title: "Halwa Puri", cuisine: "Breakfast", image: "../images/placeholder.svg",
    extra: { name: "Chana curry", amount: 3, unit: "tbsp" },
    ingredients: [
      { name: "Plain flour", amount: 60, unit: "g" },
      { name: "Semolina (suji)", amount: 40, unit: "g" },
      { name: "Sugar", amount: 30, unit: "g" },
      { name: "Ghee", amount: 1, unit: "tbsp" },
      { name: "Cardamom powder", amount: 0.25, unit: "tsp" },
      { name: "Water", amount: 150, unit: "ml" },
      { name: "Cooking oil (for frying)", amount: 50, unit: "ml" }
    ]
  },
  {
    id: 10, title: "Kheer", cuisine: "Dessert", image: "../images/placeholder.svg",
    extra: { name: "Extra raisins", amount: 1, unit: "tbsp" },
    ingredients: [
      { name: "Full cream milk", amount: 250, unit: "ml" },
      { name: "Rice", amount: 20, unit: "g" },
      { name: "Sugar", amount: 25, unit: "g" },
      { name: "Cardamom pods", amount: 1, unit: "" },
      { name: "Almonds, chopped", amount: 1, unit: "tbsp" }
    ]
  },
  {
    id: 11, title: "Chicken Pasta", cuisine: "Continental", image: "../images/placeholder.svg",
    extra: { name: "Garlic bread slice", amount: 1, unit: "" },
    ingredients: [
      { name: "Penne pasta", amount: 80, unit: "g" },
      { name: "Chicken breast", amount: 80, unit: "g" },
      { name: "Fresh cream", amount: 3, unit: "tbsp" },
      { name: "Garlic cloves", amount: 1, unit: "" },
      { name: "Olive oil", amount: 1, unit: "tbsp" },
      { name: "Black pepper", amount: 0.25, unit: "tsp", spicy: true },
      { name: "Salt", amount: 0.25, unit: "tsp" }
    ]
  },
  {
    id: 12, title: "Chapli Kebab", cuisine: "Pakistani", image: "../images/placeholder.svg",
    extra: { name: "Naan", amount: 1, unit: "" },
    ingredients: [
      { name: "Beef mince", amount: 125, unit: "g" },
      { name: "Tomato, chopped", amount: 2, unit: "tbsp" },
      { name: "Onion, chopped", amount: 30, unit: "g" },
      { name: "Crushed coriander seeds", amount: 0.5, unit: "tsp" },
      { name: "Cornflour", amount: 1, unit: "tbsp" },
      { name: "Green chillies", amount: 1, unit: "", spicy: true },
      { name: "Salt", amount: 0.25, unit: "tsp" },
      { name: "Cooking oil (shallow frying)", amount: 3, unit: "tbsp" }
    ]
  }
];

// ==========================================================================
// 2. Settings, Storage Keys, Page Variables & DOM Element References
// ==========================================================================
const SAVED_STORAGE_KEY = "savedRecipes";             // same key as Browse page
const SERVINGS_STORAGE_KEY = "savedServings";         // same key as Recipe Details page
const CUSTOM_STORAGE_KEY = "customizedRecipes";       // new: extra and spicy choices
const MIN_SERVINGS = 1;
const MAX_SERVINGS = 20;

// Spicy level -> how much the chilli ingredients are multiplied
const SPICE_LEVELS = { mild: 0.5, medium: 1, hot: 2 };

// These two values change while the user uses the page
let currentRecipe = null;   // the recipe being customized
let currentServings = 1;    // servings chosen by the user

const customizeContent = document.getElementById("customizeContent");
const notFound = document.getElementById("notFound");
const backLink = document.getElementById("backLink");
const recipeImage = document.getElementById("recipeImage");
const recipeTitle = document.getElementById("recipeTitle");
const recipeCuisine = document.getElementById("recipeCuisine");
const savedCountBadge = document.getElementById("savedCountBadge");

const decreaseBtn = document.getElementById("decreaseBtn");
const increaseBtn = document.getElementById("increaseBtn");
const servingsText = document.getElementById("servingsText");
const servingsError = document.getElementById("servingsError");

const ingredientsHeading = document.getElementById("ingredientsHeading");
const ingredientList = document.getElementById("ingredientList");
const extraCheck = document.getElementById("extraCheck");
const extraLabel = document.getElementById("extraLabel");
const spiceSelect = document.getElementById("spiceSelect");
const spiceHint = document.getElementById("spiceHint");

const saveBtn = document.getElementById("saveBtn");
const saveOverlay = document.getElementById("saveOverlay");
const saveOverlayText = document.getElementById("saveOverlayText");
const backToRecipeLink = document.getElementById("backToRecipeLink");
const keepEditingBtn = document.getElementById("keepEditingBtn");

// ==========================================================================
// 3. LocalStorage Helper Functions (Safe Read / Write)
// ==========================================================================

// Safely read the list of saved recipe IDs (same list the other pages use)
function getSavedRecipeIds() {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (error) {
    return [];
  }
}

// Save the list of saved recipe IDs into localStorage
function saveRecipeIds(ids) {
  localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(ids));
}

// Safely read an object from localStorage, for example { "1": 6 }
function readObjectFromStorage(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed;
    }
    return {};
  } catch (error) {
    return {};
  }
}

// Write an object into localStorage
function writeObjectToStorage(storageKey, dataObject) {
  localStorage.setItem(storageKey, JSON.stringify(dataObject));
}

// Update the Saved counter badge in the site header
function updateSavedBadge() {
  savedCountBadge.textContent = String(getSavedRecipeIds().length);
}

// ==========================================================================
// 4. Small Helper Functions (Find Recipe, Read Web Address, Format Text)
// ==========================================================================

// Read a number from the web address, for example ?id=3&servings=6
function getNumberFromUrl(name) {
  const params = new URLSearchParams(window.location.search);
  return Number(params.get(name));
}

// Look through the recipes array and return the matching recipe (or null)
function findRecipeById(recipeId) {
  for (let i = 0; i < recipes.length; i++) {
    if (recipes[i].id === recipeId) {
      return recipes[i];
    }
  }
  return null;
}

// Round a number to 2 decimals so 0.75 or 1.5 look neat
function formatNumber(value) {
  return String(Math.round(value * 100) / 100);
}

// Return "1 Serving" or "6 Servings"
function getServingsLabel(servings) {
  if (servings === 1) {
    return "1 Serving";
  }
  return servings + " Servings";
}

// Check if the recipe has any ingredient that the Spicy level can change
function hasSpicyIngredient(recipe) {
  for (let i = 0; i < recipe.ingredients.length; i++) {
    if (recipe.ingredients[i].spicy) {
      return true;
    }
  }
  return false;
}

// ==========================================================================
// 5. Show Recipe and Build the Ingredient List
// ==========================================================================

// Fill the recipe photo, name and cuisine, and set up the options
function showRecipeDetails() {
  document.title = "Customize " + currentRecipe.title + " | Recipe Jar";
  recipeTitle.textContent = currentRecipe.title;
  recipeCuisine.textContent = currentRecipe.cuisine;
  recipeImage.src = currentRecipe.image;
  recipeImage.alt = "Photo of " + currentRecipe.title;

  // The back links return to this recipe's details page
  backLink.href = "recipe_scaler.html?id=" + currentRecipe.id;
  backToRecipeLink.href = "recipe_scaler.html?id=" + currentRecipe.id;

  // Name the extra option after this recipe's extra item
  extraLabel.textContent = "Add extra: " + currentRecipe.extra.name;

  // Spicy level only works if the recipe has chilli or pepper
  if (hasSpicyIngredient(currentRecipe)) {
    spiceSelect.disabled = false;
    spiceHint.textContent = "Changes the chilli and pepper amounts (Mild = half, Hot = double).";
  } else {
    spiceSelect.disabled = true;
    spiceHint.textContent = "This recipe has no chilli to adjust.";
  }
}

// Build the ingredient list using servings, spicy level and the extra item
function renderIngredients() {
  const spiceMultiplier = SPICE_LEVELS[spiceSelect.value];
  let listHtml = "";

  for (let i = 0; i < currentRecipe.ingredients.length; i++) {
    const item = currentRecipe.ingredients[i];
    let amountPerServing = item.amount;

    // Chilli ingredients change with the Spicy level
    if (item.spicy && !spiceSelect.disabled) {
      amountPerServing = item.amount * spiceMultiplier;
    }

    const scaledAmount = amountPerServing * currentServings;
    const amountText = (formatNumber(scaledAmount) + " " + item.unit).trim();

    listHtml += `
      <li class="ingredient-item">
        <span class="ingredient-name">${item.name}</span>
        <span class="ingredient-amount">${amountText}</span>
      </li>
    `;
  }

  // Add the extra item at the bottom when the checkbox is ticked
  if (extraCheck.checked) {
    const extra = currentRecipe.extra;
    const extraAmountText = (formatNumber(extra.amount * currentServings) + " " + extra.unit).trim();

    listHtml += `
      <li class="ingredient-item extra-item">
        <span class="ingredient-name">${extra.name} (extra)</span>
        <span class="ingredient-amount">${extraAmountText}</span>
      </li>
    `;
  }

  ingredientList.innerHTML = listHtml;
}

// ==========================================================================
// 6. Servings (the + and - buttons)
// ==========================================================================

// Show a red error message under the servings control
function showServingsError(message) {
  servingsError.textContent = "⚠ " + message;
  servingsError.classList.remove("d-none");
}

// Hide the error message
function hideServingsError() {
  servingsError.classList.add("d-none");
}

// Refresh everything that depends on servings, spicy level or the extra item
function updateDisplay() {
  servingsText.textContent = getServingsLabel(currentServings);
  ingredientsHeading.textContent = "Ingredients (" + getServingsLabel(currentServings) + ")";
  saveBtn.textContent = "Save Scaled Recipe - " + getServingsLabel(currentServings);
  renderIngredients();
}

// Add or remove servings. change is +1 or -1
function changeServings(change) {
  const newServings = currentServings + change;

  if (newServings < MIN_SERVINGS) {
    showServingsError("Error: Minimum " + MIN_SERVINGS + " serving required");
    return;
  }
  if (newServings > MAX_SERVINGS) {
    showServingsError("Error: Maximum " + MAX_SERVINGS + " servings allowed");
    return;
  }

  currentServings = newServings;
  hideServingsError();
  updateDisplay();
}

// ==========================================================================
// 7. Save Scaled Recipe
// ==========================================================================

// Save the recipe, the servings and the chosen options, then show the pop-up
function saveCustomizedRecipe() {
  // 1. Add the recipe to the saved list (same list as the Browse hearts)
  const savedIds = getSavedRecipeIds();
  if (!savedIds.includes(currentRecipe.id)) {
    savedIds.push(currentRecipe.id);
    saveRecipeIds(savedIds);
  }

  // 2. Remember the servings (the Recipe Details page uses this too)
  const servingsMap = readObjectFromStorage(SERVINGS_STORAGE_KEY);
  servingsMap[currentRecipe.id] = currentServings;
  writeObjectToStorage(SERVINGS_STORAGE_KEY, servingsMap);

  // 3. Remember the extra item and the spicy level
  const customMap = readObjectFromStorage(CUSTOM_STORAGE_KEY);
  customMap[currentRecipe.id] = {
    servings: currentServings,
    extra: extraCheck.checked,
    spice: spiceSelect.value
  };
  writeObjectToStorage(CUSTOM_STORAGE_KEY, customMap);

  updateSavedBadge();

  saveOverlayText.textContent = "Saved " + currentServings + "-serving customized recipe to Recipe Jar!";
  saveOverlay.classList.remove("d-none");
  backToRecipeLink.focus();
}

// Hide the pop-up and return to customizing
function closeSaveOverlay() {
  saveOverlay.classList.add("d-none");
  saveBtn.focus();
}

// ==========================================================================
// 8. Page Initialization & Event Listeners
// ==========================================================================

// Set up the page: find the recipe, restore choices and connect the buttons
function initCustomizePage() {
  updateSavedBadge();

  currentRecipe = findRecipeById(getNumberFromUrl("id"));

  // If the id is wrong or missing, show the "Recipe not found" message
  if (currentRecipe === null) {
    customizeContent.classList.add("d-none");
    notFound.classList.remove("d-none");
    return;
  }

  showRecipeDetails();

  // Restore the choices from the last time this recipe was saved
  const customMap = readObjectFromStorage(CUSTOM_STORAGE_KEY);
  const savedChoice = customMap[currentRecipe.id];
  if (savedChoice && getSavedRecipeIds().includes(currentRecipe.id)) {
    extraCheck.checked = savedChoice.extra === true;
    if (SPICE_LEVELS[savedChoice.spice] !== undefined) {
      spiceSelect.value = savedChoice.spice;
    }
    if (savedChoice.servings >= MIN_SERVINGS && savedChoice.servings <= MAX_SERVINGS) {
      currentServings = savedChoice.servings;
    }
  }

  // Servings in the web address (from the Recipe Details page) come first
  const servingsFromUrl = getNumberFromUrl("servings");
  if (servingsFromUrl >= MIN_SERVINGS && servingsFromUrl <= MAX_SERVINGS) {
    currentServings = Math.floor(servingsFromUrl);
  }

  updateDisplay();

  // Servings buttons
  decreaseBtn.addEventListener("click", function () {
    changeServings(-1);
  });
  increaseBtn.addEventListener("click", function () {
    changeServings(1);
  });

  // Options: update the list whenever the user changes them
  extraCheck.addEventListener("change", updateDisplay);
  spiceSelect.addEventListener("change", updateDisplay);

  // Save button and pop-up
  saveBtn.addEventListener("click", saveCustomizedRecipe);
  keepEditingBtn.addEventListener("click", closeSaveOverlay);

  // Pressing Escape closes the pop-up
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !saveOverlay.classList.contains("d-none")) {
      closeSaveOverlay();
    }
  });
}

initCustomizePage();
