/* ==========================================================================
   Chamunda Sweets — Shared Application & Cart Logic
   Handles navigation, cart management (localStorage), product cards, and toasts.
   ========================================================================== */

(function () {
  const CART_KEY = "chamunda_cart";

  /**
   * Formats a number into Indian Rupee currency string.
   * @param {number} amount
   * @returns {string}
   */
  window.formatPrice = function (amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN");
  };

  /**
   * Escapes HTML characters to safely display user-entered strings.
   * @param {string} str
   * @returns {string}
   */
  window.escapeHTML = function (str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  /**
   * Reads the shopping cart array from localStorage.
   * @returns {Array<{id: string, quantity: number}>}
   */
  window.getCart = function () {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Failed to load cart:", error);
      return [];
    }
  };

  /**
   * Saves the shopping cart array to localStorage and refreshes navbar badge.
   * @param {Array<{id: string, quantity: number}>} cart
   */
  window.saveCart = function (cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    window.updateCartBadge();
  };

  /**
   * Adds a product to the cart by product ID.
   * @param {string} productId
   * @param {number} quantity
   */
  window.addToCart = function (productId, quantity = 1) {
    const products = window.getProducts();
    const product = products.find((p) => p.id === productId);
    if (!product) {
      window.showToast("Sorry, this sweet could not be found.");
      return;
    }

    const qtyToAdd = Math.max(1, parseInt(quantity, 10) || 1);
    const cart = window.getCart();
    const existingItem = cart.find((item) => item.id === productId);

    if (existingItem) {
      existingItem.quantity += qtyToAdd;
    } else {
      cart.push({ id: productId, quantity: qtyToAdd });
    }

    window.saveCart(cart);
    window.showToast(`${product.name} (${qtyToAdd}) added to cart!`);
  };

  /**
   * Updates quantity for a cart item. Removes item if quantity drops below 1.
   * @param {string} productId
   * @param {number} delta
   */
  window.updateCartItemQuantity = function (productId, delta) {
    let cart = window.getCart();
    const index = cart.findIndex((item) => item.id === productId);
    if (index === -1) return;

    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }
    window.saveCart(cart);
  };

  /**
   * Removes an item completely from the cart.
   * @param {string} productId
   */
  window.removeFromCart = function (productId) {
    const cart = window.getCart().filter((item) => item.id !== productId);
    window.saveCart(cart);
  };

  /**
   * Clears all items from the cart.
   */
  window.clearCart = function () {
    window.saveCart([]);
  };

  /**
   * Returns enriched cart items paired with product details and calculated totals.
   */
  window.getCartSummary = function () {
    const cart = window.getCart();
    const products = window.getProducts();
    const items = [];

    cart.forEach((cartItem) => {
      const product = products.find((p) => p.id === cartItem.id);
      if (product) {
        const lineTotal = product.price * cartItem.quantity;
        items.push({
          ...product,
          quantity: cartItem.quantity,
          lineTotal,
        });
      }
    });

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const deliveryFee = subtotal === 0 || subtotal >= 999 ? 0 : 60;
    const total = subtotal + deliveryFee;
    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

    return { items, subtotal, deliveryFee, total, totalCount };
  };

  /**
   * Updates the cart count badge in the navigation bar.
   */
  window.updateCartBadge = function () {
    const badges = document.querySelectorAll(".cart-badge");
    const cart = window.getCart();
    const totalQty = cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
    badges.forEach((badge) => {
      badge.textContent = totalQty;
    });
  };

  /**
   * Displays a temporary floating notification message.
   * @param {string} message
   */
  window.showToast = function (message) {
    let container = document.getElementById("toastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "toastContainer";
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<span>&#10024;</span><span>${window.escapeHTML(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(20px)";
      toast.style.transition = "opacity 0.25s ease, transform 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  };

  /**
   * Generates reusable HTML markup for a sweet product card.
   * @param {Object} product
   * @returns {string}
   */
  window.renderProductCard = function (product) {
    const safeName = window.escapeHTML(product.name);
    const safeCategory = window.escapeHTML(product.category);
    const safeDesc = window.escapeHTML(product.description);
    const safeWeight = window.escapeHTML(product.weight || "500g");
    const safeImage = window.escapeHTML(product.image);

    return `
      <article class="product-card">
        <a href="product.html?id=${encodeURIComponent(product.id)}" class="product-img-wrap" aria-label="View ${safeName}">
          <img src="${safeImage}" alt="${safeName}" loading="lazy" onerror="this.src='assets/images/hero-sweets.jpg'">
          <span class="product-tag">${safeCategory}</span>
          ${product.isBestSeller ? '<span class="product-badge-bestseller">Best Seller</span>' : ""}
        </a>
        <div class="product-body">
          <a href="product.html?id=${encodeURIComponent(product.id)}">
            <h3 class="product-title">${safeName}</h3>
          </a>
          <p class="product-desc">${safeDesc}</p>
          <div class="product-footer">
            <div class="product-price">
              ${window.formatPrice(product.price)}
              <small>${safeWeight} pack</small>
            </div>
            <button type="button" class="btn btn-primary btn-sm" onclick="addToCart('${window.escapeHTML(product.id)}', 1)">
              + Add to Cart
            </button>
          </div>
        </div>
      </article>
    `;
  };

  /**
   * Initializes mobile navigation toggle and active cart badge on page load.
   */
  document.addEventListener("DOMContentLoaded", () => {
    window.updateCartBadge();

    const menuBtn = document.getElementById("mobileMenuBtn");
    const navLinks = document.getElementById("navLinks");
    if (menuBtn && navLinks) {
      menuBtn.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
      });
    }
  });
})();
