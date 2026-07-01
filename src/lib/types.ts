// Tipos centrais do sistema. Mantidos simples de propósito: um único
// restaurante por instância (multi-loja pode ser adicionado depois trocando
// o storage por um banco real e adicionando storeId nas entidades).

export type PaymentMethod = "pix" | "cartao" | "dinheiro";

export type PaymentStatus = "pendente" | "aprovado" | "recusado" | "cancelado";

export type OrderStatus =
  | "aguardando_pagamento"
  | "recebido"
  | "preparando"
  | "saiu_para_entrega"
  | "entregue"
  | "cancelado";

export type DeliveryType = "proprio" | "uber" | "ifood" | "retirada";

export interface StoreConfig {
  id: string;
  name: string;
  description: string;
  logoUrl: string;
  bannerUrl: string;
  isOpen: boolean;
  phone: string;
  address: string;
  city: string;
  openingHours: string;
  deliveryFee: number;
  minOrderValue: number;
  pixKey: string;
  paymentGatewayProvider: "simulado" | "mercadopago" | "pagseguro" | "stripe";
  primaryColor: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  promoPrice: number | null;
  category: string;
  imageUrl: string;
  barcode: string | null;
  sku: string | null;
  active: boolean;
  featured: boolean;
  stock: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerAddress {
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  reference: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: CustomerAddress;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  notes?: string;
}

export interface OrderTimelineEntry {
  status: OrderStatus;
  at: string;
  note?: string;
}

export interface Order {
  id: string;
  code: string;
  customerId: string;
  customer: Customer;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentRef: string | null;
  status: OrderStatus;
  deliveryType: DeliveryType | null;
  timeline: OrderTimelineEntry[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
}

export interface Database {
  store: StoreConfig;
  products: Product[];
  customers: Customer[];
  orders: Order[];
  admins: AdminUser[];
}
