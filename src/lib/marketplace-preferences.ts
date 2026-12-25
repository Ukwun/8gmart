type CategorizableProduct = { categorySlug: string };

export function selectPersonalizedProducts<T extends CategorizableProduct>(
  catalogue: T[],
  interests: string[],
): T[] {
  const groups = interests.map((interest) => catalogue.filter((product) => product.categorySlug === interest));
  const productCount = Math.max(0, ...groups.map((group) => group.length));
  const preferred = Array.from({ length: productCount }, (_, index) =>
    groups.flatMap((group) => group[index] ? [group[index]] : []),
  ).flat();
  return (preferred.length ? preferred : catalogue).slice(0, 4);
}
