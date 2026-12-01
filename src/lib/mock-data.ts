export type ProductAvailability = "Ready to ship" | "Available on request" | "Planned";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  description: string;
  price: number;
  availability: ProductAvailability;
  kind: "cleaning" | "kitchen" | "beauty" | "bundle" | "imported";
  badge?: string;
  isBundle?: boolean;
  details: string[];
};

export const categories = [
  { slug: "home-cleaning", name: "Home Cleaning", eyebrow: "Fresh spaces", kind: "cleaning" as const, description: "Considered tools for a cleaner, calmer home." },
  { slug: "kitchen-preparation", name: "Kitchen Preparation", eyebrow: "Prep with ease", kind: "kitchen" as const, description: "Practical helpers for everyday cooking rituals." },
  { slug: "beauty-shapewear", name: "Beauty & Shapewear", eyebrow: "Feel like yourself", kind: "beauty" as const, description: "Small luxuries and considered essentials for your routine." },
  { slug: "mens-grooming", name: "Men's Grooming", eyebrow: "Coming later", kind: "imported" as const, description: "A future edit of grooming essentials, coming soon." },
];

export const products: Product[] = [
  {
    id: "sample-scrubber-kit",
    slug: "sample-home-cleaning-kit",
    name: "Sample Home Cleaning Kit",
    category: "Home Cleaning",
    categorySlug: "home-cleaning",
    description: "A sample bundle concept built around an electric spin scrubber and considered cleaning accessories.",
    price: 0,
    availability: "Available on request",
    kind: "bundle",
    badge: "Sample bundle",
    isBundle: true,
    details: ["Product composition to be confirmed", "Final price and availability to be confirmed", "Illustrative storefront content only"],
  },
  {
    id: "sample-chopper-kit",
    slug: "sample-kitchen-prep-kit",
    name: "Sample Kitchen Prep Kit",
    category: "Kitchen Preparation",
    categorySlug: "kitchen-preparation",
    description: "A sample prep set centred around a mini chopper and useful kitchen accessories.",
    price: 0,
    availability: "Available on request",
    kind: "bundle",
    badge: "Sample bundle",
    isBundle: true,
    details: ["Product composition to be confirmed", "Final price and availability to be confirmed", "Illustrative storefront content only"],
  },
  {
    id: "sample-beauty-edit",
    slug: "sample-beauty-body-care-edit",
    name: "Sample Beauty & Body-Care Edit",
    category: "Beauty & Shapewear",
    categorySlug: "beauty-shapewear",
    description: "A sample edit of hair accessories, skincare, shapewear and body-care essentials.",
    price: 0,
    availability: "Available on request",
    kind: "bundle",
    badge: "Sample bundle",
    isBundle: true,
    details: ["Product composition to be confirmed", "Final price and availability to be confirmed", "Illustrative storefront content only"],
  },
  {
    id: "sample-spin-scrubber",
    slug: "sample-electric-spin-scrubber",
    name: "Sample Electric Spin Scrubber",
    category: "Home Cleaning",
    categorySlug: "home-cleaning",
    description: "A placeholder product detail for a rechargeable cleaning tool.",
    price: 0,
    availability: "Available on request",
    kind: "cleaning",
    details: ["Variant details to be confirmed", "Supplier and stock data not connected", "Illustrative storefront content only"],
  },
  {
    id: "sample-mini-chopper",
    slug: "sample-mini-chopper",
    name: "Sample Mini Chopper",
    category: "Kitchen Preparation",
    categorySlug: "kitchen-preparation",
    description: "A placeholder product detail for a compact kitchen prep appliance.",
    price: 0,
    availability: "Available on request",
    kind: "kitchen",
    details: ["Variant details to be confirmed", "Supplier and stock data not connected", "Illustrative storefront content only"],
  },
  {
    id: "sample-sculpting-edit",
    slug: "sample-sculpting-edit",
    name: "Sample Sculpting Edit",
    category: "Beauty & Shapewear",
    categorySlug: "beauty-shapewear",
    description: "A placeholder edit for shapewear sizing and colour variations.",
    price: 0,
    availability: "Available on request",
    kind: "beauty",
    details: ["Size and colour variants to be confirmed", "Supplier and stock data not connected", "Illustrative storefront content only"],
  },
  {
    id: "sample-discovery-item",
    slug: "sample-imported-discovery",
    name: "Sample Imported Discovery",
    category: "Imported discoveries",
    categorySlug: "imported-discoveries",
    description: "A placeholder for carefully selected imported products sourced on demand.",
    price: 0,
    availability: "Available on request",
    kind: "imported",
    badge: "On demand",
    details: ["Supplier availability is rechecked before payment", "Shipping estimate shown at checkout", "Illustrative storefront content only"],
  },
];

export const getProduct = (slug: string) => products.find((product) => product.slug === slug);
export const getCategory = (slug: string) => categories.find((category) => category.slug === slug);

export const formatNaira = (amount: number) =>
  amount === 0 ? "Price to be confirmed" : new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
