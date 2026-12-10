import type { Property, PropertyPriceUnit } from "@/types/property";

export { typeLabels, purposeLabels } from "@/constants/propertyOptions";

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

const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

export function formatPrice(price: number): string {
  return priceFormatter.format(price);
}

const priceUnitLabels: Record<PropertyPriceUnit, string> = {
  mes: "/mês",
  diaria: "/diária",
};

export function formatPriceUnit(priceUnit?: PropertyPriceUnit): string {
  return priceUnit ? priceUnitLabels[priceUnit] : "";
}
