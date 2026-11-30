const PROFILE_STORAGE_KEY = "recipeJarProfile";
const SAVED_STORAGE_KEY = "recipeJarSaved";
const DEFAULT_PREFERENCES = ["Spicy", "Desi"];

let saveToastInstance = null;

// Read the saved profile from localStorage, falling back to defaults if missing or corrupted.
function getProfile() {
  const defaultProfile = {
    name: "",
    email: "",
    preferences: DEFAULT_PREFERENCES.slice()
  };

  try {
    const rawValue = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (rawValue === null) {
      return defaultProfile;
    }

    const parsed = JSON.parse(rawValue);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return defaultProfile;
    }

    return {
      name: typeof parsed.name === "string" ? parsed.name : "",
      email: typeof parsed.email === "string" ? parsed.email : "",
      preferences: Array.isArray(parsed.preferences)
        ? parsed.preferences.filter(function (pref) {
            return typeof pref === "string";
          })
        : DEFAULT_PREFERENCES.slice()
    };
  } catch (error) {
    return defaultProfile;
  }
}

// Save the profile object (name, email, preferences only — never passwords) to localStorage.
function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    // Ignore storage errors if quota or privacy mode blocks writing
  }
}

// Announce status or error updates politely for screen reader users.
function announceStatus(message) {
  const liveRegion = document.getElementById("live-status");
  if (liveRegion) {
    liveRegion.textContent = message;
  }
}

// Update the "Saved (n)" badge in the top navbar from localStorage.
function updateNavBadge() {
  const badge = document.getElementById("nav-saved-count");
  if (!badge) {
    return;
  }

  let count = 0;
  try {
    const rawValue = localStorage.getItem(SAVED_STORAGE_KEY);
    if (rawValue !== null) {
      const parsed = JSON.parse(rawValue);
      if (Array.isArray(parsed)) {
        count = parsed.length;
      }
    }
  } catch (error) {
    count = 0;
  }

  badge.textContent = "(" + count + ")";
}

// Read the currently checked dietary preference values from the checkboxes.
function getCheckedPreferences() {
  const checkboxes = document.querySelectorAll('input[name="preferences"]');
  const selected = [];
  checkboxes.forEach(function (box) {
    if (box.checked) {
      selected.push(box.value);
    }
  });
  return selected;
}

// Show or hide the friendly hint when zero dietary preferences are checked.
function updatePreferencesHint() {
  const hintEl = document.getElementById("preferences-hint");
  if (!hintEl) {
    return;
  }
  const hasAny = getCheckedPreferences().length > 0;
  if (hasAny) {
    hintEl.classList.add("d-none");
  } else {
    hintEl.classList.remove("d-none");
  }
}

// Pre-fill the form inputs, checkboxes, avatar, and completeness bar from saved data.
function fillForm() {
  const profile = getProfile();
  const nameInput = document.getElementById("profile-name");
  const emailInput = document.getElementById("profile-email");
  const checkboxes = document.querySelectorAll('input[name="preferences"]');

  if (nameInput) {
    nameInput.value = profile.name;
  }
  if (emailInput) {
    emailInput.value = profile.email;
  }

  checkboxes.forEach(function (box) {
    box.checked = profile.preferences.indexOf(box.value) !== -1;
  });

  updatePreferencesHint();
  updateAvatar();
  updateCompleteness();
}

// Apply valid/invalid styling, aria attributes, and error message text to an input.
function setFieldState(input, errorBox, errorMessage) {
  if (!input || !errorBox) {
    return;
  }

  if (errorMessage) {
    input.classList.remove("is-valid");
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    errorBox.textContent = errorMessage;
    errorBox.classList.remove("d-none");
  } else {
    input.classList.remove("is-invalid");
    input.classList.add("is-valid");
    input.setAttribute("aria-invalid", "false");
    errorBox.textContent = "";
    errorBox.classList.add("d-none");
  }
}

// Validate Name (required, trimmed, 2-40 characters, letters and spaces only).
function validateName() {
  const input = document.getElementById("profile-name");
  const errorBox = document.getElementById("name-error");
  if (!input || !errorBox) {
    return false;
  }

  const trimmed = input.value.trim();
  let errorMessage = "";

  if (trimmed.length === 0) {
    errorMessage = "Name is required.";
  } else if (trimmed.length < 2 || trimmed.length > 40) {
    errorMessage = "Name must be between 2 and 40 characters.";
  } else if (!/^[A-Za-z ]+$/.test(trimmed)) {
    errorMessage = "Name can contain letters and spaces only.";
  }

  setFieldState(input, errorBox, errorMessage);
  return errorMessage === "";
}

