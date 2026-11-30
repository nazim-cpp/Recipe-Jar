"use strict";

/* =====================================================================
   checklist3.js — Member 3 (26i-3160) — Ingredients Checklist page logic
   Handles: data loading, servings scaling, checkbox interaction, progress
   bar, localStorage state, Start Cooking guard, prep tiles.
   ===================================================================== */

/* ---------- Constants ---------- */
const RECIPES_KEY     = "recipes";       // user-submitted recipes array
const STORAGE_PREFIX  = "recipeJar.checklist."; // key prefix for state per recipe
const DEFAULT_SLUG    = "chicken-karahi";
const MIN_SERVINGS    = 1;
const MAX_SERVINGS    = 12;

/* ---------- State ---------- */
let activeSlug        = DEFAULT_SLUG;    // current recipe key
let activeData        = null;            // CHECKLIST_DATA entry or user-recipe
let activeTitle       = "";              // display title
let baseServings      = 4;              // from data
let currentServings   = 4;
let isUserRecipe      = false;           // true for user-submitted (id-based)
let userRecipeObj     = null;           // the raw saved recipe object
let startClickCount   = 0;              // tracks "click again to start" guard

/* ---------- Cached DOM ---------- */
const navToggle        = document.getElementById("nav-toggle");
const navMenu          = document.getElementById("nav-menu");
const storageAlert     = document.getElementById("storage-alert");
const recipeNotice     = document.getElementById("recipe-notice");
const heroSubtitleEl   = document.getElementById("hero-subtitle-el");

const servingsControl  = document.getElementById("servings-control");
const servingsDownBtn  = document.getElementById("servings-down");
const servingsUpBtn    = document.getElementById("servings-up");
const servingsValueEl  = document.getElementById("servings-value");

const ingredientList   = document.getElementById("ingredient-list");
const emptyMsg         = document.getElementById("empty-msg");

const progressTextEl   = document.getElementById("progress-text");
const progressTrackEl  = document.getElementById("progress-track");
const progressFillEl   = document.getElementById("progress-fill");
const resetLink        = document.getElementById("reset-link");

const startCookingBtn  = document.getElementById("start-cooking-btn");
const guidesGrid       = document.getElementById("guides-grid");

/* =====================================================================
   HAMBURGER MENU
   ===================================================================== */

/**
 * Toggles the mobile hamburger menu open and closed.
 */
function toggleMobileMenu() {
  const isOpen = navMenu.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
}

/* =====================================================================
   LOCALSTORAGE HELPERS
   ===================================================================== */

/**
 * Shows a banner when localStorage is unavailable.
 * @param {string} message - Friendly notice for the user.
 */
function showStorageAlert(message) {
  storageAlert.textContent = message;
  storageAlert.hidden = false;
}

/**
 * Shows a small notice (e.g. fallback to default recipe).
 * @param {string} message - Notice text.
 */
function showRecipeNotice(message) {
  recipeNotice.textContent = message;
  recipeNotice.hidden = false;
}

/**
 * Safely reads and parses JSON from localStorage.
 * @param {string} key - localStorage key.
 * @param {*} fallback - Value returned on failure.
 * @returns {*} Parsed value or fallback.
 */
function safeReadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    showStorageAlert("Browser storage is unavailable. Your checklist state cannot be saved.");
    return fallback;
  }
}

/**
 * Safely writes JSON to localStorage.
 * @param {string} key - localStorage key.
 * @param {*} value - Value to store.
 */
function safeWriteStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    showStorageAlert("Browser storage is unavailable. Your checklist state cannot be saved.");
  }
}

/* =====================================================================
   RECIPE LOADING
   ===================================================================== */

/**
 * Determines the active recipe from the URL query ?recipe=<slug|id>.
 * Priority:
 *   1. User-submitted recipe found in localStorage "recipes" by id
 *   2. Static entry in CHECKLIST_DATA (and RECIPE_STEPS for title)
 *   3. Fall back to chicken-karahi with a small notice
 */
