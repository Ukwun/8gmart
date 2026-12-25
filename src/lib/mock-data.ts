export type ProductAvailability = "Ready to ship" | "Available on request" | "Planned";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  description: string;
  price: number | null;
  availability: ProductAvailability;
  kind: "cleaning" | "kitchen" | "beauty" | "bundle" | "imported";
  badge?: string;
  image?: { src: string; alt: string };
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
  ...[
    ["electric-spin-scrubber", "Electric spin scrubber", "home-cleaning", "cleaning"],
    ["interchangeable-brush-heads", "Interchangeable brush heads", "home-cleaning", "cleaning"],
    ["hand-scrub-brush", "Hand scrub brush", "home-cleaning", "cleaning"],
    ["microfiber-cloths", "Microfiber cloths", "home-cleaning", "cleaning"],
    ["cleaning-gloves", "Cleaning gloves", "home-cleaning", "cleaning"],
    ["detailing-brush", "Detailing brush", "home-cleaning", "cleaning"],
    ["sponge", "Sponge", "home-cleaning", "cleaning"],
    ["body-lotion-bottle", "Body lotion bottle", "beauty-shapewear", "beauty"],
    ["shower-gel-bottle", "Shower gel bottle", "beauty-shapewear", "beauty"],
    ["body-scrub-container", "Body scrub container", "beauty-shapewear", "beauty"],
    ["shea-butter-jar", "Shea butter jar", "beauty-shapewear", "beauty"],
    ["cosmetic-cream-jar", "Cosmetic cream jar", "beauty-shapewear", "beauty"],
    ["hair-mist-spray", "Hair mist spray", "beauty-shapewear", "beauty"],
    ["satin-bonnet", "Satin bonnet", "beauty-shapewear", "beauty"],
    ["waist-trainer", "Waist trainer", "beauty-shapewear", "beauty"],
    ["hairbrush", "Hairbrush", "beauty-shapewear", "beauty"],
    ["satin-hair-scrunchies", "Satin hair scrunchies", "beauty-shapewear", "beauty"],
    ["hair-clips", "Hair clips", "beauty-shapewear", "beauty"],
    ["cotton-pads", "Cotton pads", "beauty-shapewear", "beauty"],
    ["towels", "Towels", "beauty-shapewear", "beauty"],
  ].map(([id, name, categorySlug, kind]) => ({
    id: `planned-${id}`,
    slug: `planned-${id}`,
    name,
    category: categorySlug === "home-cleaning" ? "Home Cleaning" : "Beauty & Personal Care",
    categorySlug,
    description: "Planned catalogue item. Product details, pricing and availability will be confirmed before launch.",
    price: 0,
    availability: "Available on request" as ProductAvailability,
    kind: kind as Product["kind"],
    badge: "Planned item",
    details: ["Product specifications to be confirmed", "Price and availability to be confirmed", "Illustrative storefront content only"],
  } as Product)),
  ...[
    ["electric-food-chopper", "Electric Mini Food Chopper"],
    ["food-containers", "Plastic Food Storage Containers"],
    ["vegetable-slicer", "Mandoline Vegetable Slicer"],
    ["cutting-boards", "Wooden Kitchen Cutting Boards"],
    ["knife-block", "Kitchen Knife Block Set"],
    ["kitchen-knives", "Chef Knife Set"],
    ["kitchen-scissors", "Kitchen scissors"],
    ["cooking-utensils", "Black Silicone Kitchen Utensils"],
    ["measuring-cups", "Colorful Measuring Cups and Spoons"],
    ["kitchen-whisk", "Kitchen Balloon Whisk"],
    ["vegetable-grater", "Vegetable grater"],
  ].map(([id, name]) => ({
    id: `planned-${id}`,
    slug: `planned-${id}`,
    name,
    category: "Kitchen Preparation",
    categorySlug: "kitchen-preparation",
    description: "Planned catalogue item. Product details, pricing and availability will be confirmed before launch.",
    price: 0,
    availability: "Available on request" as ProductAvailability,
    kind: "kitchen" as const,
    badge: "Planned item",
    details: ["Product specifications to be confirmed", "Price and availability to be confirmed", "Illustrative storefront content only"],
  } as Product)),
  ...[
    ["electric-hair-trimmer", "Professional Cordless Hair Trimmer"],
    ["men-body-wash", "Men Body Wash Bottle"],
    ["men-face-wash", "Men Facial Cleanser Tube"],
    ["men-deodorant", "Men Deodorant"],
    ["styling-cream", "Hair Styling Cream Jar"],
    ["aftershave-balm", "Aftershave Balm Cosmetic Jar"],
    ["toiletry-bag", "Men's Black Travel Toiletry Bag"],
    ["shaving-razor", "Men's Safety Razor"],
    ["shaving-brush", "Men's Shaving Brush"],
    ["men-hair-comb", "Men's Hair Comb"],
    ["nail-clippers", "Stainless Steel Nail Clippers"],
    ["mens-towels", "Towels"],
  ].map(([id, name]) => ({
    id: `planned-${id}`,
    slug: `planned-${id}`,
    name,
    category: "Men's Grooming",
    categorySlug: "mens-grooming",
    description: "Planned catalogue item. Product details, pricing and availability will be confirmed before launch.",
    price: 0,
    availability: "Available on request" as ProductAvailability,
    kind: "imported" as const,
    badge: "Planned item",
    details: ["Product specifications to be confirmed", "Price and availability to be confirmed", "Illustrative storefront content only"],
  } as Product)),
];

export const getProduct = (slug: string) => products.find((product) => product.slug === slug);
export const getCategory = (slug: string) => categories.find((category) => category.slug === slug);

export const formatNaira = (amount: number | null) =>
  amount === null || amount === 0 ? "Price to be confirmed" : new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
