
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
    showError("No product was selected.");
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
  error.textContent = message;

  detailsContent.appendChild(error);
}

// ==========================================
// START
// ==========================================

loadProductDetails();

console.log("ZYNEX Product Details System initialized.");
