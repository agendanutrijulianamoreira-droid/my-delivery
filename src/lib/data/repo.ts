import { randomUUID } from "crypto";
import { readDb, writeDb } from "@/lib/data/db";
import type {
  Customer,
  CustomerAddress,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  StoreConfig,
} from "@/lib/types";

// ---------- Loja ----------

export function getStore(): StoreConfig {
  return readDb().store;
}

export function updateStore(patch: Partial<StoreConfig>): StoreConfig {
  const db = readDb();
  db.store = { ...db.store, ...patch, updatedAt: new Date().toISOString() };
  writeDb(db);
  return db.store;
}

export function setStoreOpen(isOpen: boolean): StoreConfig {
  return updateStore({ isOpen });
}

// ---------- Produtos ----------

export function listProducts(opts: { onlyActive?: boolean } = {}): Product[] {
  const { products } = readDb();
  const sorted = [...products].sort((a, b) => a.name.localeCompare(b.name));
  return opts.onlyActive ? sorted.filter((p) => p.active) : sorted;
}

export function getProduct(id: string): Product | undefined {
  return readDb().products.find((p) => p.id === id);
}

export function createProduct(
  input: Omit<Product, "id" | "createdAt" | "updatedAt">
): Product {
  const db = readDb();
  const now = new Date().toISOString();
  const product: Product = { ...input, id: randomUUID(), createdAt: now, updatedAt: now };
  db.products.push(product);
  writeDb(db);
  return product;
}

export function updateProduct(id: string, patch: Partial<Product>): Product | undefined {
  const db = readDb();
  const idx = db.products.findIndex((p) => p.id === id);
  if (idx === -1) return undefined;
  db.products[idx] = { ...db.products[idx], ...patch, id, updatedAt: new Date().toISOString() };
  writeDb(db);
  return db.products[idx];
}

export function deleteProduct(id: string): boolean {
  const db = readDb();
  const before = db.products.length;
  db.products = db.products.filter((p) => p.id !== id);
  writeDb(db);
  return db.products.length < before;
}

export function findProductByBarcode(barcode: string): Product | undefined {
  return readDb().products.find((p) => p.barcode === barcode);
}

export interface BulkImportRow {
  name: string;
  description?: string;
  price: number;
  category?: string;
  barcode?: string;
  sku?: string;
  stock?: number;
}

export function bulkImportProducts(rows: BulkImportRow[]): { created: number } {
  const db = readDb();
  const now = new Date().toISOString();
  let created = 0;
  for (const row of rows) {
    if (!row.name || Number.isNaN(row.price)) continue;
    db.products.push({
      id: randomUUID(),
      name: row.name,
      description: row.description ?? "",
      price: row.price,
      promoPrice: null,
      category: row.category?.trim() || "Importados",
      imageUrl: "",
      barcode: row.barcode?.trim() || null,
      sku: row.sku?.trim() || null,
      active: true,
      featured: false,
      stock: row.stock ?? null,
      createdAt: now,
      updatedAt: now,
    });
    created += 1;
  }
  writeDb(db);
  return { created };
}

// ---------- Clientes ----------

export function createCustomer(input: {
  name: string;
  phone: string;
  address: CustomerAddress;
}): Customer {
  const db = readDb();
  const customer: Customer = {
    id: randomUUID(),
    name: input.name,
    phone: input.phone,
    address: input.address,
    createdAt: new Date().toISOString(),
  };
  db.customers.push(customer);
  writeDb(db);
  return customer;
}

export function getCustomer(id: string): Customer | undefined {
  return readDb().customers.find((c) => c.id === id);
}

// ---------- Pedidos ----------

function generateOrderCode(): string {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `#${n}`;
}

export function createOrder(input: {
  customer: Customer;
  items: OrderItem[];
  deliveryFee: number;
  paymentMethod: PaymentMethod;
  notes?: string;
}): Order {
  const db = readDb();
  const subtotal = input.items.reduce((sum, i) => sum + i.subtotal, 0);
  const now = new Date().toISOString();
  const order: Order = {
    id: randomUUID(),
    code: generateOrderCode(),
    customerId: input.customer.id,
    customer: input.customer,
    items: input.items,
    subtotal,
    deliveryFee: input.deliveryFee,
    total: subtotal + input.deliveryFee,
    paymentMethod: input.paymentMethod,
    paymentStatus: "pendente",
    paymentRef: null,
    status: "aguardando_pagamento",
    deliveryType: null,
    notes: input.notes,
    timeline: [{ status: "aguardando_pagamento", at: now }],
    createdAt: now,
    updatedAt: now,
  };
  db.orders.push(order);
  writeDb(db);
  return order;
}

export function getOrder(id: string): Order | undefined {
  return readDb().orders.find((o) => o.id === id);
}

export function listOrders(opts: { activeOnly?: boolean } = {}): Order[] {
  const orders = [...readDb().orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (!opts.activeOnly) return orders;
  return orders.filter((o) => !["entregue", "cancelado"].includes(o.status));
}

export function updateOrderStatus(
  id: string,
  status: OrderStatus,
  note?: string
): Order | undefined {
  const db = readDb();
  const idx = db.orders.findIndex((o) => o.id === id);
  if (idx === -1) return undefined;
  const now = new Date().toISOString();
  db.orders[idx].status = status;
  db.orders[idx].updatedAt = now;
  db.orders[idx].timeline.push({ status, at: now, note });
  writeDb(db);
  return db.orders[idx];
}

export function setOrderPayment(
  id: string,
  paymentStatus: Order["paymentStatus"],
  paymentRef: string | null
): Order | undefined {
  const db = readDb();
  const idx = db.orders.findIndex((o) => o.id === id);
  if (idx === -1) return undefined;
  db.orders[idx].paymentStatus = paymentStatus;
  db.orders[idx].paymentRef = paymentRef;
  db.orders[idx].updatedAt = new Date().toISOString();
  // A transição para "recebido" é uma ação manual do restaurante (ver
  // /api/orders/[id]/status), não automática ao aprovar o pagamento.
  writeDb(db);
  return db.orders[idx];
}

export function setOrderDeliveryType(
  id: string,
  deliveryType: Order["deliveryType"]
): Order | undefined {
  const db = readDb();
  const idx = db.orders.findIndex((o) => o.id === id);
  if (idx === -1) return undefined;
  db.orders[idx].deliveryType = deliveryType;
  db.orders[idx].updatedAt = new Date().toISOString();
  writeDb(db);
  return db.orders[idx];
}
