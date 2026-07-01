import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import type { Database } from "@/lib/types";

// Persistência simples em arquivo JSON. Suficiente para um restaurante
// rodando em um único servidor/PC. Para múltiplas lojas ou alta escala,
// troque este módulo por um adaptador de banco real (Postgres/Supabase),
// mantendo a mesma interface (readDb/writeDb) usada pelo resto do app.

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");
const DEFAULT_ADMIN_PASSWORD = "trocar123";

function buildSeed(): Database {
  const now = new Date().toISOString();
  return {
    store: {
      id: "store-1",
      name: "Sabor da Casa",
      description: "Comida caseira feita com carinho, direto para sua mesa.",
      logoUrl: "",
      bannerUrl: "",
      isOpen: true,
      phone: "(11) 99999-0000",
      address: "Rua das Flores, 123 - Centro",
      city: "São Paulo - SP",
      openingHours: "Seg a Sáb, 11h às 22h",
      deliveryFee: 6,
      minOrderValue: 20,
      pixKey: "chave-pix-do-restaurante@exemplo.com",
      paymentGatewayProvider: "simulado",
      primaryColor: "#e11d48",
      updatedAt: now,
    },
    products: [
      {
        id: "prod-1",
        name: "Marmita Executiva",
        description: "Arroz, feijão, carne de panela, salada e farofa.",
        price: 24.9,
        promoPrice: 19.9,
        category: "Pratos Feitos",
        imageUrl: "",
        barcode: "7891000100103",
        sku: "MARM-EXE",
        active: true,
        featured: true,
        stock: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "prod-2",
        name: "Frango Grelhado com Legumes",
        description: "Peito de frango grelhado, legumes salteados e arroz integral.",
        price: 27.5,
        promoPrice: null,
        category: "Pratos Feitos",
        imageUrl: "",
        barcode: "7891000100110",
        sku: "FRAN-GRE",
        active: true,
        featured: true,
        stock: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "prod-3",
        name: "Suco Natural de Laranja 500ml",
        description: "Suco de laranja natural, sem açúcar adicionado.",
        price: 8,
        promoPrice: null,
        category: "Bebidas",
        imageUrl: "",
        barcode: "7891000100127",
        sku: "SUCO-LAR",
        active: true,
        featured: false,
        stock: 40,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "prod-4",
        name: "Brigadeiro Gourmet (unidade)",
        description: "Brigadeiro artesanal com chocolate belga.",
        price: 4.5,
        promoPrice: null,
        category: "Sobremesas",
        imageUrl: "",
        barcode: null,
        sku: "BRIG-GOU",
        active: true,
        featured: true,
        stock: 100,
        createdAt: now,
        updatedAt: now,
      },
    ],
    customers: [],
    orders: [],
    admins: [
      {
        id: "admin-1",
        email: "dono@restaurante.com",
        passwordHash: bcrypt.hashSync(DEFAULT_ADMIN_PASSWORD, 10),
        name: "Dono do Restaurante",
      },
    ],
  };
}

function ensureDb(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(buildSeed(), null, 2), "utf-8");
  }
}

export function readDb(): Database {
  ensureDb();
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw) as Database;
}

export function writeDb(db: Database): void {
  ensureDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export function resetDb(): Database {
  const seed = buildSeed();
  writeDb(seed);
  return seed;
}

export { DEFAULT_ADMIN_PASSWORD };
