const SUBMITTED_STORAGE_KEY = "recipeJarSubmitted";
const SAVED_STORAGE_KEY = "recipeJarSaved";
const ROWS_PER_PAGE = 5;

let sortDirection = "desc";
let currentPage = 1;
let pendingDeleteId = null;
let pendingEditId = null;
let deleteModalInstance = null;
let editModalInstance = null;
let editToastInstance = null;

// Check that a submitted recipe entry has the expected fields before rendering.
function isValidSubmittedItem(item) {
  return (
    item &&
    typeof item === "object" &&
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.date === "string" &&
    (item.status === "Published" || item.status === "Pending Approval")
  );
}

// Read submitted recipes from localStorage, seeding defaultSubmitted on first visit only.
function getSubmitted() {
  try {
    const rawValue = localStorage.getItem(SUBMITTED_STORAGE_KEY);

    // First visit: key does not exist yet, so seed with defaultSubmitted
    if (rawValue === null) {
      const seeded = defaultSubmitted.map(function (recipe) {
        return Object.assign({}, recipe);
      });
      saveSubmitted(seeded);
      return seeded;
    }

    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) {
      return [];
    }

    // Safely filter out any malformed entries
    return parsed.filter(isValidSubmittedItem);
  } catch (error) {
    return [];
  }
}

// Save the submitted recipes array to localStorage.
function saveSubmitted(list) {
  try {
    localStorage.setItem(SUBMITTED_STORAGE_KEY, JSON.stringify(list));
  } catch (error) {
    // Ignore storage errors if quota or privacy mode blocks writing
  }
}

// Format an ISO date string (YYYY-MM-DD) as DD/MM/YYYY for display.
function formatDate(isoDate) {
  const parts = isoDate.split("-");
  if (parts.length !== 3) {
    return isoDate;
  }
  return parts[2] + "/" + parts[1] + "/" + parts[0];
}

// Announce status updates politely for screen reader users.
function announceStatus(message) {
  const liveRegion = document.getElementById("live-status");
  if (liveRegion) {
    liveRegion.textContent = message;
  }
}

// Update the "Saved (n)" badge in the navbar from localStorage.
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

// Calculate total, published, and pending counts and display the summary line.
function renderSummary() {
  const summaryElement = document.getElementById("summary-line");
  if (!summaryElement) {
    return;
  }

  const recipes = getSubmitted();
  const total = recipes.length;
  let publishedCount = 0;
  let pendingCount = 0;

  recipes.forEach(function (recipe) {
    if (recipe.status === "Published") {
      publishedCount += 1;
    } else if (recipe.status === "Pending Approval") {
      pendingCount += 1;
    }
  });

  const recipeWord = total === 1 ? "recipe" : "recipes";
  summaryElement.textContent =
    "You have submitted " +
    total +
    " " +
    recipeWord +
    ": " +
    publishedCount +
    " published, " +
    pendingCount +
    " pending approval.";
}

// Return submitted recipes sorted according to the current sortDirection.
function getSortedRecipes() {
  const recipes = getSubmitted().slice();
  recipes.sort(function (a, b) {
    if (sortDirection === "desc") {
      return b.date.localeCompare(a.date);
    }
    return a.date.localeCompare(b.date);
  });
  return recipes;
}

// Render the submitted recipes table for the current page, or show the empty state.
function renderTable() {
  const tableCard = document.getElementById("table-card");
  const tbody = document.getElementById("submitted-tbody");
  const emptyState = document.getElementById("empty-state");
  const paginationNav = document.getElementById("pagination-nav");

  if (!tableCard || !tbody || !emptyState || !paginationNav) {
    return;
  }

  const sortedRecipes = getSortedRecipes();
  tbody.innerHTML = "";

  // Handle empty state when there are no submitted recipes
  if (sortedRecipes.length === 0) {
    tableCard.classList.add("d-none");
    paginationNav.classList.add("d-none");
    emptyState.classList.remove("d-none");
    return;
  }

  tableCard.classList.remove("d-none");
  paginationNav.classList.remove("d-none");
  emptyState.classList.add("d-none");

  const totalPages = Math.ceil(sortedRecipes.length / ROWS_PER_PAGE);
  if (currentPage > totalPages) {
    currentPage = totalPages;
  }
  if (currentPage < 1) {
    currentPage = 1;
  }

  const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
  const pageItems = sortedRecipes.slice(startIndex, startIndex + ROWS_PER_PAGE);

  pageItems.forEach(function (recipe) {
    const row = document.createElement("tr");

    // Recipe Name cell
    const nameCell = document.createElement("td");
    nameCell.className = "recipe-name-cell";
    nameCell.setAttribute("data-label", "Recipe Name");
    nameCell.textContent = recipe.name;

    // Date cell (DD/MM/YYYY)
    const dateCell = document.createElement("td");
    dateCell.setAttribute("data-label", "Date");
    dateCell.textContent = formatDate(recipe.date);

    // Status badge cell
    const statusCell = document.createElement("td");
    statusCell.setAttribute("data-label", "Status");
    const badge = document.createElement("span");
    const isPublished = recipe.status === "Published";
    badge.className = isPublished
      ? "status-badge status-published"
      : "status-badge status-pending";
    badge.textContent = recipe.status;
    statusCell.appendChild(badge);

    // Actions cell (Edit and Delete buttons)
    const actionsCell = document.createElement("td");
    actionsCell.setAttribute("data-label", "Actions");
    const actionGroup = document.createElement("div");
    actionGroup.className = "action-group";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-row-action btn-edit";
    editBtn.setAttribute("aria-label", "Edit " + recipe.name);
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", function () {
      openEditModal(recipe.id);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-row-action btn-delete";
    deleteBtn.setAttribute("aria-label", "Delete " + recipe.name);
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", function () {
      openDeleteModal(recipe.id);
    });

    actionGroup.appendChild(editBtn);
    actionGroup.appendChild(deleteBtn);
    actionsCell.appendChild(actionGroup);

    row.appendChild(nameCell);
    row.appendChild(dateCell);
    row.appendChild(statusCell);
    row.appendChild(actionsCell);
    tbody.appendChild(row);
  });
}

