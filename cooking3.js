"use strict";

/* =====================================================================
   cooking3.js — Member 3 (26i-3160) — Cooking Mode page logic
   Handles: recipe loading (URL ?recipe=<slug|id>), step display,
   countdown timer, progress bar, localStorage state save/restore.
   NO images, NO confetti, NO overlay animations.
   ===================================================================== */

/* ---------- Constants ---------- */
const RECIPES_KEY        = "recipes";
const COOKING_STATE_KEY  = "recipeJarCookingState";
const DEFAULT_STEP_MINUTES = 10;
const DEFAULT_SLUG       = "chicken-karahi";

/* ---------- State ---------- */
let activeRecipe     = null;  // { id, title, steps: [{text, minutes}] }
let currentStepIndex = 0;
let remainingSeconds = 0;
let timerIntervalId  = null;  // only one interval ever runs at a time

/* ---------- Cached DOM ---------- */
const navToggle        = document.getElementById("nav-toggle");
const navMenu          = document.getElementById("nav-menu");
const storageAlert     = document.getElementById("storage-alert");
const recipeNotice     = document.getElementById("recipe-notice");
const heroTitleEl      = document.getElementById("hero-title-el");

const stepTextEl       = document.getElementById("step-text");
const timerValueEl     = document.getElementById("timer-value");
const timerStatusEl    = document.getElementById("timer-status");
const startTimerBtn    = document.getElementById("start-timer-btn");
const pauseTimerBtn    = document.getElementById("pause-timer-btn");
const resetTimerBtn    = document.getElementById("reset-timer-btn");

const progressTextEl   = document.getElementById("progress-text");
const progressTrackEl  = document.getElementById("progress-track");
const progressFillEl   = document.getElementById("progress-fill");
const restartLink      = document.getElementById("restart-link");

const prevBtn          = document.getElementById("prev-btn");
const nextBtn          = document.getElementById("next-btn");
const completionBanner = document.getElementById("completion-banner");

/* =====================================================================
   HAMBURGER MENU
   ===================================================================== */

/**
 * Toggles the mobile hamburger menu open and closed.
 * Updates aria-expanded to match the new state.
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
 * Shows a notice when falling back to the default chicken-karahi recipe.
 * @param {string} message - Notice message.
 */
function showRecipeNotice(message) {
  recipeNotice.textContent = message;
  recipeNotice.hidden = false;
}

/**
 * Safely reads and parses JSON from localStorage.
 * Returns the fallback value if storage is unavailable or the key is missing.
 * @param {string} key - localStorage key.
 * @param {*} fallback - Value returned on failure.
 * @returns {*} Parsed value or fallback.
 */
function safeReadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    showStorageAlert("Browser storage is unavailable. Step progress cannot be saved.");
    return fallback;
  }
}

/**
 * Safely writes JSON to localStorage.
 * Shows an alert if storage is unavailable.
 * @param {string} key - localStorage key.
 * @param {*} value - Value to serialise and store.
 */
function safeWriteStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    showStorageAlert("Browser storage is unavailable. Step progress cannot be saved.");
  }
}

/* =====================================================================
   RECIPE LOADING
   ===================================================================== */

/**
 * Parses a step duration from its text (e.g. "15 minutes"), defaulting to 10.
 * @param {string} text - Step instruction text.
 * @returns {number} Duration in whole minutes (at least 1).
 */
function extractMinutesFromText(text) {
  const match = text.match(/(\d+)\s*(?:minutes?|mins?)\b/i);
  if (match) {
    const parsed = parseInt(match[1], 10);
    if (parsed > 0) return parsed;
  }
  return DEFAULT_STEP_MINUTES;
}

/**
 * Builds a normalised recipe object from a user-submitted recipe stored in localStorage.
 * Returns null when the recipe has no usable instructions.
 * @param {Object} saved - Recipe object from the "recipes" localStorage array.
 * @returns {Object|null} Normalised { id, title, steps } or null.
 */
function buildRecipeFromSaved(saved) {
  if (!saved || !Array.isArray(saved.instructions)) return null;

  const cleanSteps = saved.instructions
    .map((line) => (typeof line === "string" ? line.trim() : ""))
    .filter((line) => line.length > 0)
    .map((line) => ({ text: line, minutes: extractMinutesFromText(line) }));

  if (cleanSteps.length === 0) return null;

  return {
    id:    saved.id,
    title: (typeof saved.title === "string" && saved.title.trim()) ? saved.title.trim() : "Untitled Recipe",
    steps: cleanSteps
  };
}

/**
 * Loads the recipe for cooking based on the URL query ?recipe=<slug|id>.
 * Priority: 1) user-submitted recipe in localStorage "recipes"
 *           2) entry in RECIPE_STEPS (recipe-steps3.js)
 *           3) fall back to chicken-karahi default from RECIPE_STEPS
 * Sets the global `activeRecipe`.
 */
