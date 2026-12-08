const favEmpty = document.getElementById("fav-empty");
const favFilled = document.getElementById("fav-filled");
const favHeading = document.getElementById("fav-heading");
const favGrid = document.getElementById("fav-grid");
const favFeedback = document.getElementById("fav-feedback");
const favAddAllBtn = document.getElementById("fav-add-all-btn");
const favClearBtn = document.getElementById("fav-clear-btn");

let favouritesList = [];

function addItemToCart(product, activeVariant, activeSize, currentPrice, currentImage) {
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");
  const colorName = activeVariant ? activeVariant.color : "";
  const sizeName = activeSize ? activeSize.size : "";

  const existing = cart.find(function (item) {
    return item.id === product.id && item.color === colorName && item.size === sizeName;
  });

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      image: currentImage,
      color: colorName,
      size: sizeName,
      price: currentPrice,
      qty: 1
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  renderHeaderCartCount();
}

function showFeedback(text) {
  favFeedback.textContent = text;
  favFeedback.classList.remove("hidden");
  setTimeout(function () {
    favFeedback.classList.add("hidden");
  }, 2000);
}

function renderFavourites() {
  favouritesList = getFavourites();

  if (favouritesList.length === 0) {
    favEmpty.classList.remove("hidden");
    favFilled.classList.add("hidden");
    favGrid.innerHTML = "";
    return;
  }

  favEmpty.classList.add("hidden");
  favFilled.classList.remove("hidden");
  favHeading.textContent = "Favourites (" + favouritesList.length + ")";
  favGrid.innerHTML = "";

  favouritesList.forEach(function (product, index) {
    const card = document.createElement("div");

    card.innerHTML =
      '<div class="relative aspect-square w-full overflow-hidden bg-white">' +
      '<a href="detail.htm?id=' + product.id + '" class="block h-full w-full">' +
      '<img src="' + product.image + '" alt="' + product.name + '" class="h-full w-full object-contain">' +
      "</a>" +
      '<button type="button" data-index="' + index + '" aria-label="Remove from favourites" class="fav-remove-btn absolute top-2 right-2 flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#8f1c1e] shadow-sm hover:bg-neutral-50 cursor-pointer">' +
      '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M19.5 12.572 12 20l-7.5-7.428A5 5 0 1 1 12 6.006a5 5 0 1 1 7.5 6.572" />' +
      "</svg>" +
      "</button>" +
      "</div>" +
      '<a href="detail.htm?id=' + product.id + '" class="mt-2.5 block text-[13px] font-bold leading-snug text-neutral-900 hover:underline sm:text-[14px]">' +
      product.name +
      "</a>" +
      '<p class="mt-1 text-[13px] text-neutral-700 sm:text-[14px]">' +
      "\u00A3 " + product.price +
      "</p>";

    favGrid.appendChild(card);
  });

  document.querySelectorAll(".fav-remove-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const idx = Number(btn.dataset.index);
      const target = favouritesList[idx];
      if (!target) return;
      toggleFavourite(target);
      renderFavourites();
    });
  });
}

favAddAllBtn.addEventListener("click", function () {
  if (favouritesList.length === 0) return;

  favouritesList.forEach(function (product) {
    const variants = product.variants || [];
    const activeVariant = variants[0] || null;
    const sizes = activeVariant && activeVariant.sizes ? activeVariant.sizes : [];
    const activeSize = sizes[0] || null;
    const currentPrice = activeSize ? (activeSize.salePrice || activeSize.price) : product.price;
    const currentImage = (activeVariant && activeVariant.image) || product.image;
    addItemToCart(product, activeVariant, activeSize, currentPrice, currentImage);
  });

  showFeedback(favouritesList.length + " products added to Bag.");
});

favClearBtn.addEventListener("click", function () {
  saveFavourites([]);
  renderFavourites();
});

window.addEventListener("pageshow", renderFavourites);
window.addEventListener("storage", function (e) {
  if (e.key === "favourites") {
    renderFavourites();
  }
});

renderFavourites();