function loadActiveRecipe() {
  const params  = new URLSearchParams(window.location.search);
  const requested = params.get("recipe");

  if (!requested) {
    // No param: use default
    useFallback("No recipe specified. Showing the default Chicken Karahi.");
    return;
  }

  // 1. Try user-submitted recipes
  const savedRecipes = safeReadStorage(RECIPES_KEY, []);
  if (Array.isArray(savedRecipes)) {
    const matched = savedRecipes.find((r) => String(r.id) === String(requested));
    if (matched) {
      activeSlug    = requested;
      isUserRecipe  = true;
      userRecipeObj = matched;
      activeTitle   = (typeof matched.title === "string" && matched.title.trim()) ? matched.title.trim() : "My Recipe";
      return;
    }
  }

  // 2. Try static CHECKLIST_DATA
  if (typeof CHECKLIST_DATA === "object" && CHECKLIST_DATA !== null && CHECKLIST_DATA[requested]) {
    activeSlug = requested;
    activeData = CHECKLIST_DATA[requested];

    // Get title from RECIPE_STEPS if available
    if (typeof RECIPE_STEPS === "object" && RECIPE_STEPS !== null && RECIPE_STEPS[requested]) {
      activeTitle = RECIPE_STEPS[requested].title;
    } else {
      // Capitalise the slug as a fallback title
      activeTitle = requested.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    }
    return;
  }

  // 3. Fall back to default
  useFallback(`Recipe "${requested}" not found. Showing the default Chicken Karahi.`);
}

/**
 * Falls back to the chicken-karahi recipe and shows a notice.
 * @param {string} message - Notice text to display.
 */
function useFallback(message) {
  showRecipeNotice(message);
  activeSlug   = DEFAULT_SLUG;
  isUserRecipe = false;
  activeData   = (typeof CHECKLIST_DATA === "object" && CHECKLIST_DATA) ? CHECKLIST_DATA[DEFAULT_SLUG] : null;
  activeTitle  = "Chicken Karahi";
}

/* =====================================================================
   AMOUNT FORMATTING
   ===================================================================== */

/**
 * Scales an ingredient amount from the base servings to the current servings.
 * @param {number} baseAmount - Original amount for base servings.
 * @returns {number} Scaled amount.
 */
function scaleAmount(baseAmount) {
  return (baseAmount * currentServings) / baseServings;
}

/**
 * Rounds a value to the nearest multiple of `step`.
 * @param {number} value - Value to round.
 * @param {number} step - Rounding step.
 * @returns {number} Rounded value.
 */
function roundToNearest(value, step) {
  return Math.round(value / step) * step;
}

/**
 * Converts a decimal fraction to a readable string (1/4, 1/2, 3/4, 1 1/2 etc.).
 * Only handles fractions that are multiples of 0.25.
 * @param {number} value - The number to format.
 * @returns {string} Human-readable fraction string.
 */
function formatFraction(value) {
  const whole = Math.floor(value);
  const frac  = roundToNearest(value - whole, 0.25);

  const fracMap = {
    0:    "",
    0.25: "1/4",
    0.5:  "1/2",
    0.75: "3/4"
  };

  const fracStr = fracMap[frac] !== undefined ? fracMap[frac] : "";

  if (whole === 0) return fracStr || "0";
  if (!fracStr)    return String(whole);
  return `${whole} ${fracStr}`;
}

/**
 * Formats a scaled ingredient amount according to its unit:
 * - g, ml     → round to nearest 5
 * - pcs       → round to nearest 0.5, show just the number
 * - cup, tbsp, tsp → round to nearest 0.25, display as fractions
 * @param {number} amount - Scaled amount.
 * @param {string} unit   - Unit string.
 * @returns {string} Formatted amount string (without unit name for "pcs").
 */
function formatAmount(amount, unit) {
  switch (unit) {
    case "g":
    case "ml":
      return String(roundToNearest(amount, 5));

    case "pcs": {
      const rounded = roundToNearest(amount, 0.5);
      // Display as a whole number if it ends in .0, else as N.5
      return rounded % 1 === 0 ? String(rounded) : String(rounded);
    }

    case "cup":
    case "tbsp":
    case "tsp": {
      const rounded = roundToNearest(amount, 0.25);
      return formatFraction(rounded);
    }

    default:
      return String(Math.round(amount * 100) / 100);
  }
}

