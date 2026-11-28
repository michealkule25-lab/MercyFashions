const products = [
  {
    id: "rose-hour",
    name: "Rose Hour Tailoring",
    type: "The soft-statement set",
    price: 621600,
    category: "women",
    image: "image/rose-tailoring.webp",
    badge: "Just arrived",
    search: "rose blush cream jacket statement tailoring set"
  },
  {
    id: "night-bloom",
    name: "Night Bloom Gown",
    type: "A little occasion magic",
    price: 843600,
    category: "women",
    image: "image/embroidered-gown.webp",
    badge: "One to remember",
    search: "floral ivory burgundy embroidered gown dress occasion"
  },
  {
    id: "olive-hours",
    name: "Olive Hours Set",
    type: "Your new everyday",
    price: 436600,
    category: "men",
    image: "image/olive-set.webp",
    badge: "Easy favorite",
    search: "olive green cream sweatshirt trousers sneakers everyday"
  },
  {
    id: "soft-focus",
    name: "Soft Focus Set",
    type: "Off-duty, but lovely",
    price: 355200,
    category: "women",
    image: "image/pastel-athleisure.webp",
    badge: "",
    search: "lilac pink gray pastel athleisure activewear shorts"
  },
  {
    id: "desert-muse",
    name: "Desert Muse Co-ord",
    type: "A little unexpected",
    price: 569800,
    category: "women",
    image: "image/tribal-chic.webp",
    badge: "New perspective",
    search: "cream brown tribal embroidered hoodie skirt co ord"
  },
  {
    id: "after-hours",
    name: "After Hours Gown",
    type: "The room will remember",
    price: 917600,
    category: "women",
    image: "image/monochrome-evening.webp",
    badge: "Made for a moment",
    search: "black white monochrome evening gown formal ruffle"
  },
  {
    id: "blue-sky",
    name: "Blue Sky Hoodie Set",
    type: "Weekend looks good on you",
    price: 325600,
    category: "men",
    image: "image/blue-hoodie-set.webp",
    badge: "",
    search: "blue hoodie white trousers sneakers sweatshirt casual"
  },
  {
    id: "classic-days",
    name: "Classic Days Knit",
    type: "A forever kind of thing",
    price: 414400,
    category: "men",
    image: "image/classic-knit-look.webp",
    badge: "Wear on repeat",
    search: "brown knit polo cream trousers classic outfit"
  }
];

const storageKeys = {
  cart: "fashionHubCart",
  saved: "fashionHubSaved",
  newsletter: "fashionHubNewsletter"
};

const productGrid = document.querySelector("#product-grid");
const emptyState = document.querySelector("#empty-state");
const resultCount = document.querySelector("#result-count");
const bagCount = document.querySelector("#bag-count");
const savedCount = document.querySelector("#saved-count");
const bagDialog = document.querySelector("#bag-dialog");
const searchDialog = document.querySelector("#search-dialog");
const toast = document.querySelector("#toast");

let activeFilter = "all";
let cart = readStoredValue(storageKeys.cart, {});
let saved = new Set(readStoredValue(storageKeys.saved, []));
let toastTimer;

cart = Object.fromEntries(
  Object.entries(cart || {})
    .filter(([id, quantity]) => products.some((product) => product.id === id) && Number.isInteger(quantity) && quantity > 0)
    .map(([id, quantity]) => [id, Math.min(quantity, 99)])
);

function readStoredValue(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    console.warn(`Could not read ${key} from local storage.`, error);
    return fallback;
  }
}

