import type { Property } from "@/types/property";

export const typeLabels: Record<Property["type"], string> = {
  casa: "Casa",
  apartamento: "Apartamento",
  terreno: "Terreno",
  chacara: "Chácara",
  espaco_eventos: "Espaço para eventos",
  comercial: "Comercial",
};

export const purposeLabels: Record<Property["purpose"], string> = {
  venda: "Venda",
  aluguel: "Aluguel",
  evento: "Locação para eventos",
};

export const propertyImages: Record<Property["type"], string> = {
  casa: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85",

  apartamento:
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85",

  terreno:
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=85",

  chacara:
    "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1000&q=85",

  espaco_eventos:
    "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=85",

  comercial: "/casa.png",
};

export function formatPrice(price: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(price);
}
