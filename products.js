const API_URL = "https://api-create-1.vercel.app/api/products";

const descToggleBtn = document.getElementById("desc-toggle-btn");
const descText = document.getElementById("desc-text");
const descArrow = document.getElementById("desc-arrow");

const sortBtn = document.getElementById("sort-btn");
const sortLabel = document.getElementById("sort-label");
const sortArrow = document.getElementById("sort-arrow");
const sortMenu = document.getElementById("sort-menu");
const sortOptions = document.querySelectorAll(".sort-option");

const desktopTypeBtn = document.getElementById("desktop-type-btn");
const desktopTypeLabel = document.getElementById("desktop-type-label");
const desktopTypeArrow = document.getElementById("desktop-type-arrow");
const desktopTypeMenu = document.getElementById("desktop-type-menu");
const desktopTypeOptions = document.querySelectorAll(".desktop-type-option");

const desktopSizeBtn = document.getElementById("desktop-size-btn");
const desktopSizeLabel = document.getElementById("desktop-size-label");
const desktopSizeArrow = document.getElementById("desktop-size-arrow");
const desktopSizeMenu = document.getElementById("desktop-size-menu");
const desktopSizeOptions = document.querySelectorAll(".desktop-size-option");

const desktopColorBtn = document.getElementById("desktop-color-btn");
const desktopColorLabel = document.getElementById("desktop-color-label");
const desktopColorArrow = document.getElementById("desktop-color-arrow");
const desktopColorMenu = document.getElementById("desktop-color-menu");
const desktopColorOptions = document.querySelectorAll(".desktop-color-option");

const filtersBtn = document.getElementById("filters-btn");
const filterDrawer = document.getElementById("filter-drawer");
const filterBackdrop = document.getElementById("filter-backdrop");
const filterCloseBtn = document.getElementById("filter-close-btn");

const accordionButtons = document.querySelectorAll(".filter-accordion-btn");
const filterTypeButtons = document.querySelectorAll(".filter-type-btn");
const filterSizeButtons = document.querySelectorAll(".filter-size-btn");
const filterColorButtons = document.querySelectorAll(".filter-color-btn");
const clearFiltersBtn = document.getElementById("clear-filters-btn");
const productsGrid = document.getElementById("products-grid");

const productModal = document.getElementById("product-modal");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalPrevBtn = document.getElementById("modal-prev-btn");
const modalNextBtn = document.getElementById("modal-next-btn");
const modalImage = document.getElementById("modal-image");
const modalTitle = document.getElementById("modal-title");
const modalPrice = document.getElementById("modal-price");
const modalColorSection = document.getElementById("modal-color-section");
const modalColorName = document.getElementById("modal-color-name");
const modalColors = document.getElementById("modal-colors");
const modalSizeSection = document.getElementById("modal-size-section");
const modalSizes = document.getElementById("modal-sizes");
const modalAddBtn = document.getElementById("modal-add-btn");
const modalFavBtn = document.getElementById("modal-fav-btn");
const cartCountEl = document.getElementById("cart-count");

let allProducts = [];
let filteredProducts = [];
let selectedSort = "recommended";
let selectedType = "";
let selectedSize = "";
let selectedColor = "";

let modalProductIndex = 0;
let modalColorIndex = 0;
let modalSizeIndex = 0;
let modalImageIndex = 0;

function getModalImages(product, activeVariant) {
  const list = [];

  if (activeVariant && Array.isArray(activeVariant.images)) {
    activeVariant.images.forEach(function (url) {
      if (url && !list.includes(url)) list.push(url);
    });
  }
  if (activeVariant && activeVariant.image && !list.includes(activeVariant.image)) {
    list.push(activeVariant.image);
  }
  if (Array.isArray(product.images)) {
    product.images.forEach(function (url) {
      if (url && !list.includes(url)) list.push(url);
    });
  }
  if (product.image && !list.includes(product.image)) {
    list.push(product.image);
  }

  return list;
}

function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");
  let totalQty = 0;
  cart.forEach(function (item) {
    totalQty += item.qty;
  });
  if (totalQty > 0) {
    cartCountEl.textContent = totalQty;
    cartCountEl.classList.remove("hidden");
  } else {
    cartCountEl.classList.add("hidden");
  }
}