function loadActiveRecipe() {
  const params       = new URLSearchParams(window.location.search);
  const requestedSlug = params.get("recipe");

  // No query param → show default
  if (!requestedSlug) {
    activeRecipe = buildRecipeFromSteps(DEFAULT_SLUG);
    return;
  }

  // 1. Try user-submitted recipes in localStorage
  const savedRecipes = safeReadStorage(RECIPES_KEY, []);
  if (Array.isArray(savedRecipes)) {
    const matched = savedRecipes.find((item) => String(item.id) === String(requestedSlug));
    if (matched) {
      const normalized = buildRecipeFromSaved(matched);
      if (normalized) { activeRecipe = normalized; return; }
      // Recipe found but has no steps → fall back
      showRecipeNotice("This recipe has no cooking steps yet. Showing the default Chicken Karahi recipe.");
      activeRecipe = buildRecipeFromSteps(DEFAULT_SLUG);
      return;
    }
  }

  // 2. Try RECIPE_STEPS from recipe-steps3.js
  if (typeof RECIPE_STEPS === "object" && RECIPE_STEPS !== null && RECIPE_STEPS[requestedSlug]) {
    activeRecipe = buildRecipeFromSteps(requestedSlug);
    return;
  }

  // 3. Unknown slug → fall back to default
  showRecipeNotice(`Recipe "${requestedSlug}" not found. Showing the default Chicken Karahi recipe.`);
  activeRecipe = buildRecipeFromSteps(DEFAULT_SLUG);
}

/**
 * Wraps a RECIPE_STEPS entry into the { id, title, steps } format used internally.
 * Falls back to chicken-karahi if the requested slug is missing.
 * @param {string} slug - Recipe slug key in RECIPE_STEPS.
 * @returns {Object} Normalised recipe object.
 */
function buildRecipeFromSteps(slug) {
  const data = (typeof RECIPE_STEPS === "object" && RECIPE_STEPS !== null) ? RECIPE_STEPS[slug] : null;
  if (!data) {
    // Last-resort hardcoded default (matches the first step in the cooking3 task spec)
    return {
      id:    "chicken-karahi",
      title: "Chicken Karahi",
      steps: [
        { text: "Heat oil in a karahi over medium flame. Add chicken and fry until golden brown.", minutes: 15 },
        { text: "Add chopped tomatoes and ginger-garlic paste, then cook until tomatoes soften.", minutes: 8 },
        { text: "Stir in red chilli powder, turmeric, cumin, coriander and salt; cook until oil separates.", minutes: 6 },
        { text: "Cover and simmer on low heat until the chicken is tender and cooked through.", minutes: 12 },
        { text: "Garnish with julienned ginger, green chillies and fresh coriander before serving.", minutes: 2 }
      ]
    };
  }
  return { id: slug, title: data.title, steps: data.steps };
}

/* =====================================================================
   COOKING STATE (localStorage per recipe)
   ===================================================================== */

/**
 * Saves the current recipe id and step index to localStorage so the user
 * can resume where they left off after a page reload.
 */
function saveCookingState() {
  safeWriteStorage(COOKING_STATE_KEY, {
    recipeId:  activeRecipe.id,
    stepIndex: currentStepIndex
  });
}

/**
 * Restores the saved step index from localStorage if it matches the active recipe.
 * Falls back to step 0 if the saved state is for a different recipe or is invalid.
 */
function restoreCookingState() {
  const savedState = safeReadStorage(COOKING_STATE_KEY, null);
  if (!savedState || typeof savedState !== "object") { currentStepIndex = 0; return; }

  const sameRecipe = String(savedState.recipeId) === String(activeRecipe.id);
  const idx = Number(savedState.stepIndex);
  if (sameRecipe && Number.isInteger(idx) && idx >= 0 && idx < activeRecipe.steps.length) {
    currentStepIndex = idx;
  } else {
    currentStepIndex = 0;
  }
}

/**
 * Removes the saved cooking state from localStorage, used by the Restart link.
 */
function clearCookingState() {
  try { localStorage.removeItem(COOKING_STATE_KEY); } catch (err) {
    showStorageAlert("Browser storage is unavailable.");
  }
}

/* =====================================================================
   TIMER
   ===================================================================== */

/**
 * Formats a total number of seconds as a "MM:SS" string.
 * @param {number} totalSeconds - Non-negative integer.
 * @returns {string} e.g. "15:00" or "04:09".
 */
function formatTime(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * Plays a short audible beep via the Web Audio API when a step timer finishes.
 * Wrapped in try/catch because the browser may block autoplay.
 */
function playBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx        = new AudioCtx();
    const oscillator = ctx.createOscillator();
    const gain       = ctx.createGain();
    oscillator.type            = "sine";
    oscillator.frequency.value = 880;
    gain.gain.value            = 0.15;
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.35);
  } catch (err) {
    // Silently ignore if audio is blocked
  }
}

/**
 * Clears the active countdown interval so timers never stack.
 */
function stopTimer() {
  if (timerIntervalId !== null) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
  }
}

