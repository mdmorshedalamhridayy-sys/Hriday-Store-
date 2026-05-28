import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

// Database connection path
const DB_PATH = path.join(process.cwd(), 'src', 'db.json');

// Interface formats matching db
interface DbSchema {
  products: any[];
  users: any[];
  orders: any[];
}

// Read database
function readDb(): DbSchema {
  try {
    if (!fs.existsSync(DB_PATH)) {
      // Create with blank data if somehow deleted
      const empty = { products: [], users: [], orders: [] };
      fs.writeFileSync(DB_PATH, JSON.stringify(empty, null, 2));
      return empty;
    }
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading database:", error);
    return { products: [], users: [], orders: [] };
  }
}

// Write database
function writeDb(data: DbSchema) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error("Error writing database:", error);
  }
}

// Standard SHA-256 Hashing helper
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Initialize database with correct system hashes for passwords
// to ensure mdmorshedalamhridayy@gmail.com works flawlessly.
const db = readDb();
let dbUpdated = false;
let settingsUpdated = false;

// Ensure mdmorshedalamhridayy@gmail.com is configured as Admin inside the user list
let adminUser = db.users.find(u => u.role === 'admin' || u.id === 'user-admin');
if (adminUser) {
  if (adminUser.email !== 'mdmorshedalamhridayy@gmail.com') {
    adminUser.email = 'mdmorshedalamhridayy@gmail.com';
    dbUpdated = true;
  }
  const correctHash = hashPassword('mdmorshedalamhridayy@gmail.com');
  if (adminUser.passwordHash !== correctHash) {
    adminUser.passwordHash = correctHash;
    dbUpdated = true;
  }
} else {
  // Create admin user
  db.users.push({
    id: 'user-admin',
    name: 'Morshed Alam Hriday',
    email: 'mdmorshedalamhridayy@gmail.com',
    role: 'admin',
    phone: '+8801700000000',
    address: 'Dhanmondi, Dhaka, Bangladesh',
    passwordHash: hashPassword('mdmorshedalamhridayy@gmail.com'),
    createdAt: new Date().toISOString()
  });
  dbUpdated = true;
}

// Keep customer@hridaystore.com active too but ensure customer123 hash
db.users = db.users.map(u => {
  if (u.id === 'user-cust1' && u.passwordHash !== hashPassword('customer123')) {
    u.passwordHash = hashPassword('customer123');
    dbUpdated = true;
  }
  return u;
});

// Seed default dynamic settings if missing
if (!(db as any).settings) {
  (db as any).settings = {
    activeGateways: {
      "bKash": true,
      "Nagad": true,
      "Rocket": true,
      "Cash on Delivery": true
    },
    gatewayDetails: {
      "bKash": { "discountText": "৬% ছাড়, ইনস্ট্যান্ট", "note": "বিকাশ ইনস্ট্যান্ট গেটওয়ে পেমেন্ট", "personalNumber": "০১৭৮১-৯৭৭৬২৫" },
      "Nagad": { "discountText": "সেকেন্ডে পেমেন্ট", "note": "নগদ নিরাপদ মোবাইল ব্যাংকিং", "personalNumber": "০১৭৮১-৯৭৭৬২৫" },
      "Rocket": { "discountText": "ডাচ-বাংলা ব্যাংক", "note": "রকেট ডাচ-বাংলা ব্যাংক পেমেন্ট", "personalNumber": "০১৭৮১-৯৭৭৬২৫" },
      "Cash on Delivery": { "discountText": "কুরিয়ার ডেলিভারি", "note": "ক্যাশ অন ডেলিভারি ক্যাশ অন", "personalNumber": "" }
    },
    shippingCosts: {
      "online": 60,
      "cod": 120
    },
    announcement: "Celebrating Bangladeshi Heritage • Traditional Saree, Panjabi & Handicrafts",
    promoCodes: [
      { "code": "BOISHAKHI25", "discount": 25, "active": true },
      { "code": "HERITAGE10", "discount": 10, "active": true }
    ]
  };
  settingsUpdated = true;
} else {
  // Backwards compatibility/migration for existing setups to ensure personalNumber exists safely
  const settings = (db as any).settings;
  if (!settings.gatewayDetails) {
    settings.gatewayDetails = {};
    settingsUpdated = true;
  }
  const det = settings.gatewayDetails;
  if (!det.bKash) { det.bKash = {}; settingsUpdated = true; }
  if (!det.Nagad) { det.Nagad = {}; settingsUpdated = true; }
  if (!det.Rocket) { det.Rocket = {}; settingsUpdated = true; }
  
  if (det.bKash.personalNumber === undefined) { det.bKash.personalNumber = "০১৭৮১-৯৭৭৬২৫"; settingsUpdated = true; }
  if (det.Nagad.personalNumber === undefined) { det.Nagad.personalNumber = "০১৭৮১-৯৭৭৬২৫"; settingsUpdated = true; }
  if (det.Rocket.personalNumber === undefined) { det.Rocket.personalNumber = "০১৭৮১-৯৭৭৬২৫"; settingsUpdated = true; }
}

