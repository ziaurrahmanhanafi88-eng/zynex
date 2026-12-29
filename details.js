
"use strict";

// ==========================================
// ZYNEX PRODUCT DETAILS SYSTEM
// ==========================================

const SUPABASE_URL = "https://bfrluzhuxxsudfcybwks.supabase.co";

const SUPABASE_KEY = "sb_publishable_PewlmDXruPH-aT49y8UP_A_sGp39TND";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const detailsContent = document.getElementById("detailsContent");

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

  const hero = document.createElement("section");
  hero.className = "details-hero";

  const imageBox = document.createElement("div");
  imageBox.className = "details-image-box";

  if (product.image_url) {
    const image = document.createElement("img");
    image.className = "details-image";
    image.src = product.image_url;
    image.alt = product.name;
    image.loading = "eager";
    imageBox.appendChild(image);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "details-image";
    placeholder.textContent = "ZYNEX SOFTWARE";
    placeholder.style.display = "grid";
    placeholder.style.placeItems = "center";
    placeholder.style.color = "#00c8ff";
    imageBox.appendChild(placeholder);
  }

  const info = document.createElement("div");
  info.className = "details-info";

  const category = document.createElement("p");
  category.className = "details-category";
  category.textContent = product.category || "ZYNEX SOFTWARE";

  const title = document.createElement("h1");
  title.className = "details-title";
  title.textContent = product.name;

  const description = document.createElement("p");
  description.className = "details-description";
  description.textContent = product.description || "Explore this ZYNEX software solution.";

  const price = document.createElement("p");
  price.className = "details-price";
  price.textContent = product.price_text || "Contact for pricing";

  const demoButton = document.createElement("a");
  demoButton.className = "details-demo-btn";
  demoButton.href = "index.html#contact";
  demoButton.textContent = "Request a Demo";

  info.append(category, title, description, price, demoButton);
  hero.append(imageBox, info);
  detailsContent.appendChild(hero);

  // PRODUCT FEATURES

  const featuresSection = document.createElement("section");
  featuresSection.className = "details-features";

  const heading = document.createElement("h2");
  heading.textContent = "Product Features";

  const featureGrid = document.createElement("div");
  featureGrid.className = "details-feature-grid";

  let features = product.features;

  if (typeof features === "string") {
    try {
      features = JSON.parse(features);
    } catch {
      features = [];
    }
  }

  if (!Array.isArray(features)) {
    features = [];
  }

  if (features.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "Product features will be announced soon.";
    featureGrid.appendChild(empty);
  } else {
    features.forEach(feature => {
      const item = document.createElement("div");
      item.className = "details-feature";

      if (typeof feature === "string") {
        item.textContent = feature;
      } else if (feature && typeof feature === "object") {
        item.textContent = feature.name || feature.title || "Feature";
      } else {
        item.textContent = String(feature);
      }

      featureGrid.appendChild(item);
    });
  }

  featuresSection.append(heading, featureGrid);
  detailsContent.appendChild(featuresSection);

  document.title = `${product.name} | ZYNEX`;
}

// ==========================================
// ERROR MESSAGE
// ==========================================

function showError(message) {
  detailsContent.innerHTML = "";

  const error = document.createElement("div");
  error.className = "details-error";

  const text = document.createElement("p");
  text.textContent = message;

  const back = document.createElement("a");
  back.className = "details-demo-btn";
  back.href = "index.html#products";
  back.textContent = "Browse All Products";

  error.append(text, back);
  detailsContent.appendChild(error);
}

// ==========================================
// PRODUCT CATALOG (when no slug is given)
// ==========================================

async function showProductCatalog() {
  detailsContent.innerHTML = "";

  const heading = document.createElement("div");
  heading.className = "details-catalog-heading";

  const eyebrow = document.createElement("p");
  eyebrow.className = "details-category";
  eyebrow.textContent = "ZYNEX SOFTWARE";

  const title = document.createElement("h1");
  title.className = "details-title";
  title.textContent = "Our Products";

  const intro = document.createElement("p");
  intro.className = "details-description";
  intro.textContent =
    "Explore the software products developed under the ZYNEX brand.";

  heading.append(eyebrow, title, intro);
  detailsContent.appendChild(heading);

  const grid = document.createElement("div");
  grid.className = "details-catalog-grid";
  detailsContent.appendChild(grid);

  if (!supabaseClient) {
    grid.innerHTML = "<p>Products are currently unavailable.</p>";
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
      grid.innerHTML = "<p>New products are coming soon.</p>";
      return;
    }

    products.forEach(product => {
      const card = document.createElement("article");
      card.className = "details-catalog-card";

      if (product.image_url) {
        const img = document.createElement("img");
        img.src = product.image_url;
        img.alt = product.name || "ZYNEX Product";
        img.loading = "lazy";
        card.appendChild(img);
      }

      const category = document.createElement("p");
      category.className = "details-category";
      category.textContent = product.category || "ZYNEX SOFTWARE";

      const name = document.createElement("h3");
      name.textContent = product.name || "Unnamed Product";

      const desc = document.createElement("p");
      desc.className = "details-description";
      desc.textContent =
        product.description || "Discover this ZYNEX software product.";

      card.append(category, name, desc);

      if (product.price_text) {
        const price = document.createElement("p");
        price.className = "details-price";
        price.textContent = product.price_text;
        card.appendChild(price);
      }

      const link = document.createElement("a");
      link.className = "details-demo-btn";
      link.href = product.slug
        ? "details.html?slug=" + encodeURIComponent(product.slug)
        : "index.html#contact";
      link.textContent = product.slug ? "View Details" : "Request a Demo";

      card.appendChild(link);
      grid.appendChild(card);
    });

  } catch (error) {
    console.error("ZYNEX catalog error:", error);
    grid.innerHTML = "<p>Products could not be loaded. Please try again later.</p>";
  }
}

// ==========================================
// START
// ==========================================

loadProductDetails();

console.log("ZYNEX Product Details System initialized.");
