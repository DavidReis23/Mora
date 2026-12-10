
export type PropertyType =
  | "casa"
  | "apartamento"
  | "terreno"
  | "chacara"
  | "espaco_eventos"
  | "comercial";

export type PropertyPurpose = "venda" | "aluguel" | "evento";
export interface PropertyAdvertiser {
  name: string;
  initials: string;
  logo?: string;
}
export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  purpose: PropertyPurpose;

  city: string;
  state: string;
  neighborhood: string;

  price: number;
  priceUnit?: "mes" | "diaria";

  area: number;
  bedrooms?: number;
  bathrooms?: number;

  images?: string[];

  advertiser?: PropertyAdvertiser;
}
