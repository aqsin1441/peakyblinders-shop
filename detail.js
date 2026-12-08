const API_URL = "https://api-create-1.vercel.app/api/products";

const detailImage = document.getElementById("detail-image");
const detailFavBtn = document.getElementById("detail-fav-btn");
const detailPrevBtn = document.getElementById("detail-prev-btn");
const detailNextBtn = document.getElementById("detail-next-btn");
const detailTitle = document.getElementById("detail-title");
const detailPrice = document.getElementById("detail-price");
const detailColorSection = document.getElementById("detail-color-section");
const detailColorName = document.getElementById("detail-color-name");
const detailColors = document.getElementById("detail-colors");
const detailSizeSection = document.getElementById("detail-size-section");
const detailSizes = document.getElementById("detail-sizes");
const detailAddBtn = document.getElementById("detail-add-btn");
const detailDescription = document.getElementById("detail-description");
const detailDetailsText = document.getElementById("detail-details-text");
const relatedGrid = document.getElementById("related-grid");
const cartCountEl = document.getElementById("cart-count");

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

let currentProduct = null;
let selectedColorIndex = 0;
let selectedSizeIndex = 0;
let selectedImageIndex = 0;

let relatedProducts = [];
let modalProductIndex = 0;
let modalColorIndex = 0;
let modalSizeIndex = 0;
let modalImageIndex = 0;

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
  updateCartBadge();
}

