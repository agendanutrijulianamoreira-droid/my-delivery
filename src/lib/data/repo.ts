import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import { readDb, writeDb } from "@/lib/data/db";
import type {
  AdminUser,
  Customer,
  CustomerAddress,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  Store,
} from "@/lib/types";

// ---------- Lojas ----------

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

export function getStoreBySlug(slug: string): Store | undefined {
  return readDb().stores.find((s) => s.slug === slug);
}

export function getStoreById(id: string): Store | undefined {
  return readDb().stores.find((s) => s.id === id);
}

export function updateStore(storeId: string, patch: Partial<Store>): Store | undefined {
  const db = readDb();
  const idx = db.stores.findIndex((s) => s.id === storeId);
  if (idx === -1) return undefined;
  db.stores[idx] = { ...db.stores[idx], ...patch, id: storeId, updatedAt: new Date().toISOString() };
  writeDb(db);
  return db.stores[idx];
}

export function setStoreOpen(storeId: string, isOpen: boolean): Store | undefined {
  return updateStore(storeId, { isOpen });
}

export interface CreateStoreInput {
  name: string;
  slug: string;
  adminName: string;
  adminEmail: string;
  adminPassword: string;
}

export function createStoreWithAdmin(input: CreateStoreInput): { store: Store; admin: AdminUser } {
  const db = readDb();
  const now = new Date().toISOString();

  const store: Store = {
    id: randomUUID(),
    slug: input.slug,
    name: input.name,
    description: "",
    logoUrl: "",
    bannerUrl: "",
    isOpen: true,
    phone: "",
    address: "",
    city: "",
    openingHours: "",
    deliveryFee: 0,
    minOrderValue: 0,
    pixKey: "",
    paymentGatewayProvider: "simulado",
    primaryColor: "#e11d48",
    createdAt: now,
    updatedAt: now,
  };

  const admin: AdminUser = {
    id: randomUUID(),
    storeId: store.id,
    email: input.adminEmail.toLowerCase(),
    passwordHash: bcrypt.hashSync(input.adminPassword, 10),
    name: input.adminName,
  };

  db.stores.push(store);
  db.admins.push(admin);
  writeDb(db);
  return { store, admin };
}

// ---------- Produtos ----------

export function listProducts(storeId: string, opts: { onlyActive?: boolean } = {}): Product[] {
  const { products } = readDb();
  const sorted = products
    .filter((p) => p.storeId === storeId)
    .sort((a, b) => a.name.localeCompare(b.name));
  return opts.onlyActive ? sorted.filter((p) => p.active) : sorted;
}

export function getProduct(storeId: string, id: string): Product | undefined {
  return readDb().products.find((p) => p.id === id && p.storeId === storeId);
}

export function createProduct(
  storeId: string,
  input: Omit<Product, "id" | "storeId" | "createdAt" | "updatedAt">
): Product {
  const db = readDb();
  const now = new Date().toISOString();
  const product: Product = { ...input, id: randomUUID(), storeId, createdAt: now, updatedAt: now };
  db.products.push(product);
  writeDb(db);
  return product;
}

export function updateProduct(
  storeId: string,
  id: string,
  patch: Partial<Product>
): Product | undefined {
  const db = readDb();
  const idx = db.products.findIndex((p) => p.id === id && p.storeId === storeId);
  if (idx === -1) return undefined;
  db.products[idx] = {
    ...db.products[idx],
    ...patch,
    id,
    storeId,
    updatedAt: new Date().toISOString(),
  };
  writeDb(db);
  return db.products[idx];
}

export function deleteProduct(storeId: string, id: string): boolean {
  const db = readDb();
  const before = db.products.length;
  db.products = db.products.filter((p) => !(p.id === id && p.storeId === storeId));
  writeDb(db);
  return db.products.length < before;
}

export function findProductByBarcode(storeId: string, barcode: string): Product | undefined {
  return readDb().products.find((p) => p.storeId === storeId && p.barcode === barcode);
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

export function bulkImportProducts(storeId: string, rows: BulkImportRow[]): { created: number } {
  const db = readDb();
  const now = new Date().toISOString();
  let created = 0;
  for (const row of rows) {
    if (!row.name || Number.isNaN(row.price)) continue;
    db.products.push({
      id: randomUUID(),
      storeId,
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

export function createCustomer(
  storeId: string,
  input: {
    name: string;
    phone: string;
    address: CustomerAddress;
  }
): Customer {
  const db = readDb();
  const customer: Customer = {
    id: randomUUID(),
    storeId,
    name: input.name,
    phone: input.phone,
    address: input.address,
    createdAt: new Date().toISOString(),
  };
  db.customers.push(customer);
  writeDb(db);
  return customer;
}

export function getCustomer(storeId: string, id: string): Customer | undefined {
  return readDb().customers.find((c) => c.id === id && c.storeId === storeId);
}

// ---------- Pedidos ----------

function generateOrderCode(): string {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `#${n}`;
}

export function createOrder(
  storeId: string,
  input: {
    customer: Customer;
    items: OrderItem[];
    deliveryFee: number;
    paymentMethod: PaymentMethod;
    notes?: string;
  }
): Order {
  const db = readDb();
  const subtotal = input.items.reduce((sum, i) => sum + i.subtotal, 0);
  const now = new Date().toISOString();
  const order: Order = {
    id: randomUUID(),
    storeId,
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

export function getOrderForStore(storeId: string, id: string): Order | undefined {
  return readDb().orders.find((o) => o.id === id && o.storeId === storeId);
}

export function listOrders(storeId: string, opts: { activeOnly?: boolean } = {}): Order[] {
  const orders = readDb()
    .orders.filter((o) => o.storeId === storeId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (!opts.activeOnly) return orders;
  return orders.filter((o) => !["entregue", "cancelado"].includes(o.status));
}

export function updateOrderStatus(
  storeId: string,
  id: string,
  status: OrderStatus,
  note?: string
): Order | undefined {
  const db = readDb();
  const idx = db.orders.findIndex((o) => o.id === id && o.storeId === storeId);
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
  storeId: string,
  id: string,
  deliveryType: Order["deliveryType"]
): Order | undefined {
  const db = readDb();
  const idx = db.orders.findIndex((o) => o.id === id && o.storeId === storeId);
  if (idx === -1) return undefined;
  db.orders[idx].deliveryType = deliveryType;
  db.orders[idx].updatedAt = new Date().toISOString();
  writeDb(db);
  return db.orders[idx];
}
