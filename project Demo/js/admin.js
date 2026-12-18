/* ==========================================================================
   Chamunda Sweets — Admin Dashboard Logic
   Handles demo authentication, product CRUD, and order status updates.
   ========================================================================== */

(function () {
  const ADMIN_SESSION_KEY = "chamunda_admin_logged_in";
  const DEMO_USER = "admin";
  const DEMO_PASS = "chamunda123";

  let activeTab = "products";

  function isLoggedIn() {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";
  }

  function renderView() {
    const loginView = document.getElementById("adminLoginSection");
    const dashboardView = document.getElementById("adminDashboardSection");

    if (isLoggedIn()) {
      loginView.style.display = "none";
      dashboardView.style.display = "block";
      renderStats();
      renderProductsTable();
      renderOrdersTable();
      switchTab(activeTab);
    } else {
      loginView.style.display = "block";
      dashboardView.style.display = "none";
    }
  }

  function renderStats() {
    const products = window.getProducts();
    const orders = window.getOrders();
    const pendingCount = orders.filter((o) => o.status === "Pending" || o.status === "Preparing").length;
    const totalSales = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + (o.total || 0), 0);

    document.getElementById("statProducts").textContent = products.length;
    document.getElementById("statOrders").textContent = orders.length;
    document.getElementById("statPending").textContent = pendingCount;
    document.getElementById("statRevenue").textContent = window.formatPrice(totalSales);
  }

  function renderProductsTable() {
    const tbody = document.getElementById("adminProductsBody");
    const products = window.getProducts();

    if (products.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">
            No sweets found. Click "+ Add New Sweet" to create one.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = products
      .map(
        (p) => `
        <tr>
          <td>
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              <img src="${window.escapeHTML(p.image)}" alt="${window.escapeHTML(p.name)}" style="width: 52px; height: 42px; object-fit: cover; border-radius: 6px; border: 1px solid var(--border-soft);" onerror="this.src='assets/images/hero-sweets.jpg'">
              <div>
                <strong style="color: var(--text-dark); display: block;">${window.escapeHTML(p.name)}</strong>
                <span style="font-size: 0.8rem; color: var(--text-muted);">${window.escapeHTML(p.weight || "500g")}</span>
              </div>
            </div>
          </td>
          <td>${window.escapeHTML(p.category)}</td>
          <td><strong>${window.formatPrice(p.price)}</strong></td>
          <td>
            ${p.isPopular ? '<span class="status-badge status-Preparing" style="margin-right: 4px;">Popular</span>' : ""}
            ${p.isBestSeller ? '<span class="status-badge status-Pending">Best Seller</span>' : ""}
            ${!p.isPopular && !p.isBestSeller ? '<span style="color: var(--text-muted); font-size: 0.85rem;">Standard</span>' : ""}
          </td>
          <td>
            <div style="display: flex; gap: 0.5rem;">
              <button type="button" class="btn btn-secondary btn-sm" onclick="openEditProductModal('${window.escapeHTML(p.id)}')">Edit</button>
              <button type="button" class="btn btn-danger btn-sm" onclick="deleteProductById('${window.escapeHTML(p.id)}')">Delete</button>
            </div>
          </td>
        </tr>
      `
      )
      .join("");
  }

  function getStatusClass(status) {
    if (status === "Out for Delivery") return "status-Out";
    return "status-" + status;
  }

  function renderOrdersTable() {
    const tbody = document.getElementById("adminOrdersBody");
    const orders = window.getOrders();

    if (orders.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">
            No customer orders placed yet.
          </td>
        </tr>
      `;
      return;
    }

    const statuses = ["Pending", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];

    tbody.innerHTML = orders
      .map((order) => {
        const itemsList = (order.items || [])
          .map((item) => `${window.escapeHTML(item.name)} &times; ${item.quantity}`)
          .join("<br>");

        const optionsHTML = statuses
          .map(
            (st) =>
              `<option value="${st}" ${order.status === st ? "selected" : ""}>${st}</option>`
          )
          .join("");

        return `
          <tr>
            <td>
              <strong style="color: var(--text-dark);">${window.escapeHTML(order.orderId)}</strong>
              <div style="font-size: 0.78rem; color: var(--text-muted);">${window.escapeHTML(order.createdAt || "")}</div>
            </td>
            <td>
              <strong style="color: var(--text-dark); display: block;">${window.escapeHTML(order.customerName)}</strong>
              <span style="font-size: 0.82rem; color: var(--text-muted);">${window.escapeHTML(order.mobile)}</span><br>
              <span style="font-size: 0.78rem; color: var(--text-muted);">${window.escapeHTML(order.address)}</span>
            </td>
            <td style="font-size: 0.85rem;">${itemsList}</td>
            <td><strong>${window.formatPrice(order.total)}</strong></td>
            <td>
              <span class="status-badge ${getStatusClass(order.status)}">${window.escapeHTML(order.status)}</span>
            </td>
            <td>
              <select class="form-control" style="padding: 0.4rem 0.6rem; font-size: 0.85rem; min-width: 145px;" onchange="updateOrderStatus('${window.escapeHTML(order.orderId)}', this.value)" aria-label="Update status for ${window.escapeHTML(order.orderId)}">
                ${optionsHTML}
              </select>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function switchTab(tabName) {
    activeTab = tabName;
    const productsPanel = document.getElementById("productsTabPanel");
    const ordersPanel = document.getElementById("ordersTabPanel");
    const tabProdBtn = document.getElementById("tabProductsBtn");
    const tabOrdBtn = document.getElementById("tabOrdersBtn");

    if (tabName === "products") {
      productsPanel.style.display = "block";
      ordersPanel.style.display = "none";
      tabProdBtn.className = "btn btn-primary";
      tabOrdBtn.className = "btn btn-secondary";
    } else {
      productsPanel.style.display = "none";
      ordersPanel.style.display = "block";
      tabProdBtn.className = "btn btn-secondary";
      tabOrdBtn.className = "btn btn-primary";
    }
  }

  function openModal(product = null) {
    const modal = document.getElementById("productModal");
    const title = document.getElementById("modalTitle");
    const form = document.getElementById("productForm");

    form.reset();
    document.getElementById("editProductId").value = product ? product.id : "";

    if (product) {
      title.textContent = "Edit Sweet Details";
      document.getElementById("prodName").value = product.name;
      document.getElementById("prodCategory").value = product.category;
      document.getElementById("prodPrice").value = product.price;
      document.getElementById("prodWeight").value = product.weight || "500g";
      document.getElementById("prodImage").value = product.image;
      document.getElementById("prodDesc").value = product.description;
      document.getElementById("prodIngredients").value = product.ingredients || "";
      document.getElementById("prodPopular").checked = Boolean(product.isPopular);
      document.getElementById("prodBestSeller").checked = Boolean(product.isBestSeller);
    } else {
      title.textContent = "Add New Sweet";
      document.getElementById("prodWeight").value = "500g";
      document.getElementById("prodImage").value = "assets/images/motichoor-laddu.jpg";
    }

    modal.classList.add("open");
  }

  function closeModal() {
    document.getElementById("productModal").classList.remove("open");
  }

  window.openEditProductModal = function (id) {
    const product = window.getProducts().find((p) => p.id === id);
    if (product) openModal(product);
  };

  window.deleteProductById = function (id) {
    const products = window.getProducts();
    const target = products.find((p) => p.id === id);
    if (!target) return;

    if (!confirm(`Are you sure you want to delete "${target.name}"?`)) {
      return;
    }

    const updated = products.filter((p) => p.id !== id);
    window.saveProducts(updated);
    renderStats();
    renderProductsTable();
    window.showToast(`"${target.name}" deleted.`);
  };

  window.updateOrderStatus = function (orderId, newStatus) {
    const orders = window.getOrders();
    const order = orders.find((o) => o.orderId === orderId);
    if (!order) return;

    order.status = newStatus;
    window.saveOrders(orders);
    renderStats();
    renderOrdersTable();
    window.showToast(`Order ${orderId} updated to "${newStatus}".`);
  };

  document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("adminLoginForm");
    const loginError = document.getElementById("loginError");

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const user = document.getElementById("adminUsername").value.trim();
      const pass = document.getElementById("adminPassword").value;

      if (user === DEMO_USER && pass === DEMO_PASS) {
        sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
        loginError.style.display = "none";
        renderView();
        window.showToast("Welcome to Chamunda Sweets Admin!");
      } else {
        loginError.style.display = "block";
      }
    });

    document.getElementById("adminLogoutBtn").addEventListener("click", () => {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      renderView();
      window.showToast("Logged out of Admin Dashboard.");
    });

    document.getElementById("tabProductsBtn").addEventListener("click", () => switchTab("products"));
    document.getElementById("tabOrdersBtn").addEventListener("click", () => switchTab("orders"));
    document.getElementById("openAddProductBtn").addEventListener("click", () => openModal(null));
    document.getElementById("closeModalBtn").addEventListener("click", closeModal);
    document.getElementById("cancelModalBtn").addEventListener("click", closeModal);

    document.getElementById("resetCatalogBtn").addEventListener("click", () => {
      if (confirm("Restore the default 10 sample sweets? Any custom edits will be replaced.")) {
        window.resetDefaultProducts();
        renderStats();
        renderProductsTable();
        window.showToast("Sample catalog restored.");
      }
    });

    document.getElementById("productForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const editId = document.getElementById("editProductId").value;
      const name = document.getElementById("prodName").value.trim();
      const category = document.getElementById("prodCategory").value;
      const price = Number(document.getElementById("prodPrice").value);
      const weight = document.getElementById("prodWeight").value.trim() || "500g";
      const image = document.getElementById("prodImage").value.trim() || "assets/images/hero-sweets.jpg";
      const description = document.getElementById("prodDesc").value.trim();
      const ingredients = document.getElementById("prodIngredients").value.trim();
      const isPopular = document.getElementById("prodPopular").checked;
      const isBestSeller = document.getElementById("prodBestSeller").checked;

      if (!name || price <= 0 || !description) {
        window.showToast("Please fill in sweet name, valid price, and description.");
        return;
      }

      const products = window.getProducts();

      if (editId) {
        const index = products.findIndex((p) => p.id === editId);
        if (index !== -1) {
          products[index] = {
            ...products[index],
            name,
            category,
            price,
            weight,
            image,
            description,
            ingredients,
            isPopular,
            isBestSeller,
          };
          window.showToast(`Updated "${name}" successfully!`);
        }
      } else {
        const slugId =
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") +
          "-" +
          Date.now().toString().slice(-4);

        products.unshift({
          id: slugId,
          name,
          category,
          price,
          weight,
          image,
          description,
          ingredients: ingredients || "Pure desi ghee, fresh khoya, sugar, cardamom.",
          shelfLife: "7 days in cool dry place",
          isPopular,
          isBestSeller,
        });
        window.showToast(`Added "${name}" to the catalog!`);
      }

      window.saveProducts(products);
      closeModal();
      renderStats();
      renderProductsTable();
    });

    renderView();
  });
})();
