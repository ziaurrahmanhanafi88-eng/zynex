"use strict";

// ==========================================
// ZYNEX PRODUCT DETAILS SYSTEM — PREMIUM
// ==========================================

const SUPABASE_URL = "https://bfrluzhuxxsudfcybwks.supabase.co";
const SUPABASE_KEY = "sb_publishable_PewlmDXruPH-aT49y8UP_A_sGp39TND";

let supabaseClient = null;

if (window.supabase) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
} else {
  console.warn("Supabase library could not be loaded. Dynamic content is disabled.");
}

const detailsContent = document.getElementById("detailsContent");
const crumbSep = document.getElementById("crumbSep");
const crumbCurrent = document.getElementById("crumbCurrent");

// ==========================================
// UI CHROME (header, progress, mobile nav)
// ==========================================

function initializeChrome() {
  const header = document.getElementById("siteHeader");
  const toggle = document.getElementById("navToggle");
  const progress = document.getElementById("scrollProgress");
  const year = document.getElementById("currentYear");

  if (year) year.textContent = new Date().getFullYear();

  if (toggle && header) {
    toggle.addEventListener("click", () => {
      const isOpen = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && header.classList.contains("nav-open")) {
        header.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      }
    });

    document.addEventListener("click", event => {
      if (!header.classList.contains("nav-open")) return;
      if (!header.contains(event.target)) {
        header.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      }
    });
  }

  const onScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;

    if (header) header.classList.toggle("scrolled", scrollTop > 30);

    if (progress) {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = height > 0 ? (scrollTop / height) * 100 : 0;
      progress.style.width = Math.min(100, Math.max(0, ratio)) + "%";
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// ==========================================
// REVEAL ANIMATION
// ==========================================

function observeReveals(root) {
  const items = (root || document).querySelectorAll(".details-reveal");

  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach(item => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  items.forEach(item => observer.observe(item));
}

// ==========================================
// HELPERS
// ==========================================

function setBreadcrumb(name) {
  if (!crumbCurrent || !crumbSep) return;

  if (!name) {
    crumbCurrent.hidden = true;
    crumbSep.hidden = true;
    crumbCurrent.textContent = "";
    return;
  }

  crumbCurrent.textContent = name;
  crumbCurrent.hidden = false;
  crumbSep.hidden = false;
}

function parseFeatures(features) {
  if (typeof features === "string") {
    try {
      features = JSON.parse(features);
    } catch {
      features = [];
    }
  }

  if (!Array.isArray(features)) return [];

  return features
    .map(feature => {
      if (typeof feature === "string") return feature;
      if (feature && typeof feature === "object") {
        return feature.name || feature.title || "Feature";
      }
      return String(feature);
    })
    .filter(Boolean);
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// ==========================================
// LOAD PRODUCT
// ==========================================

async function loadProductDetails() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");

  if (!slug) {
    showProductCatalog();
    return;
  }

  if (!supabaseClient) {
    showError("Products are currently unavailable. Please try again later.");
    return;
  }

  try {
    const { data: product, error } = await supabaseClient
      .from("products")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error) throw error;

    if (!product) {
      showError("Product not found or currently unavailable.");
      return;
    }

    displayProduct(product);
    loadRelatedProducts(product);

  } catch (error) {
    console.error("ZYNEX product details error:", error);
    showError("Unable to load product details. Please try again.");
  }
}

// ==========================================
// DISPLAY PRODUCT
// ==========================================

function displayProduct(product) {
  detailsContent.innerHTML = "";

  const hero = createEl("section", "details-hero details-reveal");

  const imageBox = createEl("div", "details-image-box");

  if (product.image_url) {
    const image = document.createElement("img");
    image.className = "details-image";
    image.src = product.image_url;
    image.alt = product.name || "ZYNEX Product";
    image.loading = "eager";
    imageBox.appendChild(image);
  } else {
    imageBox.appendChild(
      createEl("div", "details-image-placeholder", "ZYNEX SOFTWARE")
    );
  }

  const info = createEl("div", "details-info");

  info.appendChild(
    createEl("p", "details-category", product.category || "ZYNEX SOFTWARE")
  );
  info.appendChild(createEl("h1", "details-title", product.name || "Product"));
  info.appendChild(
    createEl(
      "p",
      "details-description",
      product.description || "Explore this ZYNEX software solution."
    )
  );
  info.appendChild(
    createEl("p", "details-price", product.price_text || "Contact for pricing")
  );

  const actions = createEl("div", "details-actions");

  const demoButton = createEl("a", "details-demo-btn", "Request a Demo");
  demoButton.href = "index.html#contact";

  const backButton = createEl("a", "details-ghost-btn", "← All Products");
  backButton.href = "details.html";

  actions.append(demoButton, backButton);
  info.appendChild(actions);

  hero.append(imageBox, info);
  detailsContent.appendChild(hero);

  // FEATURES
  const features = parseFeatures(product.features);

  if (features.length === 0) {
    detailsContent.appendChild(buildFeatureFallback(product));
  } else {
    const featuresSection = createEl("section", "details-features details-reveal");
    featuresSection.appendChild(createEl("h2", null, "Product Features"));
    featuresSection.appendChild(
      createEl(
        "p",
        "details-section-note",
        "Everything included with this ZYNEX solution."
      )
    );

    const featureGrid = createEl("div", "details-feature-grid");

    features.forEach(feature => {
      featureGrid.appendChild(createEl("div", "details-feature", feature));
    });

    featuresSection.appendChild(featureGrid);
    detailsContent.appendChild(featuresSection);
  }

  // RELATED CONTAINER
  const related = createEl("section", "details-related");
  related.id = "relatedProducts";
  detailsContent.appendChild(related);

  document.title = `${product.name || "Product"} | ZYNEX`;
  setBreadcrumb(product.name || "Product");

  observeReveals(detailsContent);
}

// ==========================================
// FEATURE FALLBACK (when no features are set)
// ==========================================

function buildFeatureFallback(product) {
  const section = createEl("section", "details-features details-reveal");

  section.appendChild(createEl("h2", null, "Built for real operations"));
  section.appendChild(
    createEl(
      "p",
      "details-section-note",
      "A closer look at what this ZYNEX solution is designed to do."
    )
  );

  const grid = createEl("div", "details-feature-grid");

  const points = [
    "Clean, modern interface designed for daily use",
    "Secure data handling and role-based access",
    "Fast, responsive experience on desktop and mobile",
    "Direct support and onboarding from the ZYNEX team"
  ];

  points.forEach(point => {
    grid.appendChild(createEl("div", "details-feature", point));
  });

  section.appendChild(grid);

  const cta = createEl("div", "details-cta");
  cta.appendChild(
    createEl(
      "p",
      null,
      "Want a walkthrough of " + (product.name || "this product") + "?"
    )
  );

  const link = createEl("a", "details-demo-btn", "Request a Demo");
  link.href = "index.html#contact";
  cta.appendChild(link);

  section.appendChild(cta);
  return section;
}

// ==========================================
// RELATED PRODUCTS
// ==========================================

async function loadRelatedProducts(current) {
  const container = document.getElementById("relatedProducts");
  if (!container || !supabaseClient) return;

  try {
    const { data: products, error } = await supabaseClient
      .from("products")
      .select("id, name, slug, category, description, price_text, image_url")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(7);

    if (error) throw error;

    const others = (products || [])
      .filter(item => item.slug && item.slug !== current.slug)
      .slice(0, 3);

    if (others.length === 0) return;

    const head = createEl("div", "details-related-head");
    head.appendChild(createEl("h2", null, "More from ZYNEX"));

    const allLink = createEl("a", null, "View all products →");
    allLink.href = "details.html";
    head.appendChild(allLink);

    const grid = createEl("div", "details-catalog-grid");

    others.forEach(product => {
      grid.appendChild(buildProductCard(product));
    });

    container.append(head, grid);
    observeReveals(container);
  } catch (error) {
    console.error("ZYNEX related products error:", error);
  }
}

// ==========================================
// PRODUCT CARD
// ==========================================

function buildProductCard(product) {
  const card = createEl("article", "details-catalog-card details-reveal");

  if (product.image_url) {
    const img = document.createElement("img");
    img.src = product.image_url;
    img.alt = product.name || "ZYNEX Product";
    img.loading = "lazy";
    card.appendChild(img);
  }

  card.appendChild(
    createEl("p", "details-category", product.category || "ZYNEX SOFTWARE")
  );
  card.appendChild(createEl("h3", null, product.name || "Unnamed Product"));
  card.appendChild(
    createEl(
      "p",
      "details-description",
      product.description || "Discover this ZYNEX software product."
    )
  );

  if (product.price_text) {
    card.appendChild(createEl("p", "details-price", product.price_text));
  }

  const link = createEl(
    "a",
    "details-demo-btn",
    product.slug ? "View Details" : "Request a Demo"
  );
  link.href = product.slug
    ? "details.html?slug=" + encodeURIComponent(product.slug)
    : "index.html#contact";

  card.appendChild(link);
  return card;
}

// ==========================================
// ERROR / EMPTY
// ==========================================

function showError(message) {
  detailsContent.innerHTML = "";
  setBreadcrumb(null);

  const error = createEl("div", "details-error");

  const icon = createEl("div", "details-empty-icon", "!");
  const text = createEl("p", null, message);

  const back = createEl("a", "details-demo-btn", "Browse All Products");
  back.href = "details.html";

  error.append(icon, text, back);
  detailsContent.appendChild(error);
}

// ==========================================
// PRODUCT CATALOG (when no slug is given)
// ==========================================

async function showProductCatalog() {
  detailsContent.innerHTML = "";
  setBreadcrumb(null);

  const heading = createEl("div", "details-catalog-heading details-reveal");

  heading.appendChild(createEl("p", "details-category", "ZYNEX SOFTWARE"));
  heading.appendChild(createEl("h1", "details-title", "Our Products"));
  heading.appendChild(
    createEl(
      "p",
      "details-description",
      "Explore the software products developed under the ZYNEX brand."
    )
  );

  detailsContent.appendChild(heading);

  const grid = createEl("div", "details-catalog-grid");
  detailsContent.appendChild(grid);

  if (!supabaseClient) {
    grid.appendChild(
      createEl("p", "details-section-note", "Products are currently unavailable.")
    );
    return;
  }

  try {
    const { data: products, error } = await supabaseClient
      .from("products")
      .select("id, name, slug, category, description, price_text, image_url")
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!products || products.length === 0) {
      const empty = createEl("div", "details-empty");
      empty.appendChild(createEl("div", "details-empty-icon", "✦"));
      empty.appendChild(
        createEl("p", null, "New products are coming soon. Check back shortly.")
      );
      detailsContent.appendChild(empty);
      return;
    }

    products.forEach(product => {
      grid.appendChild(buildProductCard(product));
    });

    observeReveals(detailsContent);

  } catch (error) {
    console.error("ZYNEX catalog error:", error);
    grid.appendChild(
      createEl(
        "p",
        "details-section-note",
        "Products could not be loaded. Please try again later."
      )
    );
  }
}

// ==========================================
// START
// ==========================================

initializeChrome();
loadProductDetails();

console.log("ZYNEX Product Details System initialized.");
