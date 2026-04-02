// ──────────────────────────────────────────────────────────
//  Mock API — drop-in replacement for the real axios instance
//  Every method returns a Promise that resolves to { data: ... }
// ──────────────────────────────────────────────────────────
import {
  UNIVERSITIES,
  CUSTOMERS,
  VENDORS,
  RIDERS,
  PRODUCTS,
  PROMOTIONS,
  ORDERS,
  DELIVERY_FEES,
  PACK_PRICES,
  VENDOR_WITHDRAWALS,
  RIDER_WITHDRAWALS,
} from "../data/mockData";

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

// Local mutable copies so CUD operations persist within a session
let products = [...PRODUCTS];
let orders = [...ORDERS];
let vendors = VENDORS.map((v) => ({ ...v }));
let riders = RIDERS.map((r) => ({ ...r }));
let customers = CUSTOMERS.map((c) => ({ ...c, orders }));
let vendorWithdrawals = [...VENDOR_WITHDRAWALS];
let riderWithdrawals = [...RIDER_WITHDRAWALS];

// ──────────────────────── helpers ──────────────────────────
const ok = (data) => ({ data });
const fail = (msg, status = 400) => {
  const err = new Error(msg);
  err.response = { status, data: { message: msg } };
  throw err;
};

function parseUrl(url) {
  const [path, qs] = url.split("?");
  const params = {};
  if (qs) qs.split("&").forEach((p) => { const [k, v] = p.split("="); params[k] = decodeURIComponent(v); });
  return { path, params };
}

// ──────────────────────── route matching ───────────────────
async function handleGet(url) {
  await delay();
  const { path, params } = parseUrl(url);

  // Universities
  if (path === "/api/universities") return ok(UNIVERSITIES);

  // Vendors list
  if (path === "/api/vendors/all") return ok({ vendors: vendors.filter((v) => v.valid && v.Active) });

  // Promotions
  if (path === "/api/promotions") return ok(PROMOTIONS.filter((p) => p.status === "active"));

  // All users (used to extract orders)
  if (path === "/api/users/allUser") {
    // Backend returns { message: [allUsers...] } — keep same shape
    return ok({ message: customers.map((c) => ({ ...c, orders })) });
  }

  // Vendor products
  if (path === "/api/vendors/allProduct") {
    const vid = params.vendorId;
    return ok({ products: products.filter((p) => p.vendorId === vid) });
  }

  // Delivery fee for a vendor
  const deliveryMatch = path.match(/^\/api\/delivery\/(.+)$/);
  if (deliveryMatch) {
    const fee = DELIVERY_FEES.find((f) => f.vendorId === deliveryMatch[1]) || { minimumDeliveryFee: 500, maximumDeliveryFee: 1500 };
    return ok(fee);
  }

  // Pack prices for a vendor
  const packMatch = path.match(/^\/api\/pack-prices\/(.+)$/);
  if (packMatch) {
    const pp = PACK_PRICES.find((p) => p.vendorId === packMatch[1]) || { smallPackPrice: 200, bigPackPrice: 400 };
    return ok(pp);
  }

  // Rider withdrawals
  if (path === "/api/riders/withdraw") return ok(riderWithdrawals);

  return fail("Mock: unknown GET " + url, 404);
}

