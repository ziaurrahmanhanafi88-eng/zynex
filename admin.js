
"use strict";

// ZYNEX SUPABASE CONFIGURATION
const SUPABASE_URL = "https://bfrluzhuxxsudfcybwks.supabase.co";
const SUPABASE_KEY = "sb_publishable_PewlmDXruPH-aT49y8UP_A_sGp39TND";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const loginForm = document.getElementById("loginForm");
const loginSection = document.getElementById("loginSection");
const dashboard = document.getElementById("dashboard");
const adminStatus = document.getElementById("adminStatus");
const dashboardStatus = document.getElementById("dashboardStatus");

function showStatus(element, message, success = false) {
  if (!element) return;
  element.textContent = message;
  element.style.color = success ? "#23d5e8" : "#ff7777";
}

function showDashboard() {
  loginSection.style.display = "none";
  dashboard.style.display = "block";
}

function showLogin() {
  loginSection.style.display = "block";
  dashboard.style.display = "none";
}

async function verifyAdmin() {
  const { data: { user }, error } = await db.auth.getUser();

  if (error || !user) {
    showLogin();
    return;
  }

  const { data, error: adminError } = await db
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !data) {
    await db.auth.signOut();
    showLogin();
    showStatus(adminStatus, "Access denied. Admin account required.");
    return;
  }

  showDashboard();
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("adminEmail").value.trim();
  const password = document.getElementById("adminPassword").value;

  showStatus(adminStatus, "Checking account...", true);

  const { error } = await db.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    showStatus(adminStatus, error.message);
    return;
  }

  await verifyAdmin();
});

document.getElementById("logoutButton").addEventListener("click", async () => {
  await db.auth.signOut();
  showLogin();
  showStatus(adminStatus, "You have signed out.", true);
});

document.getElementById("productsButton").addEventListener("click", async () => {
  dashboardStatus.textContent = "Loading products...";

  const { data, error } = await db
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    showStatus(dashboardStatus, error.message);
    return;
  }

  if (!data.length) {
    showStatus(dashboardStatus, "No products found yet.", true);
    return;
  }

  dashboardStatus.textContent = data
    .map(product =>
      `${product.name} | ${product.is_published ? "Published" : "Draft"}`
    )
    .join("\n");
  dashboardStatus.style.whiteSpace = "pre-line";
  dashboardStatus.style.color = "#23d5e8";
});

document.getElementById("inquiriesButton").addEventListener("click", async () => {
  dashboardStatus.textContent = "Loading inquiries...";

  const { data, error } = await db
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    showStatus(dashboardStatus, error.message);
    return;
  }

  if (!data.length) {
    showStatus(dashboardStatus, "No customer inquiries found.", true);
    return;
  }

  dashboardStatus.textContent = data
    .map(item =>
      `${item.name} | ${item.email}\n${item.subject || "No subject"}\n${item.message}\n----------------`
    )
    .join("\n");

  dashboardStatus.style.whiteSpace = "pre-line";
  dashboardStatus.style.color = "#23d5e8";
});

// Check existing session when page opens
verifyAdmin();

console.log("ZYNEX Admin Panel initialized.");
