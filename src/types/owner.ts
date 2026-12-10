/* SITUAÇÃO DO ANÚNCIO */
export type OwnerListingPurpose = "sale" | "rent" | "seasonal";
export type OwnerListingStatus = "active" | "paused";

/* DADOS EXIBIDOS NO ANÚNCIO DO PROPRIETÁRIO */
export interface OwnerListing {
  id: string;
  title: string;
  category?: string;
  purpose?: OwnerListingPurpose;
  city: string;
  state: string;
  price: number;
  pricePeriod?: string;
  area?: number;
  bedrooms?: number;
  bathrooms?: number;
  status: OwnerListingStatus;
  coverImage?: string;
  isDemo: boolean;
}