import { randomUUID } from "crypto";
import type { PaymentMethod, PaymentStatus } from "@/lib/types";

// Camada de pagamento. Hoje simula a aprovação (útil para demonstração e
// desenvolvimento sem depender de uma conta real de gateway). Para ligar a
// um provedor de verdade (Mercado Pago, PagSeguro, Stripe...), implemente
// esta mesma interface chamando a API do provedor e troque
// `activeGateway` abaixo — nenhuma outra parte do app precisa mudar.

export interface ChargeResult {
  ref: string;
  status: PaymentStatus;
  method: PaymentMethod;
  qrCodeText?: string;
  instructions: string;
}

export interface PaymentGateway {
  providerName: string;
  createCharge(params: {
    orderId: string;
    amount: number;
    method: PaymentMethod;
  }): Promise<ChargeResult>;
}

class SimulatedGateway implements PaymentGateway {
  providerName = "simulado";

  async createCharge({
    orderId,
    amount,
    method,
  }: {
    orderId: string;
    amount: number;
    method: PaymentMethod;
  }): Promise<ChargeResult> {
    const ref = `SIM-${randomUUID().slice(0, 8).toUpperCase()}`;

    if (method === "pix") {
      return {
        ref,
        status: "pendente",
        method,
        qrCodeText: `00020126PIXSIMULADO${orderId}5204000053039865406${amount.toFixed(2)}5802BR6009SAOPAULO`,
        instructions:
          "Escaneie o QR Code Pix ou copie o código. O pagamento será confirmado automaticamente em alguns segundos (ambiente de simulação).",
      };
    }

    if (method === "cartao") {
      return {
        ref,
        status: "pendente",
        method,
        instructions:
          "Processando pagamento no cartão... A confirmação será automática (ambiente de simulação).",
      };
    }

    return {
      ref,
      status: "pendente",
      method,
      instructions:
        "Pagamento em dinheiro na entrega. O restaurante confirmará o recebimento quando a sacola sair para entrega.",
    };
  }
}

// Ponto único de configuração do provedor ativo.
export const activeGateway: PaymentGateway = new SimulatedGateway();