/**
 * Builds the display label for one ingredient row (e.g. "500 g chicken" or "4 medium tomatoes").
 * For "pcs" the unit word is omitted.
 * @param {{ amount: number, unit: string, name: string }} ingredient - Ingredient object.
 * @returns {string} Label string.
 */
function buildIngredientLabel(ingredient) {
  const scaled    = scaleAmount(ingredient.amount);
  const amountStr = formatAmount(scaled, ingredient.unit);

  if (ingredient.unit === "pcs") {
    return `${amountStr} ${ingredient.name}`;
  }
  return `${amountStr} ${ingredient.unit} ${ingredient.name}`;
}

/* =====================================================================
   STATE (ticked items + servings saved per recipe)
   ===================================================================== */

/**
 * Builds the localStorage key for this recipe's checklist state.
 * @returns {string} Key like "recipeJar.checklist.chicken-karahi".
 */
function storageKey() {
  return STORAGE_PREFIX + activeSlug;
}

/**
 * Saves the current servings and ticked-index set to localStorage.
 */
function saveState() {
  const ticked = getTickedIndices();
  safeWriteStorage(storageKey(), { servings: currentServings, ticked });
}

/**
 * Restores servings and ticked items from localStorage.
 * Does nothing if storage is unavailable or no state is saved.
 */
function restoreState() {
  const saved = safeReadStorage(storageKey(), null);
  if (!saved || typeof saved !== "object") return;

  if (typeof saved.servings === "number" && saved.servings >= MIN_SERVINGS && saved.servings <= MAX_SERVINGS) {
    currentServings = saved.servings;
    servingsValueEl.textContent = String(currentServings);
  }

  if (Array.isArray(saved.ticked)) {
    saved.ticked.forEach((index) => {
      const row = ingredientList.querySelector(`[data-index="${index}"]`);
      if (row) {
        const cb = row.querySelector(".ingredient-checkbox");
        if (cb) { cb.checked = true; row.classList.add("is-checked"); }
      }
    });
  }
}

/**
 * Returns an array of all currently ticked ingredient indices.
 * @returns {number[]} Array of ticked indices.
 */
function getTickedIndices() {
  const rows   = ingredientList.querySelectorAll(".ingredient-row");
  const ticked = [];
  rows.forEach((row) => {
    const cb = row.querySelector(".ingredient-checkbox");
    if (cb && cb.checked) ticked.push(Number(row.dataset.index));
  });
  return ticked;
}

/* =====================================================================
   RENDER
   ===================================================================== */

/**
 * Renders all ingredient rows in the checklist from the active data.
 * For user-submitted recipes, plain text lines are shown without scaling.
 */
function renderIngredients() {
  ingredientList.innerHTML = "";
  emptyMsg.hidden = true;

  let items = [];

  if (isUserRecipe) {
    // User-submitted: show raw ingredient strings
    if (Array.isArray(userRecipeObj.ingredients) && userRecipeObj.ingredients.length > 0) {
      items = userRecipeObj.ingredients.map((line, i) => ({ label: line, index: i }));
    }
  } else if (activeData && Array.isArray(activeData.ingredients) && activeData.ingredients.length > 0) {
    items = activeData.ingredients.map((ing, i) => ({ label: buildIngredientLabel(ing), index: i }));
  }

  if (items.length === 0) {
    emptyMsg.hidden = false;
    updateProgress(0, 0);
    return;
  }

  items.forEach(({ label, index }) => {
    const li  = document.createElement("li");
    li.className   = "ingredient-row";
    li.dataset.index = String(index);

    const cb   = document.createElement("input");
    cb.type      = "checkbox";
    cb.className = "ingredient-checkbox";
    cb.id        = `ing-${index}`;
    // Tick event: update row style and progress, then save
    cb.addEventListener("change", () => {
      li.classList.toggle("is-checked", cb.checked);
      updateProgress(getTickedIndices().length, items.length);
      saveState();
    });

    const lbl  = document.createElement("label");
    lbl.htmlFor   = `ing-${index}`;
    lbl.className = "ingredient-label";
    lbl.textContent = label;

    li.append(cb, lbl);
    ingredientList.appendChild(li);
  });

  updateProgress(0, items.length);
}

/**
 * Re-renders only the label text of each ingredient row after a servings change.
 * Preserves the ticked state of each row.
 */
