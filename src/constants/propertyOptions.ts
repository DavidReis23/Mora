import type { PropertyType, PropertyPurpose } from "@/types/property";

export const typeLabels: Record<PropertyType, string> = {
  casa: "Casa",
  apartamento: "Apartamento",
  terreno: "Terreno",
  chacara: "Chácara",
  comercial: "Comercial",
  espaco_eventos: "Espaço para eventos",
};

export const categoryLabels: Record<PropertyType, string> = {
  casa: "Casas",
  apartamento: "Apartamentos",
  terreno: "Terrenos",
  chacara: "Chácaras",
  comercial: "Comerciais",
  espaco_eventos: "Eventos",
};

export const purposeLabels: Record<PropertyPurpose, string> = {
  venda: "Venda",
  aluguel: "Aluguel",
  evento: "Locação para eventos",
};

const purposeFilterLabels: Record<PropertyPurpose, string> = {
  venda: "Comprar",
  aluguel: "Alugar",
  evento: purposeLabels.evento,
};

export const propertyTypeValues = Object.keys(typeLabels) as PropertyType[];

export const typeOptions = propertyTypeValues.map((value) => ({
  value,
  label: typeLabels[value],
}));

export const purposeOptions = Object.entries(purposeFilterLabels).map(
  ([value, label]) => ({
    value,
    label,
  }),
);