async function handlePost(url, body = {}) {
  await delay();
  const { path } = parseUrl(url);

  // ── AUTH ────────────────────────
  if (path === "/api/users/login") {
    const u = customers.find((c) => c.email === body.email);
    if (!u || body.password !== u.password) return fail("Invalid credentials", 401);
    return ok({ token: "mock-jwt-customer", user: { ...u, password: undefined } });
  }
  if (path === "/api/vendors/login") {
    const v = vendors.find((v) => v.email === body.email);
    if (!v || body.password !== v.password) return fail("Invalid credentials", 401);
    if (!v.valid) return fail("Account pending approval");
    return ok({ token: "mock-jwt-vendor", vendor: { ...v, password: undefined } });
  }
  if (path === "/api/riders/login") {
    const r = riders.find((r) => r.email === body.email);
    if (!r || body.password !== r.password) return fail("Invalid credentials", 401);
    if (!r.valid) return fail("Account pending approval");
    return ok({ token: "mock-jwt-rider", rider: { ...r, password: undefined } });
  }

  // ── SIGNUP ─────────────────────
  if (path === "/api/users/signup") {
    const newCust = {
      _id: "cust" + Date.now(),
      fullName: body.fullName || "New User",
      email: body.email,
      password: body.password,
      university: body.university,
      role: "customer",
      availableBal: 0,
      orders: [],
      paymentHistory: [],
      messages: [],
      createdAt: new Date().toISOString(),
    };
    customers.push(newCust);
    return ok({ token: "mock-jwt-customer", user: { ...newCust, password: undefined }, message: "Signup successful" });
  }
  if (path === "/api/vendors/signup") {
    const newV = {
      _id: "vend" + Date.now(),
      storeName: body.storeName || "New Vendor",
      email: body.email,
      password: body.password,
      university: body.university,
      image: body.image || "",
      Active: false,
      valid: false,
      role: "vendor",
      availableBal: 0,
      paymentHistory: [],
      createdAt: new Date().toISOString(),
    };
    vendors.push(newV);
    return ok({ message: "Vendor registered. Awaiting admin approval." });
  }
  if (path === "/api/riders/signup") {
    const newR = {
      _id: "rider" + Date.now(),
      userName: body.userName || "New Rider",
      email: body.email,
      password: body.password,
      phoneNumber: body.phoneNumber,
      university: body.university,
      role: "rider",
      availableBal: 0,
      valid: false,
      createdAt: new Date().toISOString(),
    };
    riders.push(newR);
    return ok({ message: "Rider registered. Awaiting admin approval." });
  }

  // ── FORGOT PASSWORD (just succeed) ─────
  if (path.includes("forgot-password")) return ok({ message: "Reset email sent (mock)" });

  // ── ADD ORDER ──────────────────
  if (path === "/api/users/add-order") {
    const newOrder = {
      _id: "ord" + Date.now(),
      ...body,
      currentStatus: "Pending",
      rider: "Not assigned",
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    orders.push(newOrder);
    // debit customer
    if (customers[0]) {
      const total = (body.subtotal || 0) + (body.serviceFee || 0) + (body.deliveryFee || 0);
      customers[0].availableBal -= total;
    }
    return ok({ message: "Order placed", order: newOrder });
  }

  // ── ADD PRODUCT ────────────────
  if (path === "/api/vendors/add") {
    const newProd = {
      _id: "prod" + Date.now(),
      ...body,
      available: true,
      packs: null,
    };
    products.push(newProd);
    return ok({ message: "Product added", product: newProd });
  }

  // ── VENDOR BANK INFO ───────────
  const bankMatch = path.match(/^\/api\/vendors\/(.+)\/bank-info$/);
  if (bankMatch) {
    const v = vendors.find((v) => v._id === bankMatch[1]);
    if (v) Object.assign(v, { bankAccountNumber: body.bankAccountNumber, bankAccountName: body.bankAccountName, bankName: body.bankName });
    return ok({ message: "Bank info updated" });
  }

  // ── VENDOR WITHDRAWAL ──────────
  if (path === "/api/vendors/withdrawals") {
    vendorWithdrawals.push({ _id: "vw" + Date.now(), ...body, status: null, createdAt: new Date().toISOString() });
    const v = vendors.find((v) => v._id === body.vendorId);
    if (v) v.availableBal -= body.amount || 0;
    return ok({ message: "Withdrawal request submitted" });
  }

  // ── RIDER WITHDRAWAL ───────────
  if (path === "/api/riders/withdraw") {
    riderWithdrawals.push({ _id: "rw" + Date.now(), ...body, status: null, date: new Date().toISOString(), createdAt: new Date().toISOString() });
    const r = riders.find((r) => r._id === body.riderId);
    if (r) r.availableBal -= body.amount || 0;
    return ok({ message: "Withdrawal request submitted" });
  }

  return fail("Mock: unknown POST " + url, 404);
}

async function handlePut(url, body = {}) {
  await delay();
  const { path } = parseUrl(url);

  // Edit product
  const editMatch = path.match(/^\/api\/vendors\/edit\/(.+)$/);
  if (editMatch) {
    const idx = products.findIndex((p) => p._id === editMatch[1]);
    if (idx !== -1) products[idx] = { ...products[idx], ...body };
    return ok({ message: "Product updated" });
  }

  // Toggle product availability
  const toggleMatch = path.match(/^\/api\/vendors\/toggle\/(.+)$/);
  if (toggleMatch) {
    const p = products.find((p) => p._id === toggleMatch[1]);
    if (p) p.available = !p.available;
    return ok({ message: "Toggled" });
  }

  return fail("Mock: unknown PUT " + url, 404);
}

async function handleDelete(url) {
  await delay();
  const { path } = parseUrl(url);

  const delMatch = path.match(/^\/api\/vendors\/delete\/(.+)$/);
  if (delMatch) {
    products = products.filter((p) => p._id !== delMatch[1]);
    return ok({ message: "Deleted" });
  }

  return fail("Mock: unknown DELETE " + url, 404);
}

async function handlePatch(url, body = {}) {
  await delay();
  const { path } = parseUrl(url);

  // Rider account info
  const acctMatch = path.match(/^\/api\/riders\/(.+)\/account$/);
  if (acctMatch) {
    const r = riders.find((r) => r._id === acctMatch[1]);
    if (r) Object.assign(r, { accountNumber: body.accountNumber, accountName: body.accountName, bank: body.bank });
    return ok({ message: "Account info updated" });
  }

  return fail("Mock: unknown PATCH " + url, 404);
}

// ──────────────────────── public axios-like interface ──────
const mockApi = {
  get: (url) => handleGet(url),
  post: (url, body) => handlePost(url, body),
  put: (url, body) => handlePut(url, body),
  delete: (url) => handleDelete(url),
  patch: (url, body) => handlePatch(url, body),
};

export default mockApi;
