import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import cors from "cors";
import fs from "fs";

const app = express();
const PORT = 3000;
const db = new Database("pos.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT CHECK(role IN ('admin', 'cashier'))
  );

  CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    net_content REAL,
    container_weight REAL,
    stock REAL,
    unit TEXT CHECK(unit IN ('grams', 'units'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    price REAL,
    category TEXT,
    image_url TEXT
  );

  CREATE TABLE IF NOT EXISTS product_inventory (
    product_id INTEGER,
    inventory_id INTEGER,
    quantity REAL,
    FOREIGN KEY(product_id) REFERENCES products(id),
    FOREIGN KEY(inventory_id) REFERENCES inventory(id)
  );

  CREATE TABLE IF NOT EXISTS tables (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    color TEXT,
    status TEXT DEFAULT 'free',
    qr_code TEXT,
    x INTEGER DEFAULT 0,
    y INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    user_id INTEGER,
    cashier_name TEXT,
    total REAL,
    cash REAL,
    qr REAL,
    payment_type TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS sale_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_id INTEGER,
    product_id INTEGER,
    quantity INTEGER,
    price REAL,
    FOREIGN KEY(sale_id) REFERENCES sales(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    table_id INTEGER,
    sender TEXT,
    text TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS dj_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    table_id INTEGER,
    type TEXT CHECK(type IN ('song', 'karaoke')),
    title TEXT,
    artist TEXT,
    youtube_id TEXT,
    status TEXT DEFAULT 'pending',
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed admin user if not exists
const adminExists = db.prepare("SELECT * FROM users WHERE username = ?").get("admin");
if (!adminExists) {
  db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)").run("admin", "admin123", "admin");
}

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

// API Routes
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password);
  if (user) {
    res.json({ success: true, user: { id: user.id, username: user.username, role: user.role } });
  } else {
    res.status(401).json({ success: false, message: "Credenciales inválidas" });
  }
});

