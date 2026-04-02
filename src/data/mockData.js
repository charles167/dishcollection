// ──────────────────────────────────────────────────────────
//  DUMMY DATA — matches backend model structure exactly
// ──────────────────────────────────────────────────────────

export const UNIVERSITIES = [
  { _id: "uni1", name: "Demo University", createdAt: "2025-06-01T00:00:00Z" },
  { _id: "uni2", name: "Lagos State University", createdAt: "2025-06-01T00:00:00Z" },
];

// ── USERS (Customers) ─────────────────────────────────────
export const CUSTOMERS = [
  {
    _id: "cust1",
    fullName: "John Doe",
    email: "customer@test.com",
    password: "password123",
    university: "Demo University",
    role: "customer",
    availableBal: 50000,
    fcmToken: null,
    orders: [], // will be populated below
    paymentHistory: [
      { orderId: null, price: 20000, type: "credit", date: "2025-12-01T10:00:00Z", description: "Paystack top-up" },
      { orderId: null, price: 30000, type: "credit", date: "2025-12-15T14:30:00Z", description: "Paystack top-up" },
      { orderId: "ord1", price: 4800, type: "debit", date: "2026-01-05T12:00:00Z", description: "Order payment" },
    ],
    messages: [],
    deliveryNote: "",
    vendorNote: "",
    resetPasswordToken: null,
    resetPasswordExpires: null,
    createdAt: "2025-11-20T08:00:00Z",
  },
];

// ── VENDORS ───────────────────────────────────────────────
export const VENDORS = [
  {
    _id: "vend1",
    storeName: "Mama's Kitchen",
    email: "vendor@test.com",
    password: "password123",
    university: "Demo University",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=512&h=512&fit=crop",
    Active: true,
    valid: true,
    role: "vendor",
    availableBal: 45000,
    fcmToken: null,
    bankAccountNumber: "0123456789",
    bankAccountName: "Mama Kitchen Ltd",
    bankName: "GTBank",
    paymentHistory: [
      { orderId: "ord1", amount: 3500, type: "credit", date: "2026-01-05T12:05:00Z", previousBalance: 41500, newBalance: 45000 },
      { orderId: "ord2", amount: 2000, type: "credit", date: "2026-01-10T09:20:00Z", previousBalance: 39500, newBalance: 41500 },
    ],
    resetPasswordToken: null,
    resetPasswordExpires: null,
    createdAt: "2025-10-01T00:00:00Z",
  },
  {
    _id: "vend2",
    storeName: "Tasty Bites",
    email: "vendor2@test.com",
    password: "password123",
    university: "Demo University",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=512&h=512&fit=crop",
    Active: true,
    valid: true,
    role: "vendor",
    availableBal: 22000,
    fcmToken: null,
    bankAccountNumber: "",
    bankAccountName: "",
    bankName: "",
    paymentHistory: [],
    resetPasswordToken: null,
    resetPasswordExpires: null,
    createdAt: "2025-11-15T00:00:00Z",
  },
];

// ── RIDERS ────────────────────────────────────────────────
export const RIDERS = [
  {
    _id: "rider1",
    userName: "SpeedyRider",
    email: "rider@test.com",
    password: "password123",
    phoneNumber: "08012345678",
    university: "Demo University",
    role: "rider",
    availableBal: 12500,
    fcmToken: null,
    valid: true,
    accountName: "Speed Rider",
    accountNumber: "9876543210",
    bank: "Access Bank",
    resetPasswordToken: null,
    resetPasswordExpires: null,
    createdAt: "2025-11-01T00:00:00Z",
  },
];