function getProductImages(product, activeVariant) {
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

function formatColorList(variants) {
  const names = variants.map(function (v) {
    return v.color.toLowerCase();
  });
  if (names.length === 1) return names[0];
  if (names.length === 2) return names[0] + " and " + names[1];
  return names.slice(0, -1).join(", ") + ", and " + names[names.length - 1];
}

function renderDetail() {
  if (!currentProduct) return;

  const variants = currentProduct.variants || [];
  const activeVariant = variants[selectedColorIndex] || null;
  const sizes = activeVariant && activeVariant.sizes ? activeVariant.sizes : [];
  const activeSize = sizes[selectedSizeIndex] || null;
  const currentPrice = activeSize ? (activeSize.salePrice || activeSize.price) : currentProduct.price;
  const images = getProductImages(currentProduct, activeVariant);

  if (selectedImageIndex >= images.length) {
    selectedImageIndex = 0;
  }

  document.title = currentProduct.name + " | Peaky Blinders Official Store";
  detailImage.src = images[selectedImageIndex] || currentProduct.image;
  detailImage.alt = currentProduct.name;
  detailTitle.textContent = currentProduct.name;
  detailPrice.textContent = "\u00A3 " + currentPrice;
  updateHeartButtonUI(detailFavBtn, isFavourite(currentProduct.id));

  if (images.length > 1) {
    detailPrevBtn.classList.remove("hidden");
    detailPrevBtn.classList.add("flex");
    detailNextBtn.classList.remove("hidden");
    detailNextBtn.classList.add("flex");
  } else {
    detailPrevBtn.classList.add("hidden");
    detailPrevBtn.classList.remove("flex");
    detailNextBtn.classList.add("hidden");
    detailNextBtn.classList.remove("flex");
  }

  if (variants.length > 0) {
    detailColorSection.classList.remove("hidden");
    detailColorName.textContent = activeVariant.color;
    detailColors.innerHTML = "";

    if (variants.length > 1) {
      detailColors.classList.remove("hidden");
      variants.forEach(function (variant, index) {
        const swatch = document.createElement("button");
        swatch.type = "button";
        swatch.title = variant.color;
        swatch.style.backgroundColor = variant.colorHex;
        if (index === selectedColorIndex) {
          swatch.className = "h-10 w-14 border border-black ring-2 ring-black ring-offset-2 cursor-pointer";
        } else {
          swatch.className = "h-10 w-14 border border-neutral-300 cursor-pointer";
        }
        swatch.addEventListener("click", function () {
          selectedColorIndex = index;
          selectedSizeIndex = 0;
          selectedImageIndex = 0;
          renderDetail();
        });
        detailColors.appendChild(swatch);
      });
    } else {
      detailColors.classList.add("hidden");
    }
  } else {
    detailColorSection.classList.add("hidden");
  }

  if (sizes.length > 0) {
    detailSizeSection.classList.remove("hidden");
    detailSizes.innerHTML = "";
    sizes.forEach(function (sizeObj, index) {
      const sizeBtn = document.createElement("button");
      sizeBtn.type = "button";
      sizeBtn.textContent = sizeObj.size;
      if (index === selectedSizeIndex) {
        sizeBtn.className = "border border-black bg-black py-2 text-center text-[13px] font-bold text-white cursor-pointer";
      } else {
        sizeBtn.className = "border border-neutral-400 bg-white py-2 text-center text-[13px] text-neutral-900 hover:border-black cursor-pointer";
      }
      sizeBtn.addEventListener("click", function () {
        selectedSizeIndex = index;
        renderDetail();
      });
      detailSizes.appendChild(sizeBtn);
    });
  } else {
    detailSizeSection.classList.add("hidden");
  }

  if (currentProduct.description) {
    detailDescription.textContent = currentProduct.description;
  } else {
    detailDescription.textContent =
      "Check out this " +
      currentProduct.name +
      ", our latest addition to the collection. We've mixed comfort, style and an amazing design into this piece, making it a versatile wardrobe staple you can enjoy all year round. Our products are made from 100% certified organic cotton and when it's worn out, you can send it back to be remade, so the material never goes to waste. Ready to ship today with UK fast delivery available when you order before 1pm and choose Priority shipping.";
  }

  if (currentProduct.details) {
    detailDetailsText.textContent = currentProduct.details;
  } else {
    let colorSentence = "";
    if (variants.length > 0) {
      colorSentence = " Available in " + formatColorList(variants) + ".";
    }
    detailDetailsText.textContent =
      "Certified organic cotton garment in a midweight 230 gsm. Oversized, relaxed fit. Wash cool, hang dry. GM-free. Not tested on animals. Does not contain animal-derived products. Made in factories audited for a wide range of social and sustainability criteria." +
      colorSentence;
  }
}

function renderRelatedGrid() {
  relatedGrid.innerHTML = "";

  relatedProducts.forEach(function (product, index) {
    const favActive = isFavourite(product.id);
    const card = document.createElement("div");

    card.innerHTML =
      '<div class="relative aspect-square w-full overflow-hidden bg-white">' +
      '<a href="detail.htm?id=' + product.id + '" class="block h-full w-full">' +
      '<img src="' + product.image + '" alt="' + product.name + '" class="h-full w-full object-contain">' +
      "</a>" +
      '<button type="button" data-index="' + index + '" aria-label="Toggle favourite" class="related-fav-btn absolute top-2 right-2 flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-sm hover:bg-neutral-50 cursor-pointer ' +
      (favActive ? "text-[#8f1c1e]" : "text-neutral-700") +
      '">' +
      '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="' + (favActive ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M19.5 12.572 12 20l-7.5-7.428A5 5 0 1 1 12 6.006a5 5 0 1 1 7.5 6.572" />' +
      "</svg>" +
      "</button>" +
      '<button type="button" data-index="' + index + '" aria-label="Quick add" class="related-quick-add absolute right-2 bottom-2 flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-sm hover:bg-neutral-50 cursor-pointer">' +
      '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">' +
      '<line x1="12" y1="5" x2="12" y2="19" />' +
      '<line x1="5" y1="12" x2="19" y2="12" />' +
      "</svg>" +
      "</button>" +
      "</div>" +
      '<a href="detail.htm?id=' + product.id + '" class="mt-2.5 block text-[13px] font-bold leading-snug text-neutral-900 hover:underline sm:text-[14px]">' +
      product.name +
      "</a>" +
      '<p class="mt-1 text-[13px] text-neutral-700 sm:text-[14px]">' +
      "\u00A3 " + product.price +
      "</p>";

    relatedGrid.appendChild(card);
  });

  document.querySelectorAll(".related-fav-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const product = relatedProducts[Number(btn.dataset.index)];
      const active = toggleFavourite(product);
      updateHeartButtonUI(btn, active);
    });
  });

  document.querySelectorAll(".related-quick-add").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openProductModal(Number(btn.dataset.index));
    });
  });
}

function renderProductModal() {
  const product = relatedProducts[modalProductIndex];
  if (!product) return;

  const variants = product.variants || [];
  const activeVariant = variants[modalColorIndex] || null;
  const sizes = activeVariant && activeVariant.sizes ? activeVariant.sizes : [];
  const activeSize = sizes[modalSizeIndex] || null;
  const currentPrice = activeSize ? (activeSize.salePrice || activeSize.price) : product.price;
  const images = getProductImages(product, activeVariant);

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

function loadRelatedProducts(category, excludeId) {
  const url = API_URL + "?category=" + encodeURIComponent(category) + "&limit=12";

  fetch(url)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      const list = (data.products || []).filter(function (item) {
        return item.id !== excludeId;
      });
      relatedProducts = list.slice(0, 8);
      renderRelatedGrid();
    });
}

