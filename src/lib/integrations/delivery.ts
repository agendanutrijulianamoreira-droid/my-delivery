import type { DeliveryType } from "@/lib/types";

// Camada de entrega. Hoje retorna opções simuladas com base na taxa
// configurada pela loja. Para integrar de verdade com Uber Direct ou iFood
// Entregas, implemente as chamadas de API dentro de `quoteFor` e
// `buildTrackingUrl` mantendo esta mesma assinatura.

export interface DeliveryOption {
  type: DeliveryType;
  label: string;
  etaMinutes: number;
  fee: number;
  description: string;
}

export function getDeliveryOptions(baseFee: number): DeliveryOption[] {
  return [
    {
      type: "proprio",
      label: "Entregador próprio",
      etaMinutes: 35,
      fee: baseFee,
      description: "Entrega feita por um entregador do próprio restaurante.",
    },
    {
      type: "uber",
      label: "Uber Entregas",
      etaMinutes: 28,
      fee: Math.max(baseFee, 8.9),
      description: "Coleta e entrega feitas por um entregador parceiro Uber.",
    },
    {
      type: "ifood",
      label: "iFood Entregas",
      etaMinutes: 30,
      fee: Math.max(baseFee, 7.9),
      description: "Coleta e entrega feitas pela rede de entregadores do iFood.",
    },
    {
      type: "retirada",
      label: "Retirar no local",
      etaMinutes: 15,
      fee: 0,
      description: "O cliente busca o pedido diretamente no restaurante.",
    },
  ];
}

export function buildTrackingUrl(type: DeliveryType, orderId: string): string {
  switch (type) {
    case "uber":
      return `https://www.uber.com/br/pt-br/deliver/track/${orderId}`;
    case "ifood":
      return `https://www.ifood.com.br/entrega/acompanhar/${orderId}`;
    default:
      return `/pedido/${orderId}`;
  }
}
