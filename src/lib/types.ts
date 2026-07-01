// Tipos centrais do sistema. Multi-tenant: várias lojas (restaurantes)
// convivem na mesma base de dados, cada uma identificada por `storeId`.
// Produtos, clientes, pedidos e admins sempre pertencem a uma loja.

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

export interface Store {
  id: string;
  slug: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  storeId: string;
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
  storeId: string;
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
  storeId: string;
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
  storeId: string;
  email: string;
  passwordHash: string;
  name: string;
}

export interface Database {
  stores: Store[];
  products: Product[];
  customers: Customer[];
  orders: Order[];
  admins: AdminUser[];
}
