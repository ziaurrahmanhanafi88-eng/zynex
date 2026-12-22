
"use strict";

/* =====================================
   ZYNEX ADMIN MANAGEMENT SYSTEM
===================================== */

const SUPABASE_URL = "https://bfrluzhuxxsudfcybwks.supabase.co";
const SUPABASE_KEY = "sb_publishable_PewlmDXruPH-aT49y8UP_A_sGp39TND";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const $ = (id) => document.getElementById(id);

const loginSection = $("loginSection");
const dashboard = $("dashboard");
const loginForm = $("loginForm");
const adminStatus = $("adminStatus");
const productStatus = $("productStatus");
const productForm = $("productForm");
const productList = $("productList");
const inquiriesList = $("inquiriesList");

let currentUser = null;
let currentImageUrl = null;

/* ---------- Messages ---------- */

function message(element, text, success = false) {
  if (!element) return;
  element.textContent = text;
  element.style.color = success ? "#23d5e8" : "#ff7777";
}

function showLogin() {
  loginSection.style.display = "block";
  dashboard.style.display = "none";
}

function showDashboard() {
  loginSection.style.display = "none";
  dashboard.style.display = "block";
}

/* ---------- Admin verification ---------- */

async function verifyAdmin() {
  const { data, error } = await db.auth.getUser();

  if (error || !data.user) {
    showLogin();
    return;
  }

  const { data: admin, error: adminError } = await db
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (adminError || !admin) {
    await db.auth.signOut();
    showLogin();
    message(adminStatus, "Access denied. Admin account required.");
    return;
  }

  currentUser = data.user;
  showDashboard();

  await loadSiteLogo();
  await loadContactPhones();
  await loadProducts();
  await loadInquiries();
}

/* ---------- Login ---------- */

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  message(adminStatus, "Signing in...", true);

  const email = $("adminEmail").value.trim();
  const password = $("adminPassword").value;

  const { error } = await db.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    message(adminStatus, error.message);
    return;
  }

  await verifyAdmin();
});

/* ---------- Logout ---------- */

$("logoutButton").addEventListener("click", async () => {
  await db.auth.signOut();
  currentUser = null;
  showLogin();
  message(adminStatus, "Signed out successfully.", true);
});


/* =====================================
   WEBSITE LOGO MANAGEMENT
===================================== */

const logoForm = $("logoForm");
const siteLogoInput = $("siteLogo");
const logoPreview = $("logoPreview");
const logoStatus = $("logoStatus");
const saveLogoButton = $("saveLogo");

let currentSiteLogo = null;

/* ---------- Logo preview ---------- */

siteLogoInput.addEventListener("change", () => {
  const file = siteLogoInput.files[0];

  if (!file) return;

  const allowed = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowed.includes(file.type) ||
      file.size > 5 * 1024 * 1024) {

    message(logoStatus, "Choose JPG, PNG or WebP under 5 MB.");

    siteLogoInput.value = "";
    logoPreview.style.display = "none";
    return;
  }

  logoPreview.src = URL.createObjectURL(file);
  logoPreview.style.display = "block";

  message(logoStatus, "Logo preview ready.", true);
});

/* ---------- Load current website logo ---------- */

async function loadSiteLogo() {
  const { data, error } = await db
    .from("site_settings")
    .select("logo_url")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    message(logoStatus, error.message);
    return;
  }

  currentSiteLogo = data?.logo_url || null;

  if (currentSiteLogo) {
    logoPreview.src = currentSiteLogo;
    logoPreview.style.display = "block";
    message(logoStatus, "Current website logo loaded.", true);
  } else {
    logoPreview.style.display = "none";
    message(logoStatus, "No website logo uploaded yet.", true);
  }
}

/* ---------- Upload website logo ---------- */

logoForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentUser) {
    message(logoStatus, "Please sign in as administrator.");
    return;
  }

  const file = siteLogoInput.files[0];

  if (!file) {
    message(logoStatus, "Please select a logo image.");
    return;
  }

  const allowed = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowed.includes(file.type) ||
      file.size > 5 * 1024 * 1024) {

    message(logoStatus, "Invalid image. Maximum size is 5 MB.");
    return;
  }

  saveLogoButton.disabled = true;
  saveLogoButton.textContent = "Uploading...";

  try {
    const extension = file.name.split(".").pop().toLowerCase();

    const filePath =
      `site-branding/logo-${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await db.storage
      .from("zynex-products")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type
      });

    if (uploadError) throw uploadError;

    const { data: publicData } = db.storage
      .from("zynex-products")
      .getPublicUrl(filePath);

    const logoUrl = publicData.publicUrl;

    const { error: updateError } = await db
      .from("site_settings")
      .update({
        logo_url: logoUrl,
        updated_at: new Date().toISOString()
      })
      .eq("id", 1);

    if (updateError) throw updateError;

    currentSiteLogo = logoUrl;
    logoPreview.src = logoUrl;
    logoPreview.style.display = "block";
    siteLogoInput.value = "";

    message(logoStatus, "Website logo uploaded successfully!", true);

  } catch (error) {
    console.error("Logo upload error:", error);
    message(logoStatus, error.message || "Logo upload failed.");

  } finally {
    saveLogoButton.disabled = false;
    saveLogoButton.textContent = "Upload Website Logo";
  }
});


/* =====================================
   CONTACT NUMBERS / WHATSAPP MANAGEMENT
===================================== */

const contactPhoneForm = $("contactPhoneForm");
const contactPhonesInput = $("contactPhones");
const contactStatus = $("contactStatus");
const saveContactPhoneButton = $("saveContactPhone");

/* ---------- Load contact numbers ---------- */

async function loadContactPhones() {
  if (!contactPhonesInput) return;

  const { data, error } = await db
    .from("site_settings")
    .select("contact_phone")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    message(contactStatus, error.message);
    return;
  }

  contactPhonesInput.value =
    data?.contact_phone || "+93798250360";

  message(contactStatus, "Contact numbers loaded.", true);
}

/* ---------- Save multiple contact numbers ---------- */

contactPhoneForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentUser) {
    message(contactStatus, "Administrator login required.");
    return;
  }

  const numbers = contactPhonesInput.value
    .split("\n")
    .map(number => number.trim())
    .filter(Boolean);

  if (!numbers.length) {
    message(contactStatus, "Enter at least one phone number.");
    return;
  }

  const valid = numbers.every(number =>
    /^\+?[0-9\s()-]{7,20}$/.test(number)
  );

  if (!valid) {
    message(contactStatus, "One or more phone numbers are invalid.");
    return;
  }

  const uniqueNumbers = [...new Set(numbers)];

  saveContactPhoneButton.disabled = true;
  saveContactPhoneButton.textContent = "Saving...";

  try {
    const { error } = await db
      .from("site_settings")
      .update({
        contact_phone: uniqueNumbers.join("\n"),
        updated_at: new Date().toISOString()
      })
      .eq("id", 1);

    if (error) throw error;

    contactPhonesInput.value = uniqueNumbers.join("\n");

    message(
      contactStatus,
      "Contact numbers saved successfully!",
      true
    );

  } catch (error) {
    console.error("Contact save error:", error);
    message(contactStatus, error.message || "Could not save numbers.");

  } finally {
    saveContactPhoneButton.disabled = false;
    saveContactPhoneButton.textContent = "Save Contact Numbers";
  }
});


/* =====================================
   PRODUCT MANAGEMENT
===================================== */

/* ---------- Product image preview ---------- */

$("productImage").addEventListener("change", () => {
  const file = $("productImage").files[0];
  const preview = $("imagePreview");

  if (!file) {
    preview.style.display = "none";
    return;
  }

  const allowed = ["image/jpeg", "image/png", "image/webp"];

  if (!allowed.includes(file.type) || file.size > 5 * 1024 * 1024) {
    message(productStatus, "Choose JPG, PNG or WebP under 5 MB.");
    $("productImage").value = "";
    preview.style.display = "none";
    return;
  }

  preview.src = URL.createObjectURL(file);
  preview.style.display = "block";
});

/* ---------- Upload product image ---------- */

async function uploadProductImage(file) {
  if (!file) return currentImageUrl;

  const extension = file.name.split(".").pop().toLowerCase();

  const filePath =
    `${currentUser.id}/${crypto.randomUUID()}.${extension}`;

  const { error } = await db.storage
    .from("zynex-products")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type
    });

  if (error) throw error;

  const { data } = db.storage
    .from("zynex-products")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

/* ---------- Reset product form ---------- */

function resetProductForm() {
  productForm.reset();
  $("productId").value = "";
  $("formTitle").textContent = "Add New Product";
  $("saveProduct").textContent = "Save Product";
  $("cancelEdit").style.display = "none";
  $("imagePreview").style.display = "none";
  currentImageUrl = null;
}

/* ---------- Save product ---------- */

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentUser) return;

  const id = $("productId").value;

  const product = {
    name: $("productName").value.trim(),
    slug: $("productSlug").value.trim().toLowerCase(),
    category: $("productCategory").value.trim() || null,
    price_text: $("productPrice").value.trim() || null,
    description: $("productDescription").value.trim(),
    is_published: $("productPublished").value === "true",
    updated_at: new Date().toISOString()
  };

  if (!product.name || !product.slug || !product.description) {
    message(productStatus, "Complete all required fields.");
    return;
  }

  const file = $("productImage").files[0];

  if (file) {
    const allowed = ["image/jpeg", "image/png", "image/webp"];

    if (!allowed.includes(file.type) || file.size > 5 * 1024 * 1024) {
      message(productStatus, "Invalid image. Maximum size is 5 MB.");
      return;
    }
  }

  const button = $("saveProduct");
  button.disabled = true;
  button.textContent = "Saving...";

  try {
    product.image_url = await uploadProductImage(file);

    let result;

    if (id) {
      result = await db
        .from("products")
        .update(product)
        .eq("id", id);
    } else {
      result = await db
        .from("products")
        .insert([product]);
    }

    if (result.error) throw result.error;

    message(
      productStatus,
      id ? "Product updated successfully." : "Product added successfully.",
      true
    );

    resetProductForm();
    await loadProducts();

  } catch (error) {
    console.error(error);
    message(productStatus, error.message || "Could not save product.");

  } finally {
    button.disabled = false;
    button.textContent = "Save Product";
  }
});

/* ---------- Load products ---------- */

async function loadProducts() {
  productList.replaceChildren();

  const { data, error } = await db
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    message(productStatus, error.message);
    return;
  }

  if (!data.length) {
    productList.textContent = "No products added yet.";
    return;
  }

  data.forEach((product) => {
    const card = document.createElement("article");
    card.className = "admin-product";

    if (product.image_url) {
      const image = document.createElement("img");
      image.src = product.image_url;
      image.alt = product.name;
      card.appendChild(image);
    }

    const name = document.createElement("h3");
    name.textContent = product.name;

    const description = document.createElement("p");
    description.textContent = product.description || "";

    const price = document.createElement("p");
    price.textContent = "Price: " + (product.price_text || "Not specified");

    const status = document.createElement("p");
    status.textContent = product.is_published ? "Published" : "Draft";

    const edit = document.createElement("button");
    edit.className = "admin-action";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => editProduct(product));

    const publish = document.createElement("button");
    publish.className = "admin-action success";
    publish.textContent = product.is_published ? "Unpublish" : "Publish";
    publish.addEventListener("click", () => togglePublish(product));

    const remove = document.createElement("button");
    remove.className = "admin-action danger";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => deleteProduct(product));

    card.append(name, description, price, status, edit, publish, remove);
    productList.appendChild(card);
  });
}

/* ---------- Edit product ---------- */

function editProduct(product) {
  $("productId").value = product.id;
  $("productName").value = product.name;
  $("productSlug").value = product.slug;
  $("productCategory").value = product.category || "";
  $("productPrice").value = product.price_text || "";
  $("productDescription").value = product.description || "";
  $("productPublished").value = String(product.is_published);

  currentImageUrl = product.image_url || null;

  if (currentImageUrl) {
    $("imagePreview").src = currentImageUrl;
    $("imagePreview").style.display = "block";
  } else {
    $("imagePreview").style.display = "none";
  }

  $("formTitle").textContent = "Edit Product";
  $("saveProduct").textContent = "Update Product";
  $("cancelEdit").style.display = "block";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("cancelEdit").addEventListener("click", resetProductForm);

/* ---------- Publish / Unpublish ---------- */

async function togglePublish(product) {
  const { error } = await db
    .from("products")
    .update({
      is_published: !product.is_published,
      updated_at: new Date().toISOString()
    })
    .eq("id", product.id);

  if (error) {
    message(productStatus, error.message);
    return;
  }

  message(productStatus, "Product status updated.", true);
  await loadProducts();
}

/* ---------- Delete product ---------- */

async function deleteProduct(product) {
  if (!confirm(`Delete "${product.name}" permanently?`)) return;

  const { error } = await db
    .from("products")
    .delete()
    .eq("id", product.id);

  if (error) {
    message(productStatus, error.message);
    return;
  }

  message(productStatus, "Product deleted.", true);
  await loadProducts();
}

/* ---------- Load customer inquiries ---------- */

async function loadInquiries() {
  inquiriesList.replaceChildren();

  const { data, error } = await db
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    inquiriesList.textContent = error.message;
    return;
  }

  if (!data.length) {
    inquiriesList.textContent = "No customer inquiries yet.";
    return;
  }

  data.forEach((item) => {
    const card = document.createElement("div");
    card.className = "admin-product";

    const name = document.createElement("h3");
    name.textContent = item.name;

    const email = document.createElement("p");
    email.textContent = item.email;

    const subject = document.createElement("p");
    subject.textContent = item.subject || "No subject";

    const body = document.createElement("p");
    body.textContent = item.message;

    const status = document.createElement("p");
    status.textContent = "Status: " + item.status;

    const select = document.createElement("select");

    ["new", "read", "replied", "closed"].forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });

    select.value = item.status;

    const update = document.createElement("button");
    update.className = "admin-action";
    update.textContent = "Update Status";

    update.addEventListener("click", async () => {
      const { error: updateError } = await db
        .from("inquiries")
        .update({ status: select.value })
        .eq("id", item.id);

      if (updateError) {
        status.textContent = updateError.message;
        return;
      }

      status.textContent = "Status: " + select.value;
    });

    card.append(name, email, subject, body, status, select, update);
    inquiriesList.appendChild(card);
  });
}

$("inquiriesButton").addEventListener("click", loadInquiries);

/* ---------- Start application ---------- */

verifyAdmin();

console.log("ZYNEX Admin Management System initialized.");
