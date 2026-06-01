const products = window.ATELIER_PRODUCTS || [];
const state = {
  category: "Все",
  query: "",
  sort: "popular",
  cart: loadCart()
};

const TELEGRAM_CONFIG = {
  BOT_TOKEN: "BOT_TOKEN",
  CHAT_ID: "CHAT_ID"
};

const CATEGORY_IMAGES = {
  "Игровые ПК": "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=900&q=80",
  "Готовые сборки": "https://images.unsplash.com/photo-1593640495253-23196b27a87f?auto=format&fit=crop&w=900&q=80",
  "Ноутбуки": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
  "Мониторы": "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80",
  "Видеокарты": "https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=900&q=80",
  "Процессоры": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
  "Материнские платы": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
  "Комплектующие": "https://images.unsplash.com/photo-1555617981-dac3880eac6e?auto=format&fit=crop&w=900&q=80",
  "Клавиатуры и мыши": "https://images.unsplash.com/photo-1541140532154-b024d705b90a?auto=format&fit=crop&w=900&q=80",
  "Аксессуары": "https://images.unsplash.com/photo-1599669454699-248893623440?auto=format&fit=crop&w=900&q=80"
};

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=900&q=80";

// Реальную отправку в Telegram можно подключить позже через TELEGRAM_CONFIG.
// Не вставляйте настоящий BOT_TOKEN и CHAT_ID в публичный frontend-код.

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const money = value => `${Number(value).toLocaleString("ru-RU")} c.`;

document.addEventListener("DOMContentLoaded", () => {
  initLoader();
  initSmoothScroll();
  initCursor();
  initThreeBackground();
  initHeroMotion();
  initMobileMenu();
  initScrollProgress();
  initFaq();
  initForms();
  renderCategories();
  renderFilters();
  renderProducts();
  renderCart();
  initAnimations();
  $("#year").textContent = new Date().getFullYear();
});

function initLoader() {
  const loader = $("#loader");
  const count = $("#loaderCount");
  if (!loader || !count) return;

  let pct = 0;
  let finished = false;
  const tick = () => {
    if (finished) return;
    pct = Math.min(100, pct + Math.random() * 16);
    count.textContent = `LOADING · ${Math.floor(pct)}%`;
    if (pct < 100) {
      window.setTimeout(tick, 70);
      return;
    }
    window.setTimeout(() => {
      finished = true;
      loader.style.opacity = "0";
      loader.style.visibility = "hidden";
      loader.style.transition = "opacity .65s ease, visibility .65s";
    }, 260);
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(tick);
  } else {
    tick();
  }

  window.setTimeout(() => {
    if (!finished) {
      pct = 100;
      tick();
    }
  }, 3500);
}

function initSmoothScroll() {
  if (!window.Lenis || prefersReducedMotion()) return;

  const lenis = new Lenis({
    duration: 1.25,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    smoothTouch: false
  });

  window.__lenis = lenis;

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = $(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    lenis.scrollTo(target, { offset: -20, duration: 1.2 });
  });

  if (window.gsap && window.ScrollTrigger) {
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
}

function initCursor() {
  if (isTouchDevice()) return;

  const dot = $("#cursorDot");
  const ring = $("#cursorRing");
  if (!dot || !ring) return;

  let mx = innerWidth / 2;
  let my = innerHeight / 2;
  let rx = mx;
  let ry = my;

  window.addEventListener("pointermove", event => {
    mx = event.clientX;
    my = event.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  });

  const loop = () => {
    rx += (mx - rx) * .18;
    ry += (my - ry) * .18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  };
  loop();

  document.addEventListener("pointerover", event => {
    if (event.target.closest("a, button, input, select, textarea, .magnetic")) {
      document.body.classList.add("cursor-grow");
    }
  });

  document.addEventListener("pointerout", event => {
    if (event.target.closest("a, button, input, select, textarea, .magnetic")) {
      document.body.classList.remove("cursor-grow");
    }
  });
}

function initThreeBackground() {
  if (!window.THREE || prefersReducedMotion()) return;

  const canvas = $("#bgCanvas");
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, .1, 200);
  camera.position.z = 60;

  const count = 900;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - .5) * 210;
    positions[i * 3 + 1] = (Math.random() - .5) * 130;
    positions[i * 3 + 2] = (Math.random() - .5) * 130;
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0x7EE7FF,
    size: .42,
    transparent: true,
    opacity: .48,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener("pointermove", event => {
    mouseX = event.clientX / window.innerWidth - .5;
    mouseY = event.clientY / window.innerHeight - .5;
  });

  window.addEventListener("resize", () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });

  function animate() {
    points.rotation.y += .0007;
    points.rotation.x += .00025;
    camera.position.x += (mouseX * 9 - camera.position.x) * .035;
    camera.position.y += (-mouseY * 7 - camera.position.y) * .035;
    camera.lookAt(scene.position);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
}

