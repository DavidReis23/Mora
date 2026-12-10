import type { OwnerListing } from "@/types/owner";

/* ANÚNCIO DEMONSTRATIVO DA CASA EXIBIDA NO CATÁLOGO */
export const ownerListingsDemo: OwnerListing[] = [
  {
    id: "demo-1",
    title: "Casa residencial no Centro",
    category: "Casa",
    purpose: "sale",
    city: "Tauá",
    state: "CE",
    price: 280000,
    area: 130,
    bedrooms: 3,
    bathrooms: 2,
    status: "visible",
    coverImage: "/casa.png",
    isDemo: true,
  },
];