function matchesColor(variantColor, filterColor) {
  const name = variantColor.toLowerCase();
  const target = filterColor.toLowerCase();

  if (name.includes(target)) {
    return true;
  }
  if (target === "beige" && (name === "oat" || name === "natural")) {
    return true;
  }
  if (target === "red" && name === "red wine") {
    return true;
  }
  if (target === "orange" && name === "rust") {
    return true;
  }
  if (target === "green" && name === "evergreen") {
    return true;
  }
  return false;
}

function renderProductModal() {
  const product = filteredProducts[modalProductIndex];
  if (!product) return;

  const variants = product.variants || [];
  const activeVariant = variants[modalColorIndex] || null;
  const sizes = activeVariant && activeVariant.sizes ? activeVariant.sizes : [];
  const activeSize = sizes[modalSizeIndex] || null;
  const currentPrice = activeSize ? (activeSize.salePrice || activeSize.price) : product.price;
  const images = getModalImages(product, activeVariant);

  if (modalImageIndex >= images.length) {
    modalImageIndex = 0;
  }

  modalImage.src = images[modalImageIndex] || product.image;
  modalImage.alt = product.name;
  modalTitle.textContent = product.name;
  modalPrice.textContent = "\u00A3 " + currentPrice;
  updateHeartButtonUI(modalFavBtn, isFavourite(product.id));

  if (images.length > 1) {
    modalPrevBtn.classList.remove("hidden");
    modalPrevBtn.classList.add("flex");
    modalNextBtn.classList.remove("hidden");
    modalNextBtn.classList.add("flex");
  } else {
    modalPrevBtn.classList.add("hidden");
    modalPrevBtn.classList.remove("flex");
    modalNextBtn.classList.add("hidden");
    modalNextBtn.classList.remove("flex");
  }

  if (variants.length > 0) {
    modalColorSection.classList.remove("hidden");
    modalColorName.textContent = activeVariant.color;
    modalColors.innerHTML = "";

    if (variants.length > 1) {
      modalColors.classList.remove("hidden");
      variants.forEach(function (variant, index) {
        const swatch = document.createElement("button");
        swatch.type = "button";
        swatch.title = variant.color;
        swatch.style.backgroundColor = variant.colorHex;
        if (index === modalColorIndex) {
          swatch.className = "h-7 w-11 border border-black ring-2 ring-black ring-offset-2 cursor-pointer";
        } else {
          swatch.className = "h-7 w-11 border border-neutral-300 cursor-pointer";
        }
        swatch.addEventListener("click", function () {
          modalColorIndex = index;
          modalSizeIndex = 0;
          modalImageIndex = 0;
          renderProductModal();
        });
        modalColors.appendChild(swatch);
      });
    } else {
      modalColors.classList.add("hidden");
    }
  } else {
    modalColorSection.classList.add("hidden");
  }

  if (sizes.length > 0) {
    modalSizeSection.classList.remove("hidden");
    modalSizes.innerHTML = "";
    sizes.forEach(function (sizeObj, index) {
      const sizeBtn = document.createElement("button");
      sizeBtn.type = "button";
      sizeBtn.textContent = sizeObj.size;
      if (index === modalSizeIndex) {
        sizeBtn.className = "border border-black bg-black py-2 text-center text-[13px] font-bold text-white cursor-pointer";
      } else {
        sizeBtn.className = "border border-neutral-400 bg-white py-2 text-center text-[13px] text-neutral-900 hover:border-black cursor-pointer";
      }
      sizeBtn.addEventListener("click", function () {
        modalSizeIndex = index;
        renderProductModal();
      });
      modalSizes.appendChild(sizeBtn);
    });
  } else {
    modalSizeSection.classList.add("hidden");
  }
}

function openProductModal(index) {
  modalProductIndex = index;
  modalColorIndex = 0;
  modalSizeIndex = 0;
  modalImageIndex = 0;
  renderProductModal();
  productModal.classList.remove("hidden");
  productModal.classList.add("flex");
  document.body.classList.add("overflow-hidden");
}

function closeProductModal() {
  productModal.classList.add("hidden");
  productModal.classList.remove("flex");
  document.body.classList.remove("overflow-hidden");
}