function initHeroMotion() {
  const stage = $("#heroStage");
  if (!stage || prefersReducedMotion()) return;

  stage.addEventListener("pointermove", event => {
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) / rect.width;
    const y = (event.clientY - rect.top - rect.height / 2) / rect.height;
    stage.style.transform = `rotateX(${-y * 3}deg) rotateY(${x * 4}deg)`;
  });

  stage.addEventListener("pointerleave", () => {
    stage.style.transform = "rotateX(0) rotateY(0)";
  });
}

function initMobileMenu() {
  const burger = $("#burger");
  const menu = $("#mobileMenu");
  const nav = $("#nav");

  burger?.addEventListener("click", () => menu.classList.toggle("open"));
  $$("#mobileMenu a").forEach(link => link.addEventListener("click", () => menu.classList.remove("open")));

  window.addEventListener("scroll", () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 40);
  }, { passive: true });
}

function initScrollProgress() {
  const progress = $("#scrollProgress");
  if (!progress) return;

  window.addEventListener("scroll", () => {
    const height = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = height > 0 ? `${(window.scrollY / height) * 100}%` : "0%";
  }, { passive: true });
}

function initFaq() {
  $$(".faq-item").forEach(item => {
    item.addEventListener("click", () => item.classList.toggle("open"));
  });
}

function initForms() {
  $("#searchInput")?.addEventListener("input", event => {
    state.query = event.target.value.trim().toLowerCase();
    renderProducts();
  });

  $("#sortSelect")?.addEventListener("change", event => {
    state.sort = event.target.value;
    renderProducts();
  });

  $("#cartOpen")?.addEventListener("click", openCart);
  $("#cartClose")?.addEventListener("click", closeCart);
  $("#cartBackdrop")?.addEventListener("click", closeCart);
  $("#checkoutLink")?.addEventListener("click", closeCart);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeCart();
  });

  document.addEventListener("click", event => {
    const filterLink = event.target.closest("[data-filter-link]");
    if (!filterLink) return;
    state.category = filterLink.dataset.filterLink;
    renderFilters();
    renderProducts();
  });

  $("#orderForm")?.addEventListener("submit", handleOrderSubmit);
}

function renderCategories() {
  const grid = $("#categoryGrid");
  if (!grid) return;

  const categories = getCategories().filter(category => category !== "Все");
  grid.innerHTML = categories.map(category => {
    const count = products.filter(product => product.category === category).length;
    return `
      <button class="category-card magnetic" type="button" data-category="${category}">
        <span class="category-photo">
          <img src="${imageForCategory(category)}" alt="${category}" loading="lazy" />
        </span>
        <span class="category-content">
          <span class="category-icon">${categoryIcon(category)}</span>
          <h3>${category}</h3>
          <p>${count} ${plural(count, "позиция", "позиции", "позиций")} в демо-каталоге</p>
        </span>
      </button>
    `;
  }).join("");

  $$(".category-card", grid).forEach(card => {
    card.addEventListener("click", () => {
      state.category = card.dataset.category;
      renderFilters();
      renderProducts();
      $("#catalog").scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    });
  });
}

function renderFilters() {
  const row = $("#filterRow");
  if (!row) return;

  row.innerHTML = getCategories().map(category => `
    <button class="filter-button ${state.category === category ? "active" : ""}" type="button" data-filter="${category}">
      ${category}
    </button>
  `).join("");

  $$(".filter-button", row).forEach(button => {
    button.addEventListener("click", () => {
      state.category = button.dataset.filter;
      renderFilters();
      renderProducts();
    });
  });
}