// Validate Email Address (required, valid email format).
function validateEmail() {
  const input = document.getElementById("profile-email");
  const errorBox = document.getElementById("email-error");
  if (!input || !errorBox) {
    return false;
  }

  const trimmed = input.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let errorMessage = "";

  if (trimmed.length === 0) {
    errorMessage = "Email address is required.";
  } else if (!emailPattern.test(trimmed)) {
    errorMessage = "Please enter a valid email address (e.g. name@example.com).";
  }

  setFieldState(input, errorBox, errorMessage);
  return errorMessage === "";
}

// Validate optional Change Password (if not empty: 8+ chars, 1 uppercase, 1 number).
function validatePassword() {
  const input = document.getElementById("profile-password");
  const errorBox = document.getElementById("password-error");
  if (!input || !errorBox) {
    return false;
  }

  const value = input.value;

  // Empty password is valid because changing it is optional
  if (value.length === 0) {
    input.classList.remove("is-invalid", "is-valid");
    input.setAttribute("aria-invalid", "false");
    errorBox.textContent = "";
    errorBox.classList.add("d-none");
    return true;
  }

  let errorMessage = "";
  if (value.length < 8) {
    errorMessage = "Password must be at least 8 characters long.";
  } else if (!/[A-Z]/.test(value)) {
    errorMessage = "Password must include at least one uppercase letter.";
  } else if (!/[0-9]/.test(value)) {
    errorMessage = "Password must include at least one number.";
  }

  setFieldState(input, errorBox, errorMessage);
  return errorMessage === "";
}

// Calculate a simple 0-4 password strength score (length 8+, uppercase, number, symbol).
function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) {
    score += 1;
  }
  if (/[A-Z]/.test(password)) {
    score += 1;
  }
  if (/[0-9]/.test(password)) {
    score += 1;
  }
  if (/[^A-Za-z0-9]/.test(password)) {
    score += 1;
  }
  return score;
}

// Update the password strength bar and Weak/Medium/Strong label while typing.
function updateStrengthMeter() {
  const input = document.getElementById("profile-password");
  const bar = document.getElementById("strength-bar");
  const label = document.getElementById("strength-label");
  if (!input || !bar || !label) {
    return;
  }

  const password = input.value;
  bar.classList.remove("strength-weak", "strength-medium", "strength-strong");

  if (password.length === 0) {
    label.textContent = "Strength: Optional";
    return;
  }

  const score = getPasswordStrength(password);
  if (score <= 1) {
    bar.classList.add("strength-weak");
    label.textContent = "Strength: Weak";
  } else if (score <= 3) {
    bar.classList.add("strength-medium");
    label.textContent = "Strength: Medium";
  } else {
    bar.classList.add("strength-strong");
    label.textContent = "Strength: Strong";
  }
}

// Update the avatar circle with the user's initials or a person icon if name is empty.
function updateAvatar() {
  const nameInput = document.getElementById("profile-name");
  const personIcon = document.getElementById("avatar-person-icon");
  const initialsSpan = document.getElementById("avatar-initials");

  if (!nameInput || !personIcon || !initialsSpan) {
    return;
  }

  const trimmed = nameInput.value.trim();
  if (trimmed.length === 0) {
    initialsSpan.textContent = "";
    initialsSpan.classList.add("d-none");
    personIcon.classList.remove("d-none");
    return;
  }

  const words = trimmed.split(/\s+/);
  let initials = words[0].charAt(0).toUpperCase();
  if (words.length > 1) {
    initials += words[words.length - 1].charAt(0).toUpperCase();
  }

  initialsSpan.textContent = initials;
  initialsSpan.classList.remove("d-none");
  personIcon.classList.add("d-none");
}

