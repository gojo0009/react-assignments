// Deterministic order generator dynamically anchored to the current date
// spanning the last 90 days so Date Range presets always show rich trends.

const pad = (n) => String(n).padStart(2, '0');

const daysAgoISO = (daysAgo) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const CUSTOMERS = [
  { id: 'CUS-01', name: 'Aarav Sharma', email: 'aarav.sharma@example.com', city: 'Mumbai' },
  { id: 'CUS-02', name: 'Priya Nair', email: 'priya.nair@example.com', city: 'Bengaluru' },
  { id: 'CUS-03', name: 'Rohan Banerjee', email: 'rohan.b@example.com', city: 'Kolkata' },
  { id: 'CUS-04', name: 'Emily Carter', email: 'emily.carter@example.com', city: 'Austin' },
  { id: 'CUS-05', name: 'Vikram Deshmukh', email: 'vikram.d@example.com', city: 'Pune' },
  { id: 'CUS-06', name: 'Sophia Chen', email: 'sophia.chen@example.com', city: 'Seattle' },
  { id: 'CUS-07', name: 'Kabir Malhotra', email: 'kabir.m@example.com', city: 'New Delhi' },
  { id: 'CUS-08', name: 'Liam O\'Connor', email: 'liam.oc@example.com', city: 'Dublin' },
  { id: 'CUS-09', name: 'Ananya Sen', email: 'ananya.sen@example.com', city: 'Kolkata' },
  { id: 'CUS-10', name: 'Noah Brooks', email: 'noah.brooks@example.com', city: 'Chicago' },
  { id: 'CUS-11', name: 'Meera Iyer', email: 'meera.iyer@example.com', city: 'Chennai' },
  { id: 'CUS-12', name: 'Daniel Kim', email: 'daniel.kim@example.com', city: 'San Jose' },
  { id: 'CUS-13', name: 'Ishaan Verma', email: 'ishaan.v@example.com', city: 'Hyderabad' },
  { id: 'CUS-14', name: 'Maya Patel', email: 'maya.patel@example.com', city: 'Ahmedabad' },
  { id: 'CUS-15', name: 'Lucas Weber', email: 'lucas.weber@example.com', city: 'Berlin' },
  { id: 'CUS-16', name: 'Diya Chatterjee', email: 'diya.c@example.com', city: 'Kolkata' },
  { id: 'CUS-17', name: 'Ethan Wright', email: 'ethan.w@example.com', city: 'Toronto' },
  { id: 'CUS-18', name: 'Neha Kulkarni', email: 'neha.k@example.com', city: 'Pune' }
];

const PRODUCTS = [
  { name: 'UltraWide 34" OLED Monitor', category: 'Electronics', price: 699 },
  { name: 'Noise-Cancelling Studio Headphones', category: 'Electronics', price: 289 },
  { name: 'Mechanical Hot-Swap Keyboard', category: 'Electronics', price: 165 },
  { name: 'USB-C 140W GaN Docking Hub', category: 'Electronics', price: 119 },
  { name: 'Merino Knit Tech Hoodie', category: 'Apparel', price: 94 },
  { name: 'All-Weather Commuter Jacket', category: 'Apparel', price: 158 },
  { name: 'Breathable Performance Sneakers', category: 'Apparel', price: 132 },
  { name: 'Smart Precision Espresso Maker', category: 'Home & Kitchen', price: 349 },
  { name: 'Ergonomic Standing Desk Lamp', category: 'Home & Kitchen', price: 88 },
  { name: 'Ceramic Pour-Over Kettle Set', category: 'Home & Kitchen', price: 74 },
  { name: 'Minimalist Leather Laptop Sleeve', category: 'Accessories', price: 64 },
  { name: 'Titanium MagSafe Card Wallet', category: 'Accessories', price: 52 },
  { name: 'Carbon Fiber Travel Backpack', category: 'Accessories', price: 145 },
  { name: 'Adjustable Smart Kettlebell', category: 'Fitness', price: 189 },
  { name: 'GPS Multisport Fitness Watch', category: 'Fitness', price: 249 },
  { name: 'Pro Alignment Yoga Mat Kit', category: 'Fitness', price: 68 },
  { name: 'Designing Data-Intensive Systems', category: 'Books & Media', price: 48 },
  { name: 'Frontend Architecture Handbook', category: 'Books & Media', price: 42 }
];

const PAYMENT_METHODS = ['Credit Card', 'UPI', 'Debit Card', 'Net Banking', 'PayPal'];

// Deterministic pseudo-random sequence so generated orders are stable across sessions
const seededRand = (seed) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

export const generateInitialOrders = () => {
  const orders = [];

  // Hand-tuned day offsets ensuring rich coverage across 7d, 30d, and 90d windows
  const dayOffsets = [
    0, 0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6, 7,
    8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29,
    31, 34, 37, 40, 42, 45, 48, 51, 54, 57, 60, 62, 65, 68, 71, 74, 77, 80, 82, 85, 87, 89
  ];

  dayOffsets.forEach((daysAgo, index) => {
    const r1 = seededRand(index + 11);
    const r2 = seededRand(index + 73);
    const r3 = seededRand(index + 137);
    const r4 = seededRand(index + 211);

    const customer = CUSTOMERS[Math.floor(r1 * CUSTOMERS.length)];
    const product = PRODUCTS[Math.floor(r2 * PRODUCTS.length)];
    const quantity = 1 + Math.floor(r3 * 4); // 1 to 4 units
    const amount = product.price * quantity;
    const paymentMethod = PAYMENT_METHODS[Math.floor(r4 * PAYMENT_METHODS.length)];

    // Realistic status distribution: recent orders more likely Processing/Pending,
    // older orders mostly Completed with realistic Cancelled share across the range.
    let status = 'Completed';
    if (daysAgo <= 3) {
      if (r4 < 0.30) status = 'Pending';
      else if (r4 < 0.65) status = 'Processing';
      else if (r4 < 0.88) status = 'Completed';
      else status = 'Cancelled';
    } else if (daysAgo <= 14) {
      if (r4 < 0.52) status = 'Completed';
      else if (r4 < 0.74) status = 'Processing';
      else if (r4 < 0.88) status = 'Pending';
      else status = 'Cancelled';
    } else {
      if (r4 < 0.72) status = 'Completed';
      else if (r4 < 0.82) status = 'Processing';
      else if (r4 < 0.89) status = 'Pending';
      else status = 'Cancelled';
    }

    orders.push({
      id: `ORD-${2060 - index}`,
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      city: customer.city,
      productName: product.name,
      category: product.category,
      quantity,
      unitPrice: product.price,
      amount,
      date: daysAgoISO(daysAgo),
      status,
      paymentMethod
    });
  });

  // Sort newest date first, then order ID descending
  return orders.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
};
