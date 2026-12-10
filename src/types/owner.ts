/* SITUAÇÃO DO ANÚNCIO */
export type OwnerListingStatus = "visible" | "paused" | "draft";

/* DADOS EXIBIDOS NO ANÚNCIO DO PROPRIETÁRIO */
export interface OwnerListing {
  id: string;
  title: string;
  city: string;
  state: string;
  price: number;
  pricePeriod: string;
  status: OwnerListingStatus;
  coverImage?: string;
  isDemo: boolean;
}