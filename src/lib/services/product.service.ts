import { connectMongoDB } from "@/lib/mongodb";
import Product, { type IProductDocument } from "@/models/Product";
import Order from "@/models/Order";
import type { IProduct } from "@/types";
import type { ProductFormValues } from "@/lib/validations/product.schema";

function serializeProduct(doc: IProductDocument): IProduct {
  return {
    _id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    price: doc.price,
    compareAtPrice: doc.compareAtPrice,
    category: doc.category,
    subCategory: doc.subCategory,
    brand: doc.brand,
    images: doc.images ?? [],
    variants: doc.variants ?? [],
    stock: doc.stock,
    rating: doc.rating ?? 0,
    numReviews: doc.numReviews ?? 0,
    featured: doc.featured ?? false,
    isActive: doc.isActive ?? true,
    createdAt: doc.createdAt?.toISOString(),
    updatedAt: doc.updatedAt?.toISOString(),
  };
}

export interface ProductFilterOptions {
  category?: string;
  subCategory?: string;
  brand?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  featured?: boolean;
  includeInactive?: boolean;
  page?: number;
  limit?: number;
}

export interface PaginatedProducts {
  products: IProduct[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function getProductsPaginated(
  filters: ProductFilterOptions = {}
): Promise<PaginatedProducts> {
  await connectMongoDB();
  const query: Record<string, unknown> = {};

  if (!filters.includeInactive) {
    query.isActive = { $ne: false };
  }
  if (filters.category) {
    query.category = { $regex: new RegExp(`^${filters.category}$`, "i") };
  }
  if (filters.subCategory) {
    query.subCategory = { $regex: new RegExp(`^${filters.subCategory}$`, "i") };
  }
  if (filters.brand) {
    query.brand = { $regex: new RegExp(`^${filters.brand}$`, "i") };
  }
  if (filters.featured) {
    query.featured = true;
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const priceQuery: Record<string, number> = {};
    if (filters.minPrice !== undefined) priceQuery.$gte = filters.minPrice;
    if (filters.maxPrice !== undefined) priceQuery.$lte = filters.maxPrice;
    query.price = priceQuery;
  }
  if (filters.search) {
    query.$or = [
      { name: { $regex: filters.search, $options: "i" } },
      { description: { $regex: filters.search, $options: "i" } },
      { category: { $regex: filters.search, $options: "i" } },
      { brand: { $regex: filters.search, $options: "i" } },
    ];
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  switch (filters.sort) {
    case "price-asc":
      sortObj = { price: 1 };
      break;
    case "price-desc":
      sortObj = { price: -1 };
      break;
    case "rating":
      sortObj = { rating: -1 };
      break;
    case "newest":
    default:
      sortObj = { createdAt: -1 };
      break;
  }

  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.max(1, filters.limit ?? 12);
  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    Product.find(query).sort(sortObj).skip(skip).limit(limit).exec(),
    Product.countDocuments(query),
  ]);

  return {
    products: docs.map(serializeProduct),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getProducts(
  filters?: ProductFilterOptions
): Promise<IProduct[]> {
  const res = await getProductsPaginated({
    ...filters,
    limit: filters?.limit ?? 100,
  });
  return res.products;
}

export async function getProductById(id: string): Promise<IProduct | null> {
  await connectMongoDB();
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    const bySlug = await Product.findOne({ slug: id });
    return bySlug ? serializeProduct(bySlug) : null;
  }
  const doc = await Product.findById(id);
  return doc ? serializeProduct(doc) : null;
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<IProduct[]> {
  await connectMongoDB();
  const docs = await Product.find({
    _id: { $ne: productId },
    category: { $regex: new RegExp(`^${category}$`, "i") },
    isActive: { $ne: false },
  })
    .limit(limit)
    .exec();
  return docs.map(serializeProduct);
}

export async function createProduct(data: ProductFormValues): Promise<IProduct> {
  await connectMongoDB();
  const doc = await Product.create(data);
  return serializeProduct(doc);
}

export async function updateProduct(
  id: string,
  data: Partial<ProductFormValues>
): Promise<IProduct | null> {
  await connectMongoDB();
  const doc = await Product.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
  return doc ? serializeProduct(doc) : null;
}

export async function deleteProduct(id: string): Promise<{ deleted: boolean; softDeleted: boolean }> {
  await connectMongoDB();
  const hasOrders = await Order.exists({ "items.productId": id });
  if (hasOrders) {
    const updated = await Product.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );
    return { deleted: Boolean(updated), softDeleted: true };
  }
  const result = await Product.findByIdAndDelete(id);
  return { deleted: Boolean(result), softDeleted: false };
}

export async function getCategories(): Promise<string[]> {
  await connectMongoDB();
  return Product.distinct("category", { isActive: { $ne: false } });
}

export async function getFilterMeta(): Promise<{
  categories: string[];
  subCategories: string[];
  brands: string[];
}> {
  await connectMongoDB();
  const [categories, subCategories, brands] = await Promise.all([
    Product.distinct("category", { isActive: { $ne: false } }),
    Product.distinct("subCategory", {
      isActive: { $ne: false },
      subCategory: { $nin: [null, ""] },
    }),
    Product.distinct("brand", {
      isActive: { $ne: false },
      brand: { $nin: [null, ""] },
    }),
  ]);
  return { categories, subCategories, brands };
}