// Render pagination controls (previous arrow, page numbers, next arrow) for 5 rows per page.
function renderPagination() {
  const paginationList = document.getElementById("pagination-list");
  const paginationNav = document.getElementById("pagination-nav");
  if (!paginationList || !paginationNav) {
    return;
  }

  const totalItems = getSubmitted().length;
  paginationList.innerHTML = "";

  if (totalItems === 0) {
    paginationNav.classList.add("d-none");
    return;
  }

  const totalPages = Math.ceil(totalItems / ROWS_PER_PAGE);
  paginationNav.classList.remove("d-none");

  // Previous page button
  const prevItem = document.createElement("li");
  prevItem.className = currentPage === 1 ? "page-item disabled" : "page-item";
  const prevBtn = document.createElement("button");
  prevBtn.type = "button";
  prevBtn.className = "page-link";
  prevBtn.setAttribute("aria-label", "Previous page");
  prevBtn.innerHTML = "&laquo;";
  prevBtn.disabled = currentPage === 1;
  prevBtn.addEventListener("click", function () {
    if (currentPage > 1) {
      currentPage -= 1;
      renderTable();
      renderPagination();
      announceStatus("Page " + currentPage + " of " + totalPages);
    }
  });
  prevItem.appendChild(prevBtn);
  paginationList.appendChild(prevItem);

  // Numbered page buttons
  for (let page = 1; page <= totalPages; page += 1) {
    const pageItem = document.createElement("li");
    pageItem.className = page === currentPage ? "page-item active" : "page-item";

    const pageBtn = document.createElement("button");
    pageBtn.type = "button";
    pageBtn.className = "page-link";
    pageBtn.textContent = String(page);
    pageBtn.setAttribute("aria-label", "Page " + page);
    if (page === currentPage) {
      pageBtn.setAttribute("aria-current", "page");
    }

    pageBtn.addEventListener("click", function () {
      currentPage = page;
      renderTable();
      renderPagination();
      announceStatus("Page " + currentPage + " of " + totalPages);
    });

    pageItem.appendChild(pageBtn);
    paginationList.appendChild(pageItem);
  }

  // Next page button
  const nextItem = document.createElement("li");
  nextItem.className = currentPage === totalPages ? "page-item disabled" : "page-item";
  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.className = "page-link";
  nextBtn.setAttribute("aria-label", "Next page");
  nextBtn.innerHTML = "&raquo;";
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.addEventListener("click", function () {
    if (currentPage < totalPages) {
      currentPage += 1;
      renderTable();
      renderPagination();
      announceStatus("Page " + currentPage + " of " + totalPages);
    }
  });
  nextItem.appendChild(nextBtn);
  paginationList.appendChild(nextItem);
}

// Toggle date sort order between newest-first and oldest-first and re-render.
function sortByDate() {
  sortDirection = sortDirection === "desc" ? "asc" : "desc";
  currentPage = 1;

  const dateHeader = document.getElementById("date-header");
  const sortArrow = document.getElementById("sort-arrow");

  if (dateHeader) {
    dateHeader.setAttribute(
      "aria-sort",
      sortDirection === "desc" ? "descending" : "ascending"
    );
  }
  if (sortArrow) {
    sortArrow.innerHTML = sortDirection === "desc" ? "&#8595;" : "&#8593;";
  }

  renderTable();
  renderPagination();
  announceStatus(
    sortDirection === "desc"
      ? "Sorted by date, newest first."
      : "Sorted by date, oldest first."
  );
}