function refreshIngredientLabels() {
  if (isUserRecipe || !activeData || !Array.isArray(activeData.ingredients)) return;

  const rows = ingredientList.querySelectorAll(".ingredient-row");
  rows.forEach((row, i) => {
    const lbl = row.querySelector(".ingredient-label");
    if (lbl && activeData.ingredients[i]) {
      lbl.textContent = buildIngredientLabel(activeData.ingredients[i]);
    }
  });
}

/**
 * Updates the progress bar and "x of y ingredients ready" text.
 * @param {number} ticked - Number of ticked checkboxes.
 * @param {number} total  - Total number of ingredients.
 */
function updateProgress(ticked, total) {
  progressTextEl.textContent = `${ticked} of ${total} ingredients ready`;
  const percent = total > 0 ? (ticked / total) * 100 : 0;
  progressFillEl.style.width = `${percent}%`;
  progressTrackEl.setAttribute("aria-valuemax", String(total));
  progressTrackEl.setAttribute("aria-valuenow", String(ticked));
}

/**
 * Renders the prep and visual guides grid on the right card.
 * Tile 1 is always the finished dish image. The remaining tiles come from
 * the recipe's "prep" array (image tiles or text-only tip cards).
 * For user-submitted recipes: only Tile 1 (the uploaded image) is shown.
 */
function renderGuides() {
  guidesGrid.innerHTML = "";

  if (isUserRecipe) {
    // Single tile: the user's uploaded image
    const tile = buildImageTile(
      (userRecipeObj.image && typeof userRecipeObj.image === "string") ? userRecipeObj.image : "",
      activeTitle,
      `Finished dish: ${activeTitle}`
    );
    guidesGrid.appendChild(tile);
    return;
  }

  // Tile 1: finished dish picture from /images/<slug>.jpg (or .png)
  const dishImg = `../images/${activeSlug}.jpg`;
  guidesGrid.appendChild(buildImageTile(dishImg, `Finished ${activeTitle}`, `Finished dish: ${activeTitle}`));

  // Remaining tiles: from CHECKLIST_DATA prep array
  if (activeData && Array.isArray(activeData.prep)) {
    activeData.prep.forEach((tile) => {
      if (tile.image) {
        // Image path relative to the pages/ folder (data stores it relative to project root)
        guidesGrid.appendChild(buildImageTile(`../${tile.image}`, tile.caption, tile.caption));
      } else {
        // Text-only tip card
        guidesGrid.appendChild(buildTextTile(tile.caption));
      }
    });
  }
}

/**
 * Builds an image tile element. If the image fails to load (onerror),
 * the broken image is replaced with a tinted text-only box.
 * @param {string} src     - Image src path.
 * @param {string} caption - Caption text shown below the image.
 * @param {string} alt     - Descriptive alt text.
 * @returns {HTMLElement} The completed tile element.
 */
function buildImageTile(src, caption, alt) {
  const tile = document.createElement("figure");
  tile.className = "guide-tile";

  const img = document.createElement("img");
  img.className = "guide-tile-img";
  img.src       = src;
  img.alt       = alt || caption;

  // If image fails to load: replace img with a tinted caption box
  img.onerror = function () {
    const fallback = document.createElement("div");
    fallback.className   = "guide-tile-fallback";
    fallback.textContent = caption;
    fallback.setAttribute("aria-label", caption);
    tile.replaceChild(fallback, img);
  };

  const cap = document.createElement("figcaption");
  cap.className   = "guide-tile-caption";
  cap.textContent = caption;

  tile.append(img, cap);
  return tile;
}

/**
 * Builds a text-only tip tile (--tag background, caption only).
 * @param {string} caption - Tip text.
 * @returns {HTMLElement} The completed tile element.
 */
function buildTextTile(caption) {
  const tile = document.createElement("figure");
  tile.className = "guide-tile";

  const box = document.createElement("div");
  box.className   = "guide-tile-fallback";
  box.textContent = caption;
  box.setAttribute("aria-label", caption);

  const cap = document.createElement("figcaption");
  cap.className   = "guide-tile-caption";
  cap.textContent = caption;

  tile.append(box, cap);
  return tile;
}

/* =====================================================================
   SERVINGS CONTROL
   ===================================================================== */