// ── PRODUCTS ──────────────────────────────────────────────
export const PRODUCTS = [
  // Mama's Kitchen products
  {
    _id: "prod1",
    vendorId: "vend1",
    title: "Jollof Rice",
    price: 1500,
    category: "Carbohydrate",
    image: "https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=512&h=512&fit=crop",
    available: true,
    packs: { small: { price: 200, available: true }, big: { price: 400, available: true } },
  },
  {
    _id: "prod2",
    vendorId: "vend1",
    title: "Fried Rice",
    price: 1800,
    category: "Carbohydrate",
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=512&h=512&fit=crop",
    available: true,
    packs: { small: { price: 200, available: true }, big: { price: 400, available: true } },
  },
  {
    _id: "prod3",
    vendorId: "vend1",
    title: "Grilled Chicken",
    price: 2500,
    category: "Protein",
    image: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=512&h=512&fit=crop",
    available: true,
    packs: { small: { price: 200, available: true }, big: { price: 400, available: true } },
  },
  {
    _id: "prod4",
    vendorId: "vend1",
    title: "Peppered Fish",
    price: 2000,
    category: "Protein",
    image: "https://images.unsplash.com/photo-1534766555764-ce878a4e947d?w=512&h=512&fit=crop",
    available: true,
    packs: { small: { price: 200, available: true }, big: { price: 400, available: true } },
  },
  {
    _id: "prod5",
    vendorId: "vend1",
    title: "Chapman",
    price: 800,
    category: "Drinks",
    image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=512&h=512&fit=crop",
    available: true,
    packs: null,
  },
  {
    _id: "prod6",
    vendorId: "vend1",
    title: "Meat Pie",
    price: 500,
    category: "Pastries",
    image: "https://images.unsplash.com/photo-1607039076569-0e5f76112e11?w=512&h=512&fit=crop",
    available: false,
    packs: null,
  },
  // Tasty Bites products
  {
    _id: "prod7",
    vendorId: "vend2",
    title: "Spaghetti Bolognese",
    price: 2000,
    category: "Carbohydrate",
    image: "https://images.unsplash.com/photo-1551892374-ecf8754cf8b0?w=512&h=512&fit=crop",
    available: true,
    packs: { small: { price: 150, available: true }, big: { price: 300, available: true } },
  },
  {
    _id: "prod8",
    vendorId: "vend2",
    title: "Suya",
    price: 1500,
    category: "Protein",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=512&h=512&fit=crop",
    available: true,
    packs: null,
  },
  {
    _id: "prod9",
    vendorId: "vend2",
    title: "Zobo Drink",
    price: 500,
    category: "Drinks",
    image: "https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?w=512&h=512&fit=crop",
    available: true,
    packs: null,
  },
  {
    _id: "prod10",
    vendorId: "vend2",
    title: "Puff Puff",
    price: 300,
    category: "Pastries",
    image: "https://images.unsplash.com/photo-1558303429-a29a2ef4860a?w=512&h=512&fit=crop",
    available: true,
    packs: null,
  },
];

// ── PROMOTIONS ────────────────────────────────────────────
export const PROMOTIONS = [
  {
    _id: "promo1",
    vendorId: "vend1",
    vendorName: "Mama's Kitchen",
    university: "Demo University",
    header: "Weekend Special!",
    text: "Get 20% off all rice dishes this weekend only. Don't miss out!",
    discount: 20,
    duration: "7 days",
    startDate: "2026-03-28T00:00:00Z",
    endDate: "2026-04-04T00:00:00Z",
    status: "active",
    featured: true,
    createdAt: "2026-03-28T00:00:00Z",
  },
  {
    _id: "promo2",
    vendorId: "vend2",
    vendorName: "Tasty Bites",
    university: "Demo University",
    header: "New Menu Launch 🎉",
    text: "Try our brand new spaghetti and get free zobo!",
    discount: 15,
    duration: "2 weeks",
    startDate: "2026-03-25T00:00:00Z",
    endDate: "2026-04-08T00:00:00Z",
    status: "active",
    featured: true,
    createdAt: "2026-03-25T00:00:00Z",
  },
];

