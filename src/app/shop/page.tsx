import { ListingPage } from "@/components/storefront";
import { products } from "@/lib/mock-data";

export default function ShopPage() {
  return <ListingPage eyebrow="The complete collection" title="Find your next everyday favourite." description="Explore practical home essentials, kitchen helpers, personal-care products and thoughtful discoveries selected to make everyday living easier. Browse the 8G Mart collection for the routines, spaces and moments that matter." items={products} />;
}
