// File-based database untuk Deku Store
import { promises as fs } from "fs";
import path from "path";
import type { Product, Order } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const STOCK_DIR = path.join(DATA_DIR, "stock");

// Pastikan direktori dan file ada
async function ensureDataFiles() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.mkdir(STOCK_DIR, { recursive: true });

    try {
      await fs.access(PRODUCTS_FILE);
    } catch {
      await fs.writeFile(PRODUCTS_FILE, JSON.stringify([], null, 2));
    }

    try {
      await fs.access(ORDERS_FILE);
    } catch {
      await fs.writeFile(ORDERS_FILE, JSON.stringify([], null, 2));
    }
  } catch (error) {
    console.error("Error ensuring data files:", error);
  }
}

// ===== PRODUCTS =====

export async function getProducts(): Promise<Product[]> {
  await ensureDataFiles();
  try {
    const data = await fs.readFile(PRODUCTS_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export async function getProduct(id: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find((p) => p.id === id) || null;
}

export async function saveProducts(products: Product[]): Promise<void> {
  await ensureDataFiles();
  await fs.writeFile(PRODUCTS_FILE, JSON.stringify(products, null, 2));
}

export async function addProduct(product: Omit<Product, "createdAt">): Promise<Product> {
  const products = await getProducts();
  const newProduct: Product = {
    ...product,
    createdAt: new Date().toISOString(),
  };
  products.push(newProduct);
  await saveProducts(products);
  return newProduct;
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
  const products = await getProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;
  products[index] = { ...products[index], ...updates };
  await saveProducts(products);
  return products[index];
}

export async function deleteProduct(id: string): Promise<boolean> {
  const products = await getProducts();
  const filtered = products.filter((p) => p.id !== id);
  if (filtered.length === products.length) return false;
  await saveProducts(filtered);
  // Hapus juga file stok
  try {
    await fs.unlink(path.join(STOCK_DIR, `${id}.txt`));
  } catch {
    // File mungkin tidak ada
  }
  return true;
}

// ===== STOCK =====

export async function getStock(productId: string): Promise<string[]> {
  await ensureDataFiles();
  const stockFile = path.join(STOCK_DIR, `${productId}.txt`);
  try {
    const data = await fs.readFile(stockFile, "utf-8");
    return data.split("\n").filter((line) => line.trim());
  } catch {
    return [];
  }
}

export async function getStockCount(productId: string): Promise<number> {
  const stock = await getStock(productId);
  return stock.length;
}

export async function addStock(productId: string, items: string[]): Promise<number> {
  await ensureDataFiles();
  const stockFile = path.join(STOCK_DIR, `${productId}.txt`);
  const existing = await getStock(productId);
  const combined = [...existing, ...items.filter((i) => i.trim())];
  await fs.writeFile(stockFile, combined.join("\n"));
  return combined.length;
}

export async function popStock(productId: string): Promise<string | null> {
  const stock = await getStock(productId);
  if (stock.length === 0) return null;

  const [first, ...rest] = stock;
  const stockFile = path.join(STOCK_DIR, `${productId}.txt`);
  await fs.writeFile(stockFile, rest.join("\n"));
  return first;
}

// ===== ORDERS =====

export async function getOrders(): Promise<Order[]> {
  await ensureDataFiles();
  try {
    const data = await fs.readFile(ORDERS_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export async function getOrder(id: string): Promise<Order | null> {
  const orders = await getOrders();
  return orders.find((o) => o.id === id) || null;
}

export async function getOrderByDepositId(depositId: string): Promise<Order | null> {
  const orders = await getOrders();
  return orders.find((o) => o.depositId === depositId) || null;
}

export async function saveOrders(orders: Order[]): Promise<void> {
  await ensureDataFiles();
  await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2));
}

export async function createOrder(order: Omit<Order, "id" | "createdAt">): Promise<Order> {
  const orders = await getOrders();
  const newOrder: Order = {
    ...order,
    id: `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
    createdAt: new Date().toISOString(),
  };
  orders.push(newOrder);
  await saveOrders(orders);
  return newOrder;
}

export async function updateOrder(id: string, updates: Partial<Order>): Promise<Order | null> {
  const orders = await getOrders();
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return null;
  orders[index] = { ...orders[index], ...updates };
  await saveOrders(orders);
  return orders[index];
}

export async function updateOrderByDepositId(depositId: string, updates: Partial<Order>): Promise<Order | null> {
  const orders = await getOrders();
  const index = orders.findIndex((o) => o.depositId === depositId);
  if (index === -1) return null;
  orders[index] = { ...orders[index], ...updates };
  await saveOrders(orders);
  return orders[index];
}