// ── ORDERS ────────────────────────────────────────────────
export const ORDERS = [
  {
    _id: "ord1",
    userId: "cust1",
    subtotal: 4000,
    serviceFee: 100,
    deliveryFee: 700,
    university: "Demo University",
    Address: "Block C, Room 214, Demo Hall",
    PhoneNumber: "08098765432",
    currentStatus: "Delivered",
    OrderOption: null,
    rider: "SpeedyRider",
    deliveryNote: "Please call when you arrive",
    vendorNote: "Extra pepper please",
    messages: [],
    packs: [
      {
        accepted: true,
        name: "Pack from Mama's Kitchen",
        vendorName: "Mama's Kitchen",
        vendorId: "vend1",
        packType: "small",
        items: [
          { name: "Jollof Rice", price: 1500, quantity: 1, image: "https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=512&h=512&fit=crop", vendorName: "Mama's Kitchen", vendorId: "vend1" },
          { name: "Grilled Chicken", price: 2500, quantity: 1, image: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=512&h=512&fit=crop", vendorName: "Mama's Kitchen", vendorId: "vend1" },
        ],
      },
    ],
    createdAt: "2026-01-05T12:00:00Z",
    updatedAt: "2026-01-05T12:45:00Z",
  },
  {
    _id: "ord2",
    userId: "cust1",
    subtotal: 2500,
    serviceFee: 100,
    deliveryFee: 500,
    university: "Demo University",
    Address: "Faculty of Science Building",
    PhoneNumber: "08098765432",
    currentStatus: "Processing",
    OrderOption: null,
    rider: "Not assigned",
    deliveryNote: "",
    vendorNote: "No onions",
    messages: [],
    packs: [
      {
        accepted: true,
        name: "Pack from Tasty Bites",
        vendorName: "Tasty Bites",
        vendorId: "vend2",
        packType: null,
        items: [
          { name: "Spaghetti Bolognese", price: 2000, quantity: 1, image: "https://images.unsplash.com/photo-1551892374-ecf8754cf8b0?w=512&h=512&fit=crop", vendorName: "Tasty Bites", vendorId: "vend2" },
          { name: "Zobo Drink", price: 500, quantity: 1, image: "https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?w=512&h=512&fit=crop", vendorName: "Tasty Bites", vendorId: "vend2" },
        ],
      },
    ],
    createdAt: "2026-03-30T09:15:00Z",
    updatedAt: "2026-03-30T09:30:00Z",
  },
  {
    _id: "ord3",
    userId: "cust1",
    subtotal: 3300,
    serviceFee: 100,
    deliveryFee: 700,
    university: "Demo University",
    Address: "Main Gate, Demo University",
    PhoneNumber: "08098765432",
    currentStatus: "Pending",
    OrderOption: null,
    rider: "Not assigned",
    deliveryNote: "I'll be wearing a blue shirt",
    vendorNote: "",
    messages: [],
    packs: [
      {
        accepted: null,
        name: "Pack from Mama's Kitchen",
        vendorName: "Mama's Kitchen",
        vendorId: "vend1",
        packType: "big",
        items: [
          { name: "Fried Rice", price: 1800, quantity: 1, image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=512&h=512&fit=crop", vendorName: "Mama's Kitchen", vendorId: "vend1" },
          { name: "Peppered Fish", price: 2000, quantity: 1, image: "https://images.unsplash.com/photo-1534766555764-ce878a4e947d?w=512&h=512&fit=crop", vendorName: "Mama's Kitchen", vendorId: "vend1" },
        ],
      },
      {
        accepted: null,
        name: "Pack from Tasty Bites",
        vendorName: "Tasty Bites",
        vendorId: "vend2",
        packType: null,
        items: [
          { name: "Puff Puff", price: 300, quantity: 3, image: "https://images.unsplash.com/photo-1558303429-a29a2ef4860a?w=512&h=512&fit=crop", vendorName: "Tasty Bites", vendorId: "vend2" },
        ],
      },
    ],
    createdAt: "2026-04-01T08:00:00Z",
    updatedAt: "2026-04-01T08:00:00Z",
  },
];

// ── DELIVERY FEES ─────────────────────────────────────────
export const DELIVERY_FEES = [
  { _id: "df1", vendorId: "vend1", minimumDeliveryFee: 500, maximumDeliveryFee: 1500 },
  { _id: "df2", vendorId: "vend2", minimumDeliveryFee: 400, maximumDeliveryFee: 1200 },
];

// ── PACK PRICES ───────────────────────────────────────────
export const PACK_PRICES = [
  { _id: "pp1", vendorId: "vend1", smallPackPrice: 200, bigPackPrice: 400 },
  { _id: "pp2", vendorId: "vend2", smallPackPrice: 150, bigPackPrice: 300 },
];

// ── WITHDRAWALS (Vendor) ──────────────────────────────────
export const VENDOR_WITHDRAWALS = [
  { _id: "vw1", vendorId: "vend1", storeName: "Mama's Kitchen", amount: 10000, status: true, createdAt: "2026-02-15T00:00:00Z" },
  { _id: "vw2", vendorId: "vend1", storeName: "Mama's Kitchen", amount: 5000, status: null, createdAt: "2026-03-28T00:00:00Z" },
];

// ── WITHDRAWALS (Rider) ──────────────────────────────────
export const RIDER_WITHDRAWALS = [
  { _id: "rw1", riderId: "rider1", riderName: "SpeedyRider", amount: 3000, status: true, date: "2026-02-20T00:00:00Z", createdAt: "2026-02-20T00:00:00Z" },
  { _id: "rw2", riderId: "rider1", riderName: "SpeedyRider", amount: 2000, status: null, date: "2026-03-30T00:00:00Z", createdAt: "2026-03-30T00:00:00Z" },
];

// Link orders to customer
CUSTOMERS[0].orders = ORDERS;