// Open the delete confirmation modal for the chosen recipe.
function openDeleteModal(recipeId) {
  const recipes = getSubmitted();
  const recipe = recipes.find(function (item) {
    return item.id === recipeId;
  });

  if (!recipe) {
    return;
  }

  pendingDeleteId = recipe.id;
  const messageEl = document.getElementById("delete-modal-message");
  if (messageEl) {
    messageEl.textContent = "Delete " + recipe.name + "? This cannot be undone.";
  }

  if (deleteModalInstance) {
    deleteModalInstance.show();
  }
}

// Permanently delete the selected recipe, adjust pagination if needed, and update UI.
function confirmDelete() {
  if (!pendingDeleteId) {
    return;
  }

  const currentList = getSubmitted();
  const updatedList = currentList.filter(function (item) {
    return item.id !== pendingDeleteId;
  });

  pendingDeleteId = null;
  saveSubmitted(updatedList);

  // Move to previous page if deleting left the current page empty
  const totalPages = Math.max(1, Math.ceil(updatedList.length / ROWS_PER_PAGE));
  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  if (deleteModalInstance) {
    deleteModalInstance.hide();
  }

  renderSummary();
  renderTable();
  renderPagination();
  announceStatus("Recipe deleted");
}

// Validate the edit recipe name field (required, trimmed, 3 to 60 characters).
function validateEditNameInput() {
  const input = document.getElementById("edit-recipe-name");
  const errorBox = document.getElementById("edit-name-error");
  if (!input || !errorBox) {
    return false;
  }

  const trimmed = input.value.trim();
  let errorMessage = "";

  if (trimmed.length === 0) {
    errorMessage = "Recipe name is required.";
  } else if (trimmed.length < 3 || trimmed.length > 60) {
    errorMessage = "Recipe name must be between 3 and 60 characters.";
  }

  if (errorMessage) {
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    errorBox.textContent = errorMessage;
    errorBox.classList.remove("d-none");
    return false;
  }

  input.classList.remove("is-invalid");
  input.setAttribute("aria-invalid", "false");
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
  return true;
}

// Open the edit modal pre-filled with the selected recipe's name.
function openEditModal(recipeId) {
  const recipes = getSubmitted();
  const recipe = recipes.find(function (item) {
    return item.id === recipeId;
  });

  if (!recipe) {
    return;
  }

  pendingEditId = recipe.id;
  const input = document.getElementById("edit-recipe-name");
  const errorBox = document.getElementById("edit-name-error");

  if (input) {
    input.value = recipe.name;
    input.classList.remove("is-invalid");
    input.setAttribute("aria-invalid", "false");
  }
  if (errorBox) {
    errorBox.textContent = "";
    errorBox.classList.add("d-none");
  }

  if (editModalInstance) {
    editModalInstance.show();
  }
}

// Validate and save the edited recipe name, setting Published recipes to Pending Approval.
function saveEdit(event) {
  event.preventDefault();

  if (!pendingEditId || !validateEditNameInput()) {
    return;
  }

  const input = document.getElementById("edit-recipe-name");
  const trimmedName = input.value.trim();
  const recipes = getSubmitted();

  const updatedList = recipes.map(function (item) {
    if (item.id !== pendingEditId) {
      return item;
    }
    return Object.assign({}, item, {
      name: trimmedName,
      status: item.status === "Published" ? "Pending Approval" : item.status
    });
  });

  pendingEditId = null;
  saveSubmitted(updatedList);

  if (editModalInstance) {
    editModalInstance.hide();
  }

  renderSummary();
  renderTable();
  renderPagination();
  announceStatus("Changes saved. Recipe is pending approval.");

  if (editToastInstance) {
    editToastInstance.show();
  }
}

// Initialize modals, event listeners, and initial table render after DOM loads.
function initSubmittedPage() {
  const deleteModalEl = document.getElementById("delete-modal");
  const editModalEl = document.getElementById("edit-modal");
  const editToastEl = document.getElementById("edit-toast");

  if (window.bootstrap) {
    if (deleteModalEl) {
      deleteModalInstance = new bootstrap.Modal(deleteModalEl);
    }
    if (editModalEl) {
      editModalInstance = new bootstrap.Modal(editModalEl);
      editModalEl.addEventListener("shown.bs.modal", function () {
        const input = document.getElementById("edit-recipe-name");
        if (input) {
          input.focus();
        }
      });
    }
    if (editToastEl) {
      editToastInstance = new bootstrap.Toast(editToastEl, { delay: 4000 });
    }
  }

  const sortBtn = document.getElementById("sort-date-btn");
  if (sortBtn) {
    sortBtn.addEventListener("click", sortByDate);
  }

  const confirmDeleteBtn = document.getElementById("confirm-delete-btn");
  if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener("click", confirmDelete);
  }

  const editForm = document.getElementById("edit-form");
  if (editForm) {
    editForm.addEventListener("submit", saveEdit);
  }

  const editInput = document.getElementById("edit-recipe-name");
  if (editInput) {
    editInput.addEventListener("input", validateEditNameInput);
  }

  updateNavBadge();
  renderSummary();
  renderTable();
  renderPagination();
}

document.addEventListener("DOMContentLoaded", initSubmittedPage);
