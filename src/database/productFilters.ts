export interface ProductFilterInput {
  frameShape?: string;
  material?: string;
  color?: string;
  gender?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  search?: string;
  category?: string;
  sort?: string;
}

export function buildProductFilter(input: ProductFilterInput): Record<string, unknown> {
  const filter: Record<string, unknown> = {};

  for (const [field, value] of Object.entries({
    frameShape: input.frameShape,
    material: input.material,
    color: input.color,
    gender: input.gender,
    brand: input.brand,
    category: input.category,
  })) {
    if (value) {
      filter[field] = value;
    }
  }

  const minPrice = input.minPrice ? Number(input.minPrice) : undefined;
  const maxPrice = input.maxPrice ? Number(input.maxPrice) : undefined;
  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (minPrice !== undefined && Number.isFinite(minPrice)) priceFilter.$gte = minPrice;
    if (maxPrice !== undefined && Number.isFinite(maxPrice)) priceFilter.$lte = maxPrice;
    filter.price = priceFilter;
  }

  if (input.search) {
    const escaped = input.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: escaped, $options: "i" } },
      { brand: { $regex: escaped, $options: "i" } },
      { sku: { $regex: escaped, $options: "i" } },
    ];
  }

  return filter;
}

export function buildProductSort(sort?: string): Record<string, 1 | -1> {
  switch (sort) {
    case "price_asc":
      return { price: 1 };
    case "price_desc":
      return { price: -1 };
    case "newest":
      return { createdAt: -1 };
    default:
      return { createdAt: -1 };
  }
}