function renderProducts() {
  const grid = $("#productGrid");
  const meta = $("#catalogMeta");
  if (!grid) return;

  const filtered = products
    .filter(product => state.category === "Все" || product.category === state.category)
    .filter(product => {
      if (!state.query) return true;
      return [product.name, product.category, ...product.specs].join(" ").toLowerCase().includes(state.query);
    })
    .sort(sortProducts);

  meta.textContent = `Найдено: ${filtered.length} ${plural(filtered.length, "товар", "товара", "товаров")}`;

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-cart">По этому запросу ничего не найдено. Попробуйте другую категорию или очистите поиск.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(product => `
    <article class="product-card" data-reveal>
      <div class="product-visual" data-type="${product.category}">
        <img src="${imageForCategory(product.category)}" alt="${product.name}" loading="lazy" />
      </div>
      <div class="product-body">
        <div class="product-topline"><span>${product.category}</span><span>${product.stock}</span></div>
        <h3>${product.name}</h3>
        <div class="spec-list">${product.specs.map(spec => `<span>${spec}</span>`).join("")}</div>
        <div class="rating-stock"><span class="rating">${ratingStars(product.rating)} ${product.rating}</span><span>${product.popular}% выбор</span></div>
        <div class="price-row">
          <span class="price">${money(product.price)}</span>
          ${product.oldPrice ? `<span class="old-price">${money(product.oldPrice)}</span>` : ""}
        </div>
        <button class="add-button magnetic" type="button" data-add="${product.id}">В корзину</button>
      </div>
    </article>
  `).join("");

  $$("[data-add]", grid).forEach(button => {
    button.addEventListener("click", () => addToCart(button.dataset.add));
  });

  revealNewCards();
}

function imageForCategory(category) {
  return CATEGORY_IMAGES[category] || FALLBACK_IMAGE;
}

function sortProducts(a, b) {
  if (state.sort === "price-asc") return a.price - b.price;
  if (state.sort === "price-desc") return b.price - a.price;
  if (state.sort === "rating") return b.rating - a.rating;
  return b.popular - a.popular;
}

function addToCart(id) {
  const item = state.cart.find(entry => entry.id === id);
  if (item) {
    item.qty += 1;
  } else {
    state.cart.push({ id, qty: 1 });
  }
  saveCart();
  renderCart();
  openCart();
}

function renderCart() {
  const count = $("#cartCount");
  const list = $("#cartItems");
  const total = $("#cartTotal");
  if (!count || !list || !total) return;

  const items = state.cart
    .map(entry => ({ ...entry, product: products.find(product => product.id === entry.id) }))
    .filter(entry => entry.product);

  count.textContent = items.reduce((sum, item) => sum + item.qty, 0);
  total.textContent = money(items.reduce((sum, item) => sum + item.product.price * item.qty, 0));

  if (!items.length) {
    list.innerHTML = `<div class="empty-cart">Корзина пока пустая. Добавьте товары из каталога, и они сохранятся в браузере.</div>`;
    return;
  }

  list.innerHTML = items.map(item => `
    <article class="cart-item">
      <div class="cart-thumb" aria-hidden="true"></div>
      <div>
        <h3>${item.product.name}</h3>
        <p>${money(item.product.price)} · ${item.product.category}</p>
        <div class="qty-row">
          <button type="button" data-dec="${item.id}" aria-label="Уменьшить количество">−</button>
          <span>${item.qty}</span>
          <button type="button" data-inc="${item.id}" aria-label="Увеличить количество">+</button>
          <button class="remove-item" type="button" data-remove="${item.id}">Удалить</button>
        </div>
      </div>
    </article>
  `).join("");

  $$("[data-inc]", list).forEach(button => button.addEventListener("click", () => changeQty(button.dataset.inc, 1)));
  $$("[data-dec]", list).forEach(button => button.addEventListener("click", () => changeQty(button.dataset.dec, -1)));
  $$("[data-remove]", list).forEach(button => button.addEventListener("click", () => removeFromCart(button.dataset.remove)));
}

function changeQty(id, delta) {
  const item = state.cart.find(entry => entry.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  state.cart = state.cart.filter(entry => entry.id !== id);
  saveCart();
  renderCart();
}

function openCart() {
  const drawer = $("#cartDrawer");
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("drawer-open");
  window.__lenis?.stop();
}

function closeCart() {
  const drawer = $("#cartDrawer");
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("drawer-open");
  window.__lenis?.start();
}

function handleOrderSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const message = $("#orderMessage");
  const customer = {
    name: form.name.value.trim(),
    phone: form.phone.value.trim(),
    address: form.address.value.trim(),
    comment: form.comment.value.trim()
  };

  if (!customer.name || !customer.phone) {
    showOrderMessage("Пожалуйста, заполните имя и телефон.");
    return;
  }

  const items = state.cart
    .map(entry => ({ ...entry, product: products.find(product => product.id === entry.id) }))
    .filter(entry => entry.product);

  if (!items.length) {
    showOrderMessage("Добавьте хотя бы один товар в корзину перед оформлением заказа.");
    return;
  }

  const order = {
    id: `AT-${Date.now()}`,
    createdAt: new Date().toISOString(),
    customer,
    telegram: TELEGRAM_CONFIG,
    items: items.map(item => ({
      id: item.product.id,
      name: item.product.name,
      category: item.product.category,
      price: item.product.price,
      qty: item.qty
    })),
    total: items.reduce((sum, item) => sum + item.product.price * item.qty, 0)
  };

  const orders = JSON.parse(localStorage.getItem("atelierTechOrders") || "[]");
  orders.push(order);
  localStorage.setItem("atelierTechOrders", JSON.stringify(orders));
  console.log("ATELIER TECH order", order);

  state.cart = [];
  saveCart();
  renderCart();
  form.reset();
  showOrderMessage(`Заказ ${order.id} успешно оформлен. Мы свяжемся с вами для подтверждения.`);
}

function showOrderMessage(text) {
  const message = $("#orderMessage");
  message.textContent = text;
  message.classList.add("show");
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("atelierTechCart") || "[]");
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem("atelierTechCart", JSON.stringify(state.cart));
}

function getCategories() {
  return ["Все", ...new Set(products.map(product => product.category))];
}

function ratingStars(rating) {
  const full = Math.round(rating);
  return "★★★★★".slice(0, full);
}

function plural(count, one, two, five) {
  const n = Math.abs(count) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return five;
  if (n1 > 1 && n1 < 5) return two;
  if (n1 === 1) return one;
  return five;
}

function categoryIcon(category) {
  const icons = {
    "Игровые ПК": '<svg viewBox="0 0 24 24"><path d="M7 3h10v18H7zM10 7h4M10 11h4M10 15h4" /></svg>',
    "Готовые сборки": '<svg viewBox="0 0 24 24"><path d="M4 6h16v12H4zM8 21h8M12 18v3" /></svg>',
    "Ноутбуки": '<svg viewBox="0 0 24 24"><path d="M5 5h14v10H5zM3 19h18" /></svg>',
    "Мониторы": '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H4zM9 21h6M12 16v5" /></svg>',
    "Видеокарты": '<svg viewBox="0 0 24 24"><path d="M4 8h12v8H4zM16 10h4M16 14h4M7 11h3M7 14h6" /></svg>',
    "Процессоры": '<svg viewBox="0 0 24 24"><path d="M7 7h10v10H7zM3 9h4M3 15h4M17 9h4M17 15h4M9 3v4M15 3v4M9 17v4M15 17v4" /></svg>',
    "Материнские платы": '<svg viewBox="0 0 24 24"><path d="M5 5h14v14H5zM8 8h4v4H8zM15 8h1M15 12h1M8 16h8" /></svg>',
    "Комплектующие": '<svg viewBox="0 0 24 24"><path d="M6 7h12M6 12h12M6 17h12M9 5v14M15 5v14" /></svg>',
    "Клавиатуры и мыши": '<svg viewBox="0 0 24 24"><path d="M3 8h12v8H3zM17 8a4 4 0 0 1 4 4v2a3 3 0 0 1-6 0v-2a4 4 0 0 1 2-4zM6 11h1M9 11h1M12 11h1M6 14h6" /></svg>',
    "Аксессуары": '<svg viewBox="0 0 24 24"><path d="M8 9a4 4 0 0 1 8 0v3a4 4 0 0 1-8 0zM5 21h14M12 16v5" /></svg>'
  };

  return icons[category] || '<svg viewBox="0 0 24 24"><path d="M5 5h14v14H5z" /></svg>';
}

function initAnimations() {
  if (!window.gsap || !window.ScrollTrigger || prefersReducedMotion()) return;

  gsap.registerPlugin(ScrollTrigger);

  gsap.fromTo("[data-hero-line]", { yPercent: 105, opacity: 0 }, {
    yPercent: 0,
    opacity: 1,
    duration: 1.1,
    ease: "expo.out",
    stagger: .12,
    delay: .35
  });

  gsap.fromTo("[data-hero-fade]", { opacity: 0, y: 30 }, {
    opacity: 1,
    y: 0,
    duration: 1,
    ease: "expo.out",
    stagger: .1,
    delay: .72
  });

  $("[data-hero-line]")?.parentElement?.classList.add("ready");

  revealNewCards();
}

function revealNewCards() {
  if (!window.gsap || !window.ScrollTrigger || prefersReducedMotion()) return;

  gsap.utils.toArray("[data-reveal]").forEach(element => {
    if (element.dataset.revealed === "true") return;
    element.dataset.revealed = "true";
    gsap.from(element, {
      y: 28,
      immediateRender: false,
      duration: .75,
      ease: "expo.out",
      clearProps: "transform",
      scrollTrigger: { trigger: element, start: "top 88%" }
    });
  });
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isTouchDevice() {
  return "ontouchstart" in window || navigator.maxTouchPoints > 0;
}
