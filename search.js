const API_URL = "https://api-create-1.vercel.app/api/products";

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchFloatingLabel = document.getElementById("search-floating-label");
const searchSubmitBtn = document.getElementById("search-submit-btn");
const searchStatus = document.getElementById("search-status");
const searchResultsGrid = document.getElementById("search-results-grid");

let searchResults = [];

function updateSearchInputUI() {
  const hasText = searchInput.value.trim().length > 0;
  const isFocused = document.activeElement === searchInput;

  if (hasText || isFocused) {
    searchFloatingLabel.classList.remove("hidden");
    searchInput.placeholder = "";
  } else {
    searchFloatingLabel.classList.add("hidden");
    searchInput.placeholder = "Search";
  }

  if (hasText) {
    searchSubmitBtn.classList.remove("hidden");
    searchSubmitBtn.classList.add("flex");
  } else {
    searchSubmitBtn.classList.add("hidden");
    searchSubmitBtn.classList.remove("flex");
  }
}

function renderSearchResults() {
  searchResultsGrid.innerHTML = "";

  searchResults.forEach(function (product) {
    const card = document.createElement("a");
    card.href = "detail.htm?id=" + product.id;
    card.className = "block";

    card.innerHTML =
      '<div class="aspect-square w-full overflow-hidden bg-white">' +
      '<img src="' + product.image + '" alt="' + product.name + '" class="h-full w-full object-contain">' +
      "</div>" +
      '<h3 class="mt-2.5 text-[13px] font-bold leading-snug text-neutral-900 sm:text-[14px]">' +
      product.name +
      "</h3>" +
      '<p class="mt-1 text-[13px] text-neutral-700 sm:text-[14px]">' +
      "\u00A3 " + product.price +
      "</p>";

    searchResultsGrid.appendChild(card);
  });
}

function runSearch(rawQuery) {
  const query = rawQuery.trim();
  if (!query) {
    searchResults = [];
    searchResultsGrid.innerHTML = "";
    searchStatus.classList.add("hidden");
    return;
  }

  const newUrl = window.location.pathname + "?q=" + encodeURIComponent(query);
  window.history.replaceState(null, "", newUrl);

  searchStatus.textContent = "Searching...";
  searchStatus.classList.remove("hidden");
  searchResultsGrid.innerHTML = "";

  fetch(API_URL + "?search=" + encodeURIComponent(query))
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      searchResults = data.products || [];

      if (searchResults.length === 0) {
        searchStatus.textContent = 'No products found for "' + query + '".';
        searchStatus.classList.remove("hidden");
      } else {
        searchStatus.classList.add("hidden");
        renderSearchResults();
      }
    })
    .catch(function (error) {
      console.log("API error:", error);
      searchStatus.textContent = "Failed to search products.";
      searchStatus.classList.remove("hidden");
    });
}

searchInput.addEventListener("focus", updateSearchInputUI);
searchInput.addEventListener("blur", updateSearchInputUI);
searchInput.addEventListener("input", updateSearchInputUI);

searchForm.addEventListener("submit", function (event) {
  event.preventDefault();
  runSearch(searchInput.value);
});

const params = new URLSearchParams(window.location.search);
const initialQuery = params.get("q") || "";
if (initialQuery.trim() !== "") {
  searchInput.value = initialQuery;
  runSearch(initialQuery);
}

updateSearchInputUI();