if (dbUpdated || settingsUpdated) {
  writeDb(db);
  console.log("Database default users and settings healed perfectly!");
}

// In-Memory secure active session storage
const sessions: { [token: string]: { id: string; name: string; email: string; role: 'admin' | 'customer'; phone?: string; address?: string } } = {};

// Helper middleware for auth validation
function authenticate(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or malformed Authorization header' });
    return;
  }
  const token = authHeader.split(' ')[1];
  const user = sessions[token];
  if (!user) {
    res.status(401).json({ error: 'User is not logged in / Session expired' });
    return;
  }
  // Attach user to request
  (req as any).user = user;
  next();
}

// Optional Auth tracker / Admin helper
function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const user = (req as any).user;
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: 'Access denied: Admin role required' });
    return;
  }
  next();
}

// --- API ROUTES ---

// 1. All Products
app.get('/api/products', (req, res) => {
  const data = readDb();
  res.json(data.products);
});

// 2. Add / Edit Product
app.post('/api/products', authenticate, requireAdmin, (req, res) => {
  const { id, name, category, description, price, image, stock, featured } = req.body;
  
  if (!name || !category || typeof price !== 'number' || typeof stock !== 'number') {
    res.status(400).json({ error: 'Missing or invalid product properties' });
    return;
  }

  const data = readDb();
  
  if (id) {
    // Edit mode
    const idx = data.products.findIndex(p => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    data.products[idx] = {
      ...data.products[idx],
      name,
      category,
      description: description || '',
      price,
      image: image || 'https://picsum.photos/seed/product/400/300',
      stock,
      featured: !!featured
    };
    writeDb(data);
    res.json({ message: 'Product updated successfully', product: data.products[idx] });
  } else {
    // Add mode
    const newProduct = {
      id: `prod-${Date.now()}`,
      name,
      category,
      description: description || '',
      price,
      image: image || 'https://picsum.photos/seed/product/400/300',
      rating: 5.0,
      stock,
      featured: !!featured
    };
    data.products.push(newProduct);
    writeDb(data);
    res.status(201).json({ message: 'Product added successfully', product: newProduct });
  }
});

// 3. Delete Product
app.delete('/api/products/:id', authenticate, requireAdmin, (req, res) => {
  const { id } = req.params;
  const data = readDb();
  const index = data.products.findIndex(p => p.id === id);
  if (index === -1) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  data.products.splice(index, 1);
  writeDb(data);
  res.json({ message: 'Product deleted successfully', id });
});

// 4. Register Account
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, phone, address } = req.body;
  if (!name || !email || !password) {
    res.status(400).json({ error: 'Name, email and password are required' });
    return;
  }

  const data = readDb();
  const exists = data.users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    res.status(400).json({ error: 'An account with this email already exists' });
    return;
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name,
    email: email.toLowerCase(),
    role: 'customer' as const,
    phone: phone || '',
    address: address || '',
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString()
  };

  data.users.push(newUser);
  writeDb(data);

  // Auto login upon registration
  const token = crypto.randomBytes(32).toString('hex');
  sessions[token] = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    phone: newUser.phone,
    address: newUser.address
  };

  res.status(201).json({
    message: 'Account registered successfully',
    token,
    user: sessions[token]
  });
});