function loadDetailProduct() {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");
  const fetchUrl = productId ? API_URL + "/" + encodeURIComponent(productId) : API_URL;

  fetch(fetchUrl)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      if (productId && data && data.id) {
        currentProduct = data;
      } else if (data && Array.isArray(data.products) && data.products.length > 0) {
        currentProduct = data.products[0];
      }

      if (currentProduct) {
        renderDetail();
        loadRelatedProducts(currentProduct.category, currentProduct.id);
      } else {
        detailTitle.textContent = "Product not found";
      }
    })
    .catch(function () {
      detailTitle.textContent = "Failed to load product";
    });
}

detailPrevBtn.addEventListener("click", function () {
  if (!currentProduct) return;
  const variants = currentProduct.variants || [];
  const activeVariant = variants[selectedColorIndex] || null;
  const images = getProductImages(currentProduct, activeVariant);
  if (images.length <= 1) return;
  selectedImageIndex = (selectedImageIndex - 1 + images.length) % images.length;
  renderDetail();
});

detailNextBtn.addEventListener("click", function () {
  if (!currentProduct) return;
  const variants = currentProduct.variants || [];
  const activeVariant = variants[selectedColorIndex] || null;
  const images = getProductImages(currentProduct, activeVariant);
  if (images.length <= 1) return;
  selectedImageIndex = (selectedImageIndex + 1) % images.length;
  renderDetail();
});

detailAddBtn.addEventListener("click", function () {
  if (!currentProduct) return;

  const variants = currentProduct.variants || [];
  const activeVariant = variants[selectedColorIndex] || null;
  const sizes = activeVariant && activeVariant.sizes ? activeVariant.sizes : [];
  const activeSize = sizes[selectedSizeIndex] || null;
  const currentPrice = activeSize ? (activeSize.salePrice || activeSize.price) : currentProduct.price;
  const images = getProductImages(currentProduct, activeVariant);
  const currentImage = images[selectedImageIndex] || currentProduct.image;

  addItemToCart(currentProduct, activeVariant, activeSize, currentPrice, currentImage);

  detailAddBtn.textContent = "Added to Bag";
  setTimeout(function () {
    detailAddBtn.textContent = "Add to Bag";
  }, 1200);
});

modalCloseBtn.addEventListener("click", closeProductModal);

productModal.addEventListener("click", function (event) {
  if (event.target === productModal) {
    closeProductModal();
  }
});

modalPrevBtn.addEventListener("click", function () {
  const product = relatedProducts[modalProductIndex];
  if (!product) return;
  const variants = product.variants || [];
  const activeVariant = variants[modalColorIndex] || null;
  const images = getProductImages(product, activeVariant);
  if (images.length <= 1) return;
  modalImageIndex = (modalImageIndex - 1 + images.length) % images.length;
  renderProductModal();
});

modalNextBtn.addEventListener("click", function () {
  const product = relatedProducts[modalProductIndex];
  if (!product) return;
  const variants = product.variants || [];
  const activeVariant = variants[modalColorIndex] || null;
  const images = getProductImages(product, activeVariant);
  if (images.length <= 1) return;
  modalImageIndex = (modalImageIndex + 1) % images.length;
  renderProductModal();
});

modalAddBtn.addEventListener("click", function () {
  const product = relatedProducts[modalProductIndex];
  if (!product) return;

  const variants = product.variants || [];
  const activeVariant = variants[modalColorIndex] || null;
  const sizes = activeVariant && activeVariant.sizes ? activeVariant.sizes : [];
  const activeSize = sizes[modalSizeIndex] || null;
  const currentPrice = activeSize ? (activeSize.salePrice || activeSize.price) : product.price;
  const images = getProductImages(product, activeVariant);
  const currentImage = images[modalImageIndex] || product.image;

  addItemToCart(product, activeVariant, activeSize, currentPrice, currentImage);

  modalAddBtn.textContent = "Added to Bag";
  setTimeout(function () {
    modalAddBtn.textContent = "Add to Bag";
  }, 1200);
});

modalFavBtn.addEventListener("click", function () {
  const product = relatedProducts[modalProductIndex];
  if (!product) return;
  const active = toggleFavourite(product);
  updateHeartButtonUI(modalFavBtn, active);
  renderRelatedGrid();
});

detailFavBtn.addEventListener("click", function () {
  if (!currentProduct) return;
  const active = toggleFavourite(currentProduct);
  updateHeartButtonUI(detailFavBtn, active);
});

window.addEventListener("pageshow", function () {
  if (currentProduct) {
    updateHeartButtonUI(detailFavBtn, isFavourite(currentProduct.id));
  }
  if (relatedProducts.length > 0) {
    renderRelatedGrid();
  }
});

updateCartBadge();
loadDetailProduct();
