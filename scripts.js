document.addEventListener("DOMContentLoaded", () => {
  // ------------------------------
  // Subscribe
  // ------------------------------
  const subscribeForm = document.querySelector(
    'footer section[aria-labelledby="subscribe-title"] form'
  );
  const subscribeBtn = document.getElementById("subscribe-btn");

  if (subscribeBtn) {
    subscribeBtn.addEventListener("click", (e) => {
      if (
        subscribeForm &&
        typeof subscribeForm.checkValidity === "function" &&
        !subscribeForm.checkValidity()
      ) {
        if (typeof subscribeForm.reportValidity === "function") {
          subscribeForm.reportValidity();
        }
        return;
      }

      e.preventDefault();
      alert("Thank you for subscribing.");
    });
  } else if (subscribeForm) {
    subscribeForm.addEventListener("submit", (e) => {
      e.preventDefault();
      alert("Thank you for subscribing.");
    });
  }

  // ------------------------------
  // Shopping Cart
  // sessionStorage key: "bvnCart"
  // ------------------------------
  const CART_KEY = "bvnCart";

  const cartModal = document.getElementById("cart-modal");
  const cartItemsContainer = document.getElementById("cart-items");
  const cartTotalElement = document.getElementById("cart-total");
  const viewCartBtn = document.getElementById("view-cart");

  const modalClearBtn = document.getElementById("modal-clear-cart");
  const modalProcessBtn = document.getElementById("modal-process-order");

  const clearCartBtn = document.getElementById("clear-cart");
  const processOrderBtn = document.getElementById("process-order");

  function getCart() {
    try {
      const raw = sessionStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      return [];
    }
  }

  function setCart(cart) {
    sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function clearCartStorage() {
    sessionStorage.removeItem(CART_KEY);
  }

  function renderCart() {
    if (!cartItemsContainer || !cartTotalElement) return;

    const cart = getCart();
    cartItemsContainer.innerHTML = "";

    if (!cart.length) {
      cartItemsContainer.innerHTML = "<p>Your cart is empty.</p>";
      cartTotalElement.textContent = "0.00";
      return;
    }

    const ul = document.createElement("ul");
    let total = 0;

    cart.forEach((item) => {
      const price = Number(item.price) || 0;
      total += price;

      const li = document.createElement("li");
      const left = document.createElement("span");
      const right = document.createElement("span");

      left.textContent = item.name || "Item";
      right.textContent = `$${price.toFixed(2)}`;

      li.appendChild(left);
      li.appendChild(right);
      ul.appendChild(li);
    });

    cartItemsContainer.appendChild(ul);
    cartTotalElement.textContent = total.toFixed(2);
  }

  function addToCart(name, price) {
    const cart = getCart();
    cart.push({ name, price });
    setCart(cart);
  }

  function handleClearCart() {
    clearCartStorage();
    renderCart();
    alert("Cart cleared.");
  }

  function handleProcessOrder() {
    alert("Thank you for your order.");
    clearCartStorage();
    renderCart();
    if (cartModal && typeof cartModal.close === "function") {
      cartModal.close();
    }
  }

  // Add to Cart buttons 
  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.getAttribute("data-name") || "Item";
      const price = parseFloat(btn.getAttribute("data-price") || "0");
      addToCart(name, Number.isFinite(price) ? price : 0);
      alert("Item added to the cart.");
    });
  });

  // View Cart (Gallery)
  if (viewCartBtn) {
    viewCartBtn.addEventListener("click", () => {
      renderCart();
      if (cartModal && typeof cartModal.showModal === "function") {
        cartModal.showModal();
      }
    });
  }

  // Clear Cart / Process Order 
  if (modalClearBtn) modalClearBtn.addEventListener("click", handleClearCart);
  if (modalProcessBtn) modalProcessBtn.addEventListener("click", handleProcessOrder);

  // Clear Cart / Process Order 
  if (clearCartBtn) clearCartBtn.addEventListener("click", handleClearCart);
  if (processOrderBtn) processOrderBtn.addEventListener("click", handleProcessOrder);

  // ------------------------------
  // Custom Order / Feedback Form 
  // localStorage key: "bvnCustomOrder"
  // ------------------------------
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      if (
        typeof contactForm.checkValidity === "function" &&
        !contactForm.checkValidity()
      ) {
        return;
      }

      e.preventDefault();

      const data = {
        fullName: document.getElementById("full-name")?.value?.trim() || "",
        email: document.getElementById("email")?.value?.trim() || "",
        phone: document.getElementById("phone")?.value?.trim() || "",
        feedbackTopic: document.getElementById("feedback-topic")?.value || "",
        message: document.getElementById("message")?.value?.trim() || "",
        itemType: document.getElementById("item-type")?.value?.trim() || "",
        quantity: document.getElementById("quantity")?.value || "",
        dateNeeded: document.getElementById("date-needed")?.value || "",
        fulfillment:
          contactForm.querySelector('input[name="fulfillment"]:checked')?.value ||
          "",
        notes: document.getElementById("notes")?.value?.trim() || "",
        submittedAt: new Date().toISOString(),
      };

      localStorage.setItem("bvnCustomOrder", JSON.stringify(data));
      alert("Thank you for your message.");
    });
  }
});


/* -----------------------------
 ----------Testimonials----------
--------------------------------*/
const feedbackForm = document.getElementById("feedback-form");
const feedbackListEl = document.getElementById("feedback-list");
const FEEDBACK_KEY = "bvnCustomerFeedback";

function loadFeedback() {
  try {
    return JSON.parse(localStorage.getItem(FEEDBACK_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveFeedback(items) {
  localStorage.setItem(FEEDBACK_KEY, JSON.stringify(items));
}

function renderFeedback() {
  if (!feedbackListEl) return;

  const items = loadFeedback();
  if (!items.length) {
    feedbackListEl.innerHTML = `<p class="muted">No feedback yet. Be the first to share!</p>`;
    return;
  }

  feedbackListEl.innerHTML = items
    .slice()
    .reverse()
    .slice(0, 6)
    .map((f) => {
      const stars = "★★★★★".slice(0, Number(f.rating || 0)).padEnd(5, "☆");
      const safeName = (f.name || "Anonymous").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const safeMsg = (f.message || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      return `
        <article class="feedback-card">
          <div class="meta">
            <strong>${safeName}</strong>
            <span class="stars" aria-label="Rating ${f.rating} out of 5">${stars}</span>
            <span>${f.date || ""}</span>
          </div>
          <p>${safeMsg}</p>
        </article>
      `;
    })
    .join("");
}

if (feedbackForm) {
  feedbackForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("fb-name")?.value.trim();
    const rating = document.getElementById("fb-rating")?.value;
    const message = document.getElementById("fb-message")?.value.trim();

    if (!name || !rating || !message) {
      alert("Please complete all feedback fields before submitting.");
      return;
    }

    const items = loadFeedback();
    items.push({
      name,
      rating,
      message,
      date: new Date().toLocaleDateString(),
    });
    saveFeedback(items);

    feedbackForm.reset();
    alert("Thank you for your feedback.");
    renderFeedback();
  });

  renderFeedback();
}