/**
 * Resets the timer display to the current step's full duration.
 * Also stops any running countdown.
 */
function loadStepTimer() {
  stopTimer();
  const step    = activeRecipe.steps[currentStepIndex];
  const minutes = (step && step.minutes > 0) ? step.minutes : DEFAULT_STEP_MINUTES;
  remainingSeconds       = minutes * 60;
  timerValueEl.textContent = formatTime(remainingSeconds);
  timerStatusEl.textContent = "";
}

/**
 * Starts the 1-second countdown. Guards against stacking multiple intervals
 * by returning immediately if one is already running or time has run out.
 */
function startTimer() {
  if (timerIntervalId !== null || remainingSeconds <= 0) return;
  timerStatusEl.textContent = "";
  timerIntervalId = setInterval(() => {
    remainingSeconds -= 1;
    timerValueEl.textContent = formatTime(remainingSeconds);
    if (remainingSeconds <= 0) {
      stopTimer();
      timerStatusEl.textContent = "Time's up!";
      playBeep();
    }
  }, 1000);
}

/**
 * Pauses the countdown while keeping the remaining time intact.
 */
function pauseTimer() {
  stopTimer();
}

/**
 * Resets the timer back to the current step's full duration.
 */
function resetTimer() {
  loadStepTimer();
}

/* =====================================================================
   RENDER
   ===================================================================== */

/**
 * Renders the current step: updates step text, progress bar, nav buttons,
 * hero title, document title, and loads the step timer.
 * Also saves the step index to localStorage.
 */
function renderStep() {
  const totalSteps  = activeRecipe.steps.length;
  const currentStep = activeRecipe.steps[currentStepIndex];
  const stepNumber  = currentStepIndex + 1;

  // Update hero band title and document title
  const heroText = `Cooking Mode: ${activeRecipe.title}`;
  heroTitleEl.textContent = heroText;
  document.title          = `${heroText} — Recipe Jar`;

  // Step text with step number prefix
  stepTextEl.textContent = `${stepNumber}. ${currentStep.text}`;

  // Progress bar
  progressTextEl.textContent = `Progress: ${stepNumber} of ${totalSteps} Steps`;
  const percent = (stepNumber / totalSteps) * 100;
  progressFillEl.style.width = `${percent}%`;
  progressTrackEl.setAttribute("aria-valuemax", String(totalSteps));
  progressTrackEl.setAttribute("aria-valuenow", String(stepNumber));

  // Nav buttons
  prevBtn.disabled = (currentStepIndex === 0);
  nextBtn.textContent = (currentStepIndex === totalSteps - 1) ? "Finish Cooking" : "Next Step >";

  // Hide completion banner when navigating away from the finish state
  completionBanner.hidden = true;

  loadStepTimer();
  saveCookingState();
}

/* =====================================================================
   NAVIGATION
   ===================================================================== */

/**
 * Moves to the previous step if the user is not already on step 1.
 */
function handlePrevStep() {
  if (currentStepIndex <= 0) return;
  currentStepIndex -= 1;
  renderStep();
}

/**
 * Advances to the next step, or shows the inline completion message on the last step.
 * No overlay, no animation — just a simple in-card message with a "Back to Home" link.
 */
function handleNextStep() {
  const lastIndex = activeRecipe.steps.length - 1;
  if (currentStepIndex < lastIndex) {
    currentStepIndex += 1;
    renderStep();
    return;
  }
  // Last step: show completion banner inline
  stopTimer();
  completionBanner.hidden = false;
}

/**
 * Clears saved progress from localStorage and restarts cooking from step 1.
 * @param {MouseEvent} event - Click event from the Restart link.
 */
function handleRestart(event) {
  event.preventDefault();
  clearCookingState();
  currentStepIndex = 0;
  renderStep();
}

/* =====================================================================
   INITIALISATION
   ===================================================================== */

/**
 * Initialises the cooking page: loads the recipe, restores saved progress,
 * renders the first (or saved) step, and wires up all event listeners.
 */
function initCookingPage() {
  // Hamburger menu
  navToggle.addEventListener("click", toggleMobileMenu);

  // Load recipe from URL slug/id
  loadActiveRecipe();

  // Guard: if recipe has no usable steps, fall back to default
  if (!activeRecipe || !Array.isArray(activeRecipe.steps) || activeRecipe.steps.length === 0) {
    activeRecipe = buildRecipeFromSteps(DEFAULT_SLUG);
  }

  // Restore step from localStorage (so user can resume after reload)
  restoreCookingState();

  // Render the initial step
  renderStep();

  // Timer buttons
  startTimerBtn.addEventListener("click", startTimer);
  pauseTimerBtn.addEventListener("click", pauseTimer);
  resetTimerBtn.addEventListener("click", resetTimer);

  // Step navigation
  prevBtn.addEventListener("click", handlePrevStep);
  nextBtn.addEventListener("click", handleNextStep);
  restartLink.addEventListener("click", handleRestart);
}

document.addEventListener("DOMContentLoaded", initCookingPage);