function renderProductsGrid(products) {
  productsGrid.innerHTML = "";

  if (products.length === 0) {
    productsGrid.innerHTML =
      '<p class="col-span-full py-10 text-center text-[14px] text-neutral-600">No products found.</p>';
    return;
  }

  products.forEach(function (product, index) {
    const favActive = isFavourite(product.id);
    const card = document.createElement("div");

    let swatchesHtml = "";
    if (product.variants && product.variants.length > 1) {
      let boxes = "";
      product.variants.forEach(function (variant) {
        boxes +=
          '<span class="h-3.5 w-3.5 border border-neutral-300" style="background-color:' +
          variant.colorHex +
          '" title="' +
          variant.color +
          '"></span>';
      });
      swatchesHtml = '<div class="mt-2 flex flex-wrap items-center gap-1.5">' + boxes + "</div>";
    }

    card.innerHTML =
      '<div class="relative aspect-square w-full overflow-hidden bg-white">' +
      '<a href="detail.htm?id=' + product.id + '" class="block h-full w-full">' +
      '<img src="' + product.image + '" alt="' + product.name + '" class="h-full w-full object-contain">' +
      "</a>" +
      '<button type="button" data-index="' + index + '" aria-label="Toggle favourite" class="fav-toggle-btn absolute top-1.5 right-1.5 flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-sm hover:bg-neutral-50 cursor-pointer ' +
      (favActive ? "text-[#8f1c1e]" : "text-neutral-700") +
      '">' +
      '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="' + (favActive ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M19.5 12.572 12 20l-7.5-7.428A5 5 0 1 1 12 6.006a5 5 0 1 1 7.5 6.572" />' +
      "</svg>" +
      "</button>" +
      '<button type="button" data-index="' + index + '" aria-label="Quick add" class="quick-add-btn absolute right-1.5 bottom-1.5 flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-sm hover:bg-neutral-50 cursor-pointer">' +
      '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">' +
      '<line x1="12" y1="5" x2="12" y2="19" />' +
      '<line x1="5" y1="12" x2="19" y2="12" />' +
      "</svg>" +
      "</button>" +
      "</div>" +
      '<a href="detail.htm?id=' + product.id + '" class="mt-3 block text-[13px] font-bold leading-snug text-neutral-900 hover:underline sm:text-[14px]">' +
      product.name +
      "</a>" +
      '<p class="mt-1.5 text-[13px] text-neutral-700 sm:text-[14px]">' +
      "\u00A3 " + product.price +
      "</p>" +
      swatchesHtml;

    productsGrid.appendChild(card);
  });

  document.querySelectorAll(".fav-toggle-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const product = products[Number(btn.dataset.index)];
      const active = toggleFavourite(product);
      updateHeartButtonUI(btn, active);
    });
  });

  document.querySelectorAll(".quick-add-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const index = Number(btn.dataset.index);
      openProductModal(index);
    });
  });
}

function applyFiltersAndSort() {
  let result = allProducts.slice();

  if (selectedType !== "") {
    result = result.filter(function (product) {
      if (selectedType === "T-Shirts") {
        return product.category === "T-shirts";
      }
      if (selectedType === "Sweatshirts") {
        return (
          product.category === "Hoodies & Sweatshirts" &&
          product.name.toLowerCase().includes("sweatshirt")
        );
      }
      if (selectedType === "Hoodies") {
        return (
          product.category === "Hoodies & Sweatshirts" &&
          product.name.toLowerCase().includes("hoodie")
        );
      }
      if (selectedType === "Accessories") {
        return product.category === "Accessories";
      }
      return true;
    });
  }

  if (selectedSize !== "") {
    result = result.filter(function (product) {
      if (!product.variants) return false;
      return product.variants.some(function (variant) {
        if (!variant.sizes) return false;
        return variant.sizes.some(function (s) {
          return s.size === selectedSize;
        });
      });
    });
  }

  if (selectedColor !== "") {
    result = result.filter(function (product) {
      if (!product.variants) return false;
      return product.variants.some(function (variant) {
        return matchesColor(variant.color, selectedColor);
      });
    });
  }

  if (selectedSort === "price_asc") {
    result.sort(function (a, b) {
      return a.price - b.price;
    });
  } else if (selectedSort === "price_desc") {
    result.sort(function (a, b) {
      return b.price - a.price;
    });
  } else if (selectedSort === "new") {
    result.reverse();
  }

  filteredProducts = result;
  renderProductsGrid(filteredProducts);
}

