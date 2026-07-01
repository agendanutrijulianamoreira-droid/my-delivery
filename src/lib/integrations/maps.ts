import type { CustomerAddress } from "@/lib/types";

// Ajuda a montar links para o Google Maps sem precisar de uma API key.
// Para uma experiência mais rica (mapa embutido com pin em tempo real),
// troque por um Google Maps Embed API / JS API usando uma chave própria.

export function formatAddress(address: CustomerAddress): string {
  const parts = [
    `${address.street}, ${address.number}`,
    address.complement,
    address.neighborhood,
    address.city,
  ].filter(Boolean);
  return parts.join(" - ");
}

export function buildMapsSearchUrl(addressText: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;
}
