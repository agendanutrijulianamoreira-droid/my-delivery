import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import type { Database } from "@/lib/types";

// Persistência simples em arquivo JSON. Suficiente para várias lojas
// rodando num único servidor/PC. Para alta escala, troque este módulo por
// um adaptador de banco real (Postgres/Supabase), mantendo a mesma
// interface (readDb/writeDb) usada pelo resto do app.

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");
const DEFAULT_ADMIN_PASSWORD = "trocar123";

function buildSeed(): Database {
  const now = new Date().toISOString();
  return {
    stores: [
      {
        id: "store-1",
        slug: "sabor-da-casa",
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
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "store-2",
        slug: "pizzaria-bella",
        name: "Pizzaria Bella",
        description: "As melhores pizzas artesanais da região, no forno a lenha.",
        logoUrl: "",
        bannerUrl: "",
        isOpen: true,
        phone: "(11) 98888-0000",
        address: "Av. Itália, 456 - Bela Vista",
        city: "São Paulo - SP",
        openingHours: "Ter a Dom, 18h às 23h",
        deliveryFee: 8,
        minOrderValue: 30,
        pixKey: "chave-pix-pizzaria@exemplo.com",
        paymentGatewayProvider: "simulado",
        primaryColor: "#15803d",
        createdAt: now,
        updatedAt: now,
      },
    ],
    products: [
      {
        id: "prod-1",
        storeId: "store-1",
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
        storeId: "store-1",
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
        storeId: "store-1",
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
        storeId: "store-1",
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
      {
        id: "prod-5",
        storeId: "store-2",
        name: "Pizza Margherita (grande)",
        description: "Molho de tomate, mussarela de búfala e manjericão fresco.",
        price: 52,
        promoPrice: 45,
        category: "Pizzas Salgadas",
        imageUrl: "",
        barcode: null,
        sku: "PIZ-MARG",
        active: true,
        featured: true,
        stock: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "prod-6",
        storeId: "store-2",
        name: "Pizza Calabresa (grande)",
        description: "Calabresa fatiada, cebola e azeitonas.",
        price: 54,
        promoPrice: null,
        category: "Pizzas Salgadas",
        imageUrl: "",
        barcode: null,
        sku: "PIZ-CALA",
        active: true,
        featured: false,
        stock: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "prod-7",
        storeId: "store-2",
        name: "Refrigerante Lata",
        description: "350ml, várias opções de sabor.",
        price: 6,
        promoPrice: null,
        category: "Bebidas",
        imageUrl: "",
        barcode: null,
        sku: "REFRI-LATA",
        active: true,
        featured: false,
        stock: 60,
        createdAt: now,
        updatedAt: now,
      },
    ],
    customers: [],
    orders: [],
    admins: [
      {
        id: "admin-1",
        storeId: "store-1",
        email: "dono@restaurante.com",
        passwordHash: bcrypt.hashSync(DEFAULT_ADMIN_PASSWORD, 10),
        name: "Dono do Restaurante",
      },
      {
        id: "admin-2",
        storeId: "store-2",
        email: "dono@pizzaria.com",
        passwordHash: bcrypt.hashSync(DEFAULT_ADMIN_PASSWORD, 10),
        name: "Dono da Pizzaria",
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
