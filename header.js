const menuBtn = document.getElementById("menu-btn");
const mobileMenu = document.getElementById("mobile-menu");
const menuBackdrop = document.getElementById("menu-backdrop");
const menuLinks = mobileMenu.querySelectorAll("a");
const announcementBar = document.getElementById("announcement-bar");
const headerInner = document.getElementById("header-inner");
const siteLogo = document.getElementById("site-logo");
const headerCartCount = document.getElementById("cart-count");
const headerCartBtn = document.getElementById("cart-btn");
const headerSearchBtn = document.getElementById("search-btn");
const headerWishlistCount = document.getElementById("wishlist-count");
const headerWishlistBtn = document.getElementById("wishlist-btn");

function renderHeaderCartCount() {
  if (!headerCartCount) return;
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");
  let totalQty = 0;
  cart.forEach(function (item) {
    totalQty += item.qty || 1;
  });
  if (totalQty > 0) {
    headerCartCount.textContent = totalQty;
    headerCartCount.classList.remove("hidden");
  } else {
    headerCartCount.classList.add("hidden");
  }
}

function getFavourites() {
  return JSON.parse(localStorage.getItem("favourites") || "[]");
}

function renderHeaderWishlistCount() {
  if (!headerWishlistCount) return;
  const list = getFavourites();
  if (list.length > 0) {
    headerWishlistCount.textContent = list.length;
    headerWishlistCount.classList.remove("hidden");
  } else {
    headerWishlistCount.classList.add("hidden");
  }
}

function saveFavourites(list) {
  localStorage.setItem("favourites", JSON.stringify(list));
  renderHeaderWishlistCount();
}

function isFavourite(productId) {
  return getFavourites().some(function (item) {
    return item.id === productId;
  });
}

function toggleFavourite(product) {
  if (!product) return false;
  const list = getFavourites();
  const exists = list.some(function (item) {
    return item.id === product.id;
  });

  if (exists) {
    const updated = list.filter(function (item) {
      return item.id !== product.id;
    });
    saveFavourites(updated);
    return false;
  }

  list.push({
    id: product.id,
    name: product.name,
    image: product.image,
    price: product.price,
    category: product.category || "",
    variants: product.variants || []
  });
  saveFavourites(list);
  return true;
}

function updateHeartButtonUI(button, active) {
  if (!button) return;
  const svg = button.querySelector("svg");
  if (active) {
    button.classList.add("text-[#8f1c1e]");
    button.classList.remove("text-neutral-700");
    if (svg) svg.setAttribute("fill", "currentColor");
  } else {
    button.classList.remove("text-[#8f1c1e]");
    button.classList.add("text-neutral-700");
    if (svg) svg.setAttribute("fill", "none");
  }
}

function openMenu() {
  mobileMenu.classList.remove("-translate-x-full");
  mobileMenu.classList.add("translate-x-0");
  menuBackdrop.classList.remove("opacity-0", "pointer-events-none");
  menuBackdrop.classList.add("opacity-100");
  document.body.classList.add("overflow-hidden");
}

function closeMenu() {
  mobileMenu.classList.add("-translate-x-full");
  mobileMenu.classList.remove("translate-x-0");
  menuBackdrop.classList.add("opacity-0", "pointer-events-none");
  menuBackdrop.classList.remove("opacity-100");
  document.body.classList.remove("overflow-hidden");
}

menuBtn.addEventListener("click", function () {
  if (mobileMenu.classList.contains("-translate-x-full")) {
    openMenu();
  } else {
    closeMenu();
  }
});

menuBackdrop.addEventListener("click", closeMenu);

menuLinks.forEach(function (link) {
  link.addEventListener("click", closeMenu);
});

window.addEventListener("resize", function () {
  if (window.innerWidth >= 768) {
    closeMenu();
  }
});

window.addEventListener("scroll", function () {
  if (window.scrollY > announcementBar.offsetHeight) {
    headerInner.classList.remove("md:min-h-20", "md:py-2.5");
    headerInner.classList.add("md:min-h-14", "md:py-1.5");
    siteLogo.classList.remove("md:h-12");
    siteLogo.classList.add("md:h-9");
  } else {
    headerInner.classList.add("md:min-h-20", "md:py-2.5");
    headerInner.classList.remove("md:min-h-14", "md:py-1.5");
    siteLogo.classList.add("md:h-12");
    siteLogo.classList.remove("md:h-9");
  }
});

if (headerCartBtn) {
  headerCartBtn.addEventListener("click", function () {
    if (!window.location.pathname.endsWith("bag.htm")) {
      window.location.href = "bag.htm";
    }
  });
}

if (headerWishlistBtn) {
  headerWishlistBtn.addEventListener("click", function () {
    if (!window.location.pathname.endsWith("favourites.htm")) {
      window.location.href = "favourites.htm";
    }
  });
}

if (headerSearchBtn) {
  headerSearchBtn.addEventListener("click", function () {
    const pageSearchInput = document.getElementById("search-input");
    if (pageSearchInput) {
      pageSearchInput.focus();
    } else {
      window.location.href = "search.htm";
    }
  });
}

renderHeaderCartCount();
renderHeaderWishlistCount();

window.addEventListener("pageshow", function () {
  renderHeaderCartCount();
  renderHeaderWishlistCount();
});

window.addEventListener("storage", function (e) {
  if (e.key === "cart") {
    renderHeaderCartCount();
  }
  if (e.key === "favourites") {
    renderHeaderWishlistCount();
  }
});