function updateActiveFilterButtons(buttons, dataAttr, activeValue) {
  buttons.forEach(function (btn) {
    if (btn.dataset[dataAttr] === activeValue) {
      btn.classList.add("bg-neutral-100", "font-bold");
    } else {
      btn.classList.remove("bg-neutral-100", "font-bold");
    }
  });
}

function syncFilterLabels() {
  desktopTypeLabel.textContent = selectedType || "All types";
  desktopSizeLabel.textContent = selectedSize || "All sizes";
  desktopColorLabel.textContent = selectedColor || "All colours";
  updateActiveFilterButtons(filterTypeButtons, "filterType", selectedType);
  updateActiveFilterButtons(filterSizeButtons, "filterSize", selectedSize);
  updateActiveFilterButtons(filterColorButtons, "filterColor", selectedColor);
}

function closeAllDropdowns() {
  sortMenu.classList.add("hidden");
  sortArrow.classList.remove("rotate-180");
  desktopTypeMenu.classList.add("hidden");
  desktopTypeArrow.classList.remove("rotate-180");
  desktopSizeMenu.classList.add("hidden");
  desktopSizeArrow.classList.remove("rotate-180");
  desktopColorMenu.classList.add("hidden");
  desktopColorArrow.classList.remove("rotate-180");
}

function toggleDropdown(menu, arrow) {
  const isHidden = menu.classList.contains("hidden");
  closeAllDropdowns();
  if (isHidden) {
    menu.classList.remove("hidden");
    arrow.classList.add("rotate-180");
  }
}

function loadProducts() {
  productsGrid.innerHTML =
    '<p class="col-span-full py-10 text-center text-[14px] text-neutral-600">Loading products...</p>';

  fetch(API_URL)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      allProducts = data.products || [];
      applyFiltersAndSort();
    })
    .catch(function () {
      productsGrid.innerHTML =
        '<p class="col-span-full py-10 text-center text-[14px] text-red-600">Failed to load products.</p>';
    });
}

descToggleBtn.addEventListener("click", function () {
  descText.classList.toggle("line-clamp-1");
  descArrow.classList.toggle("rotate-180");
});

sortBtn.addEventListener("click", function (event) {
  event.stopPropagation();
  toggleDropdown(sortMenu, sortArrow);
});

desktopTypeBtn.addEventListener("click", function (event) {
  event.stopPropagation();
  toggleDropdown(desktopTypeMenu, desktopTypeArrow);
});

desktopSizeBtn.addEventListener("click", function (event) {
  event.stopPropagation();
  toggleDropdown(desktopSizeMenu, desktopSizeArrow);
});

desktopColorBtn.addEventListener("click", function (event) {
  event.stopPropagation();
  toggleDropdown(desktopColorMenu, desktopColorArrow);
});

sortOptions.forEach(function (option) {
  option.addEventListener("click", function () {
    selectedSort = option.dataset.sort;
    sortLabel.textContent = option.textContent;
    closeAllDropdowns();
    applyFiltersAndSort();
  });
});

desktopTypeOptions.forEach(function (option) {
  option.addEventListener("click", function () {
    selectedType = option.dataset.filterType;
    syncFilterLabels();
    closeAllDropdowns();
    applyFiltersAndSort();
  });
});

desktopSizeOptions.forEach(function (option) {
  option.addEventListener("click", function () {
    selectedSize = option.dataset.filterSize;
    syncFilterLabels();
    closeAllDropdowns();
    applyFiltersAndSort();
  });
});

desktopColorOptions.forEach(function (option) {
  option.addEventListener("click", function () {
    selectedColor = option.dataset.filterColor;
    syncFilterLabels();
    closeAllDropdowns();
    applyFiltersAndSort();
  });
});

document.addEventListener("click", closeAllDropdowns);