// Users
app.get("/api/users", (req, res) => res.json(db.prepare("SELECT id, username, role FROM users").all()));
app.post("/api/users", (req, res) => {
  const { username, password, role } = req.body;
  try {
    db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)").run(username, password, role);
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ success: false, message: "Usuario ya existe" });
  }
});
app.delete("/api/users/:id", (req, res) => {
  db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Inventory
app.get("/api/inventory", (req, res) => res.json(db.prepare("SELECT * FROM inventory").all()));
app.post("/api/inventory", (req, res) => {
  const { name, net_content, container_weight, stock, unit } = req.body;
  db.prepare("INSERT INTO inventory (name, net_content, container_weight, stock, unit) VALUES (?, ?, ?, ?, ?)").run(name, net_content, container_weight, stock, unit);
  res.json({ success: true });
});
app.delete("/api/inventory/:id", (req, res) => {
  db.prepare("DELETE FROM inventory WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Products
app.get("/api/products", (req, res) => {
  const products = db.prepare("SELECT * FROM products").all();
  const result = products.map(p => {
    const items = db.prepare(`
      SELECT i.name, pi.quantity, i.id 
      FROM product_inventory pi 
      JOIN inventory i ON pi.inventory_id = i.id 
      WHERE pi.product_id = ?
    `).all(p.id);
    return { ...p, inventory_items: items };
  });
  res.json(result);
});

app.post("/api/products", (req, res) => {
  const { name, price, category, image_url, inventory_items } = req.body;
  const info = db.prepare("INSERT INTO products (name, price, category, image_url) VALUES (?, ?, ?, ?)").run(name, price, category, image_url);
  const productId = info.lastInsertRowid;
  
  const insertPI = db.prepare("INSERT INTO product_inventory (product_id, inventory_id, quantity) VALUES (?, ?, ?)");
  for (const item of inventory_items) {
    insertPI.run(productId, item.id, item.quantity);
  }
  res.json({ success: true });
});

app.delete("/api/products/:id", (req, res) => {
  db.prepare("DELETE FROM product_inventory WHERE product_id = ?").run(req.params.id);
  db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Tables
app.get("/api/tables", (req, res) => res.json(db.prepare("SELECT * FROM tables").all()));
app.post("/api/tables", (req, res) => {
  const { name, color, x, y } = req.body;
  const baseUrl = process.env.APP_URL || `http://localhost:${PORT}`;
  const tCode = Buffer.from(`Mesa ${name}`).toString('base64');
  const qr_code = `${baseUrl}/pedidos?t=${tCode}`;
  db.prepare("INSERT INTO tables (name, color, qr_code, x, y) VALUES (?, ?, ?, ?, ?)").run(name, color, qr_code, x || 0, y || 0);
  res.json({ success: true });
});

app.put("/api/tables/:id", (req, res) => {
  const { name, color, x, y } = req.body;
  if (name !== undefined) db.prepare("UPDATE tables SET name = ? WHERE id = ?").run(name, req.params.id);
  if (color !== undefined) db.prepare("UPDATE tables SET color = ? WHERE id = ?").run(color, req.params.id);
  if (x !== undefined && y !== undefined) db.prepare("UPDATE tables SET x = ?, y = ? WHERE id = ?").run(x, y, req.params.id);
  res.json({ success: true });
});
app.delete("/api/tables/:id", (req, res) => {
  db.prepare("DELETE FROM tables WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Sales
app.get("/api/sales", (req, res) => {
  const { start, end } = req.query;
  let query = "SELECT * FROM sales";
  const params = [];
  if (start && end) {
    query += " WHERE timestamp BETWEEN ? AND ?";
    params.push(`${start} 00:00:00`, `${end} 23:59:59`);
  }
  res.json(db.prepare(query).all(...params));
});

app.post("/api/sales", (req, res) => {
  const { user_id, cashier_name, total, cash, qr, payment_type, items } = req.body;
  const info = db.prepare("INSERT INTO sales (user_id, cashier_name, total, cash, qr, payment_type) VALUES (?, ?, ?, ?, ?, ?)").run(user_id, cashier_name, total, cash, qr, payment_type);
  const saleId = info.lastInsertRowid;
  
  const insertItem = db.prepare("INSERT INTO sale_items (sale_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
  const updateStock = db.prepare(`
    UPDATE inventory 
    SET stock = stock - (
      SELECT pi.quantity * ? 
      FROM product_inventory pi 
      WHERE pi.product_id = ? AND pi.inventory_id = inventory.id
    )
    WHERE id IN (SELECT inventory_id FROM product_inventory WHERE product_id = ?)
  `);

  for (const item of items) {
    insertItem.run(saleId, item.id, item.quantity, item.price);
    updateStock.run(item.quantity, item.id, item.id);
  }
  res.json({ success: true });
});

// Chat & DJ Panel
app.get("/api/messages/:tableId", (req, res) => {
  res.json(db.prepare("SELECT * FROM messages WHERE table_id = ? ORDER BY timestamp ASC").all(req.params.tableId));
});

app.post("/api/messages", (req, res) => {
  const { table_id, sender, text } = req.body;
  db.prepare("INSERT INTO messages (table_id, sender, text) VALUES (?, ?, ?)").run(table_id, sender, text);
  res.json({ success: true });
});

app.get("/api/requests", (req, res) => {
  res.json(db.prepare("SELECT r.*, t.name as table_name FROM dj_requests r JOIN tables t ON r.table_id = t.id WHERE r.status = 'pending'").all());
});

app.post("/api/requests", (req, res) => {
  const { table_id, type, title, artist, youtube_id } = req.body;
  db.prepare("INSERT INTO dj_requests (table_id, type, title, artist, youtube_id) VALUES (?, ?, ?, ?, ?)").run(table_id, type, title, artist, youtube_id);
  res.json({ success: true });
});

app.put("/api/requests/:id/status", (req, res) => {
  const { status } = req.body;
  db.prepare("UPDATE dj_requests SET status = ? WHERE id = ?").run(status, req.params.id);
  res.json({ success: true });
});

// Reports
app.get("/api/sales/stats", (req, res) => {
  const { start, end } = req.query;
  let query = "SELECT p.name, SUM(si.quantity) as total_sold FROM sale_items si JOIN products p ON si.product_id = p.id JOIN sales s ON si.sale_id = s.id";
  const params: any[] = [];
  if (start && end) {
    query += " WHERE s.timestamp BETWEEN ? AND ?";
    params.push(start, end);
  }
  query += " GROUP BY p.id ORDER BY total_sold DESC";
  const stats = db.prepare(query).all(...params);
  res.json(stats);
});
app.post("/api/tools/reset", (req, res) => {
  db.exec("DELETE FROM sale_items; DELETE FROM sales; DELETE FROM product_inventory; DELETE FROM products; DELETE FROM inventory; DELETE FROM tables;");
  res.json({ success: true });
});

app.post("/api/tools/clear-history", (req, res) => {
  db.exec("DELETE FROM sale_items; DELETE FROM sales;");
  res.json({ success: true });
});

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
