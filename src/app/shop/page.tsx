import { ListingPage } from "@/components/storefront";
import { products } from "@/lib/mock-data";

export default function ShopPage() { return <ListingPage eyebrow="The full edit" title="Shop all" description="A temporary preview of the 8G Mart catalogue — practical products and considered bundles for everyday living." items={products} />; }