function saveStoredValue(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Could not save ${key} to local storage.`, error);
    showToast("Your browser couldn't save this change.");
  }
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-UG", {
    style: "currency",
    currency: "UGX",
    currencyDisplay: "code",
    maximumFractionDigits: 0
  }).format(price);
}

function getVisibleProducts(filter = activeFilter) {
  if (filter === "women" || filter === "men") {
    return products.filter((product) => product.category === filter);
  }
  if (filter === "under-555000") {
    return products.filter((product) => product.price < 555000);
  }
  return products;
}

function renderProducts() {
  const visibleProducts = getVisibleProducts();
  productGrid.innerHTML = visibleProducts.map((product, index) => `
    <article class="product-card" style="animation-delay:${Math.min(index * 45, 270)}ms">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        <button class="favorite-button${saved.has(product.id) ? " is-saved" : ""}" type="button" data-favorite-id="${product.id}" aria-label="${saved.has(product.id) ? "Remove" : "Save"} ${product.name}" aria-pressed="${saved.has(product.id)}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 8.7c0 5.2-8.2 10.1-8.2 10.1S3.8 13.9 3.8 8.7a4.3 4.3 0 0 1 8.2-1.8 4.3 4.3 0 0 1 8.2 1.8Z"/></svg>
        </button>
        <button class="quick-add" type="button" data-add-id="${product.id}" aria-label="Add ${product.name} to bag">Add to bag <span aria-hidden="true">+</span></button>
      </div>
      <div class="product-detail">
        <div><h3>${product.name}</h3><span class="product-type">${product.type}</span></div>
        <p class="product-price">${formatPrice(product.price)}</p>
      </div>
    </article>
  `).join("");

  emptyState.hidden = visibleProducts.length > 0;
  productGrid.hidden = visibleProducts.length === 0;
  resultCount.textContent = `${String(visibleProducts.length).padStart(2, "0")} little ${visibleProducts.length === 1 ? "love" : "loves"}`;
}

function updateFilterButtons() {
  document.querySelectorAll(".filter-button").forEach((button) => {
    const isActive = button.dataset.filter === activeFilter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function setFilter(filter) {
  activeFilter = filter;
  updateFilterButtons();
  renderProducts();
}

function updateSavedCount() {
  savedCount.textContent = String(saved.size);
  savedCount.setAttribute("aria-label", `${saved.size} saved ${saved.size === 1 ? "piece" : "pieces"}`);
}

function updateBagCount() {
  const count = Object.values(cart).reduce((total, quantity) => total + quantity, 0);
  bagCount.textContent = String(count);
  document.querySelector("#bag-open").setAttribute("aria-label", `Open shopping bag, ${count} ${count === 1 ? "item" : "items"}`);
  document.querySelector("#bag-title-count").textContent = `(${count})`;
  renderBag();
}

function renderBag() {
  const bagItems = document.querySelector("#bag-items");
  const bagEmpty = document.querySelector("#bag-empty");
  const bagFooter = document.querySelector("#bag-footer");
  const entries = Object.entries(cart);
  const count = entries.reduce((total, [, quantity]) => total + quantity, 0);
  const total = entries.reduce((sum, [id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return sum + (product ? product.price * quantity : 0);
  }, 0);

  bagEmpty.hidden = count > 0;
  bagFooter.hidden = count === 0;
  bagItems.innerHTML = entries.map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    if (!product) return "";
    return `
      <article class="bag-item">
        <img src="${product.image}" alt="">
        <div>
          <h3>${product.name}</h3>
          <p>${product.type}</p>
          <div class="quantity-control" aria-label="Quantity for ${product.name}">
            <button type="button" data-quantity-id="${id}" data-change="-1" aria-label="Remove one ${product.name}">−</button>
            <span>${quantity}</span>
            <button type="button" data-quantity-id="${id}" data-change="1" aria-label="Add one ${product.name}">+</button>
          </div>
          <button class="remove-item" type="button" data-remove-id="${id}">Remove</button>
        </div>
        <strong class="bag-item-price">${formatPrice(product.price * quantity)}</strong>
      </article>
    `;
  }).join("");

  document.querySelector("#bag-total").textContent = formatPrice(total);
}

function addToBag(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  cart[id] = Math.min((cart[id] || 0) + 1, 99);
  saveStoredValue(storageKeys.cart, cart);
  updateBagCount();
  showToast(`${product.name} is in your bag.`);
}

function toggleSaved(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  if (saved.has(id)) {
    saved.delete(id);
    showToast(`${product.name} removed from your saved pieces.`);
  } else {
    saved.add(id);
    showToast(`${product.name} saved for later.`);
  }
  saveStoredValue(storageKeys.saved, [...saved]);
  updateSavedCount();
  renderProducts();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

function renderSearchResults(query = "") {
  const normalizedQuery = query.trim().toLowerCase();
  const matches = products.filter((product) => {
    const haystack = `${product.name} ${product.type} ${product.search}`.toLowerCase();
    return !normalizedQuery || haystack.includes(normalizedQuery);
  }).slice(0, 5);

  document.querySelector("#search-hint").textContent = normalizedQuery
    ? `${matches.length} ${matches.length === 1 ? "little love" : "little loves"} found`
    : "A few things we think you'll love.";

  const results = document.querySelector("#search-results");
  results.innerHTML = matches.length
    ? matches.map((product) => `
      <a class="search-result" href="#the-edit" data-search-result>
        <img src="${product.image}" alt="">
        <div><h3>${product.name}</h3><p>${product.type}</p></div>
        <span>${formatPrice(product.price)}</span>
      </a>
    `).join("")
    : `<p class="search-no-results">We couldn't find that one. Try another word or browse the full edit.</p>`;
}

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