// 5. Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const data = readDb();
  const user = data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.passwordHash !== hashPassword(password)) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const token = crypto.randomBytes(32).toString('hex');
  sessions[token] = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    address: user.address
  };

  res.json({
    message: 'Logged in successfully',
    token,
    user: sessions[token]
  });
});

// 6. Get Logged In User
app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  const token = authHeader.split(' ')[1];
  const user = sessions[token];
  if (!user) {
    res.status(401).json({ error: 'Session expired' });
    return;
  }
  res.json(user);
});

// 7. Get Orders
app.get('/api/orders', authenticate, (req, res) => {
  const user = (req as any).user;
  const data = readDb();
  
  if (user.role === 'admin') {
    // Admin gets ALL orders
    res.json(data.orders);
  } else {
    // Customer gets only their specific orders
    const userOrders = data.orders.filter(o => o.userId === user.id);
    res.json(userOrders);
  }
});

// 8. Place Order (Secure Checkout Integration)
app.post('/api/orders', authenticate, (req, res) => {
  const user = (req as any).user;
  const { items, totalAmount, paymentMethod, paymentStatus, transactionId, address, phone, senderPhone } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0 || !totalAmount || !address || !phone) {
    res.status(400).json({ error: 'Missing required order fields' });
    return;
  }

  const data = readDb();

  // Validate and subtract stock
  for (const item of items) {
    const product = data.products.find(p => p.id === item.productId);
    if (!product) {
      res.status(404).json({ error: `Product ${item.name} not found in inventory` });
      return;
    }
    if (product.stock < item.quantity) {
      res.status(400).json({ error: `Insufficient stock for product: ${item.name}` });
      return;
    }
  }

  // Stock deduction is sound, apply it
  for (const item of items) {
    const product = data.products.find(p => p.id === item.productId);
    if (product) {
      product.stock -= item.quantity;
    }
  }

  const newOrder = {
    id: `order-${100 + data.orders.length + 1}`,
    userId: user.id,
    userName: user.name,
    items,
    totalAmount,
    paymentMethod,
    paymentStatus: paymentStatus || 'Pending',
    shipmentStatus: 'Pending',
    address,
    phone,
    transactionId: transactionId || '',
    senderPhone: senderPhone || '',
    createdAt: new Date().toISOString()
  };

  data.orders.push(newOrder);
  writeDb(data);

  res.status(201).json({
    message: 'Order placed successfully',
    order: newOrder
  });
});

// 9. Update Order (Admin only)
app.put('/api/orders/:id', authenticate, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { paymentStatus, shipmentStatus } = req.body;

  const data = readDb();
  const idx = data.orders.findIndex(o => o.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }

  if (paymentStatus) {
    data.orders[idx].paymentStatus = paymentStatus;
  }
  if (shipmentStatus) {
    data.orders[idx].shipmentStatus = shipmentStatus;
  }

  writeDb(data);
  res.json({ message: 'Order updated successfully', order: data.orders[idx] });
});

// 10. Get Users Listing (Admin only)
app.get('/api/users', authenticate, requireAdmin, (req, res) => {
  const data = readDb();
  // Map out passwords for safety!
  const sanitizedUsers = data.users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    phone: u.phone,
    address: u.address,
    createdAt: u.createdAt
  }));
  res.json(sanitizedUsers);
});

// 11. Get Settings Configuration
app.get('/api/settings', (req, res) => {
  const data = readDb();
  res.json((data as any).settings || {});
});

// 12. Update Settings Configuration (Admin only)
app.put('/api/settings', authenticate, requireAdmin, (req, res) => {
  const data = readDb();
  (data as any).settings = {
    ...((data as any).settings || {}),
    ...req.body
  };
  writeDb(data);
  res.json({ message: 'Settings updated successfully', settings: (data as any).settings });
});

// --- VITE MIDDLEWARE CONFIGURATION ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

startServer();