/**
 * Increases the servings count (max 12), re-scales ingredient labels, and saves state.
 */
function incrementServings() {
  if (currentServings >= MAX_SERVINGS) return;
  currentServings += 1;
  servingsValueEl.textContent = String(currentServings);
  refreshIngredientLabels();
  saveState();
}

/**
 * Decreases the servings count (min 1), re-scales ingredient labels, and saves state.
 */
function decrementServings() {
  if (currentServings <= MIN_SERVINGS) return;
  currentServings -= 1;
  servingsValueEl.textContent = String(currentServings);
  refreshIngredientLabels();
  saveState();
}

/* =====================================================================
   RESET
   ===================================================================== */

/**
 * Unticks all checkboxes, removes checked styles, resets the progress bar,
 * and clears the saved state from localStorage.
 * @param {Event} event - Click event from the Reset link.
 */
function handleReset(event) {
  event.preventDefault();
  startClickCount = 0;
  startCookingBtn.textContent = "Start Cooking";

  const rows = ingredientList.querySelectorAll(".ingredient-row");
  rows.forEach((row) => {
    const cb = row.querySelector(".ingredient-checkbox");
    if (cb) cb.checked = false;
    row.classList.remove("is-checked");
  });

  const total = ingredientList.querySelectorAll(".ingredient-row").length;
  updateProgress(0, total);
  saveState();
}

/* =====================================================================
   START COOKING (with unticked guard)
   ===================================================================== */

/**
 * Handles the "Start Cooking" button click.
 * - If all ingredients are ticked, navigate immediately to cooking3.html.
 * - If some are unticked, the first click shows a warning; the second click navigates.
 */
function handleStartCooking() {
  const ticked = getTickedIndices().length;
  const total  = ingredientList.querySelectorAll(".ingredient-row").length;
  const unticked = total - ticked;

  // All ticked (or empty list): go straight to cooking
  if (unticked === 0) {
    navigateToCooking();
    return;
  }

  // First click: warn user
  if (startClickCount === 0) {
    startClickCount = 1;
    const word = unticked === 1 ? "ingredient is" : "ingredients are";
    startCookingBtn.textContent = `${unticked} ${word} still unticked. Click again to start anyway.`;
    return;
  }

  // Second click: start regardless
  navigateToCooking();
}

/**
 * Navigates the browser to cooking3.html with the current recipe slug/id.
 */
function navigateToCooking() {
  window.location.href = `cooking3.html?recipe=${encodeURIComponent(activeSlug)}`;
}

/* =====================================================================
   INITIALISATION
   ===================================================================== */

/**
 * Entry point: loads the recipe, sets up the page, renders content,
 * restores saved state, and wires up all event listeners.
 */
function initChecklistPage() {
  // Hamburger menu
  navToggle.addEventListener("click", toggleMobileMenu);

  // Determine which recipe to show
  loadActiveRecipe();

  // Update hero subtitle with the recipe title
  heroSubtitleEl.textContent = `Get everything ready before you start: ${activeTitle}`;

  // Set base servings from data
  if (!isUserRecipe && activeData) {
    baseServings    = activeData.servings || 4;
    currentServings = baseServings;
    servingsValueEl.textContent = String(currentServings);
  }

  // Hide servings control for user-submitted recipes
  if (isUserRecipe) {
    servingsControl.hidden = true;
  }

  // Render ingredient list
  renderIngredients();

  // Restore saved state (servings + ticked items) — must happen after render
  restoreState();

  // Recount ticked after restore
  const rows   = ingredientList.querySelectorAll(".ingredient-row");
  const ticked = Array.from(rows).filter((r) => r.querySelector(".ingredient-checkbox").checked).length;
  updateProgress(ticked, rows.length);

  // Render guides grid
  renderGuides();

  // Servings buttons (not available for user recipes)
  if (!isUserRecipe) {
    servingsDownBtn.addEventListener("click", decrementServings);
    servingsUpBtn.addEventListener("click",   incrementServings);
  }

  // Reset link
  resetLink.addEventListener("click", handleReset);

  // Start Cooking button
  startCookingBtn.addEventListener("click", handleStartCooking);
}

document.addEventListener("DOMContentLoaded", initChecklistPage);