// Calculate and render profile completeness (name, email, >=1 preference: 33%, 67%, 100%).
function updateCompleteness() {
  const fill = document.getElementById("completeness-fill");
  const percentText = document.getElementById("completeness-percent");
  const progressBar = document.getElementById("completeness-progressbar");

  if (!fill || !percentText || !progressBar) {
    return;
  }

  const saved = getProfile();
  let completedParts = 0;

  if (saved.name.trim().length > 0) {
    completedParts += 1;
  }
  if (saved.email.trim().length > 0) {
    completedParts += 1;
  }
  if (saved.preferences.length > 0) {
    completedParts += 1;
  }

  const percent = Math.round((completedParts / 3) * 100);
  fill.style.width = percent + "%";
  percentText.textContent = percent + "%";
  progressBar.setAttribute("aria-valuenow", String(percent));
}

// Toggle password visibility between masked dots and plain text.
function togglePasswordVisibility() {
  const input = document.getElementById("profile-password");
  const toggleBtn = document.getElementById("toggle-password-btn");
  if (!input || !toggleBtn) {
    return;
  }

  const isCurrentlyHidden = input.type === "password";
  input.type = isCurrentlyHidden ? "text" : "password";
  toggleBtn.textContent = isCurrentlyHidden ? "Hide" : "Show";
  toggleBtn.setAttribute("aria-pressed", isCurrentlyHidden ? "true" : "false");
  toggleBtn.setAttribute("aria-label", isCurrentlyHidden ? "Hide password" : "Show password");
}

// Validate all fields on submit, focus the first error if invalid, or save profile.
function handleSubmit(event) {
  event.preventDefault();

  const isNameValid = validateName();
  const isEmailValid = validateEmail();
  const isPasswordValid = validatePassword();

  if (!isNameValid || !isEmailValid || !isPasswordValid) {
    const firstInvalidId = !isNameValid
      ? "profile-name"
      : !isEmailValid
      ? "profile-email"
      : "profile-password";

    const firstInvalidEl = document.getElementById(firstInvalidId);
    if (firstInvalidEl) {
      firstInvalidEl.focus();
    }

    announceStatus("Please fix the highlighted errors before saving your profile.");
    return;
  }

  const nameInput = document.getElementById("profile-name");
  const emailInput = document.getElementById("profile-email");
  const passwordInput = document.getElementById("profile-password");

  const updatedProfile = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    preferences: getCheckedPreferences()
  };

  saveProfile(updatedProfile);

  // Password change is simulated: clear the field and never store it
  if (passwordInput) {
    passwordInput.value = "";
    passwordInput.type = "password";
    passwordInput.classList.remove("is-valid", "is-invalid");
    passwordInput.setAttribute("aria-invalid", "false");
  }

  const toggleBtn = document.getElementById("toggle-password-btn");
  if (toggleBtn) {
    toggleBtn.textContent = "Show";
    toggleBtn.setAttribute("aria-pressed", "false");
    toggleBtn.setAttribute("aria-label", "Show password");
  }

  updateStrengthMeter();
  updateAvatar();
  updateCompleteness();
  announceStatus("Profile saved successfully!");

  if (saveToastInstance) {
    saveToastInstance.show();
  }
}

// Initialize form values, event listeners, and Bootstrap toast after DOM loads.
function initProfilePage() {
  const toastEl = document.getElementById("save-toast");
  if (toastEl && window.bootstrap) {
    saveToastInstance = new bootstrap.Toast(toastEl, { delay: 4000 });
  }

  const nameInput = document.getElementById("profile-name");
  const emailInput = document.getElementById("profile-email");
  const passwordInput = document.getElementById("profile-password");
  const toggleBtn = document.getElementById("toggle-password-btn");
  const form = document.getElementById("profile-form");
  const checkboxes = document.querySelectorAll('input[name="preferences"]');

  if (nameInput) {
    nameInput.addEventListener("input", function () {
      updateAvatar();
      validateName();
    });
    nameInput.addEventListener("blur", validateName);
  }

  if (emailInput) {
    emailInput.addEventListener("input", validateEmail);
    emailInput.addEventListener("blur", validateEmail);
  }

  if (passwordInput) {
    passwordInput.addEventListener("input", function () {
      updateStrengthMeter();
      validatePassword();
    });
    passwordInput.addEventListener("blur", validatePassword);
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", togglePasswordVisibility);
  }

  checkboxes.forEach(function (box) {
    box.addEventListener("change", updatePreferencesHint);
  });

  if (form) {
    form.addEventListener("submit", handleSubmit);
  }

  updateNavBadge();
  fillForm();
}

document.addEventListener("DOMContentLoaded", initProfilePage);
