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
  { slug: "home-cleaning", name: "Home Cleaning", eyebrow: "Fresh spaces, easier routines", kind: "cleaning" as const, description: "A cleaner space. A little more time for yourself." },
  { slug: "kitchen-preparation", name: "Kitchen Preparation", eyebrow: "Prepare with ease", kind: "kitchen" as const, description: "Less preparation stress. More enjoyment around the table." },
  { slug: "beauty-shapewear", name: "Beauty & Personal Care", eyebrow: "Your routine, your moment", kind: "beauty" as const, description: "Because taking care of yourself should feel good." },
  { slug: "mens-grooming", name: "Men's Grooming", eyebrow: "The well-groomed edit", kind: "imported" as const, description: "Look sharp. Feel ready." },
];

export const products: Product[] = [
  {
    id: "sample-scrubber-kit",
    slug: "sample-home-cleaning-kit",
    name: "Sample Home Cleaning Kit",
    category: "Home Cleaning",
    categorySlug: "home-cleaning",
    description: "A practical cleaning edit designed to help make everyday home care feel less like a chore.",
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
    description: "Useful kitchen helpers designed to simplify preparation and make everyday cooking more enjoyable.",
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
    description: "Personal-care essentials and everyday beauty finds for a routine that feels comfortable and completely yours.",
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
    description: "A cordless cleaning tool designed to assist with repetitive household scrubbing across suitable surfaces.",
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
    description: "A compact kitchen helper designed to make everyday preparation feel more manageable.",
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
    description: "A considered shapewear edit designed around everyday comfort, fit and confidence.",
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
    description: "Useful discoveries sourced on demand for customers looking for something different and worth having.",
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