function openFilterDrawer() {
  filterDrawer.classList.remove("translate-x-full");
  filterDrawer.classList.add("translate-x-0");
  filterBackdrop.classList.remove("opacity-0", "pointer-events-none");
  filterBackdrop.classList.add("opacity-100");
  document.body.classList.add("overflow-hidden");
}

function closeFilterDrawer() {
  filterDrawer.classList.add("translate-x-full");
  filterDrawer.classList.remove("translate-x-0");
  filterBackdrop.classList.add("opacity-0", "pointer-events-none");
  filterBackdrop.classList.remove("opacity-100");
  document.body.classList.remove("overflow-hidden");
}

filtersBtn.addEventListener("click", openFilterDrawer);
filterCloseBtn.addEventListener("click", closeFilterDrawer);
filterBackdrop.addEventListener("click", closeFilterDrawer);

window.addEventListener("resize", function () {
  if (window.innerWidth >= 768) {
    closeFilterDrawer();
  }
});

accordionButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    const panel = btn.nextElementSibling;
    const arrow = btn.querySelector(".filter-accordion-arrow");
    panel.classList.toggle("hidden");
    arrow.classList.toggle("rotate-180");
  });
});

filterTypeButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    if (selectedType === btn.dataset.filterType) {
      selectedType = "";
    } else {
      selectedType = btn.dataset.filterType;
    }
    syncFilterLabels();
    applyFiltersAndSort();
  });
});

filterSizeButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    if (selectedSize === btn.dataset.filterSize) {
      selectedSize = "";
    } else {
      selectedSize = btn.dataset.filterSize;
    }
    syncFilterLabels();
    applyFiltersAndSort();
  });
});

filterColorButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    if (selectedColor === btn.dataset.filterColor) {
      selectedColor = "";
    } else {
      selectedColor = btn.dataset.filterColor;
    }
    syncFilterLabels();
    applyFiltersAndSort();
  });
});

clearFiltersBtn.addEventListener("click", function () {
  selectedType = "";
  selectedSize = "";
  selectedColor = "";
  syncFilterLabels();
  applyFiltersAndSort();
});

modalCloseBtn.addEventListener("click", closeProductModal);

productModal.addEventListener("click", function (event) {
  if (event.target === productModal) {
    closeProductModal();
  }
});

modalPrevBtn.addEventListener("click", function () {
  const product = filteredProducts[modalProductIndex];
  if (!product) return;
  const variants = product.variants || [];
  const activeVariant = variants[modalColorIndex] || null;
  const images = getModalImages(product, activeVariant);
  if (images.length <= 1) return;
  modalImageIndex = (modalImageIndex - 1 + images.length) % images.length;
  renderProductModal();
});

modalNextBtn.addEventListener("click", function () {
  const product = filteredProducts[modalProductIndex];
  if (!product) return;
  const variants = product.variants || [];
  const activeVariant = variants[modalColorIndex] || null;
  const images = getModalImages(product, activeVariant);
  if (images.length <= 1) return;
  modalImageIndex = (modalImageIndex + 1) % images.length;
  renderProductModal();
});

modalAddBtn.addEventListener("click", function () {
  const product = filteredProducts[modalProductIndex];
  if (!product) return;

  const variants = product.variants || [];
  const activeVariant = variants[modalColorIndex] || null;
  const sizes = activeVariant && activeVariant.sizes ? activeVariant.sizes : [];
  const activeSize = sizes[modalSizeIndex] || null;
  const currentPrice = activeSize ? (activeSize.salePrice || activeSize.price) : product.price;

  const images = getModalImages(product, activeVariant);
  const currentImage = images[modalImageIndex] || product.image;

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
  updateCartBadge();

  modalAddBtn.textContent = "Added to Bag";
  setTimeout(function () {
    modalAddBtn.textContent = "Add to Bag";
  }, 1200);
});

modalFavBtn.addEventListener("click", function () {
  const product = filteredProducts[modalProductIndex];
  if (!product) return;
  const active = toggleFavourite(product);
  updateHeartButtonUI(modalFavBtn, active);
  renderProductsGrid(filteredProducts);
});

window.addEventListener("pageshow", function () {
  if (filteredProducts.length > 0) {
    renderProductsGrid(filteredProducts);
  }
});

updateCartBadge();
loadProducts();