document.querySelector("#clear-filter").addEventListener("click", () => setFilter("all"));

productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add-id]");
  const favoriteButton = event.target.closest("[data-favorite-id]");
  if (addButton) addToBag(addButton.dataset.addId);
  if (favoriteButton) toggleSaved(favoriteButton.dataset.favoriteId);
});

document.querySelectorAll("[data-collection-filter]").forEach((link) => {
  link.addEventListener("click", () => setFilter(link.dataset.collectionFilter));
});

document.querySelector("#bag-open").addEventListener("click", () => bagDialog.showModal());
document.querySelector("#search-open").addEventListener("click", () => {
  searchDialog.showModal();
  renderSearchResults();
  window.setTimeout(() => document.querySelector("#search-input").focus(), 0);
});

document.querySelectorAll(".dialog-close").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

document.querySelector("#search-input").addEventListener("input", (event) => {
  renderSearchResults(event.target.value);
});

document.querySelector("#search-results").addEventListener("click", (event) => {
  if (event.target.closest("[data-search-result]")) searchDialog.close();
});

document.querySelector("#bag-items").addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity-id]");
  const removeButton = event.target.closest("[data-remove-id]");

  if (quantityButton) {
    const id = quantityButton.dataset.quantityId;
    const nextQuantity = (cart[id] || 0) + Number(quantityButton.dataset.change);
    if (nextQuantity <= 0) delete cart[id];
    else cart[id] = Math.min(nextQuantity, 99);
    saveStoredValue(storageKeys.cart, cart);
    updateBagCount();
  }

  if (removeButton) {
    delete cart[removeButton.dataset.removeId];
    saveStoredValue(storageKeys.cart, cart);
    updateBagCount();
    showToast("Piece removed from your bag.");
  }
});

document.querySelector("#bag-shop").addEventListener("click", () => {
  bagDialog.close();
  document.querySelector("#the-edit").scrollIntoView({ behavior: "smooth" });
});

document.querySelector("#checkout-button").addEventListener("click", () => {
  showToast("Checkout is a demo and isn't connected to payments.");
});

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  primaryNav.classList.toggle("is-open", !isExpanded);
});

primaryNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    primaryNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }
});

document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const emailInput = document.querySelector("#newsletter-email");
  if (!emailInput.reportValidity()) return;
  saveStoredValue(storageKeys.newsletter, emailInput.value.trim());
  document.querySelector("#newsletter-message").textContent = "Thanks — your email is saved on this device for this demo.";
  emailInput.value = "";
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

renderProducts();
updateSavedCount();
updateBagCount();
