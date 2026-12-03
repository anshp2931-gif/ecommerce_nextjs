import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(2, "Product name must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(
      /^[a-z0-9-]+$/,
      "Slug must contain lowercase letters, numbers, or hyphens"
    ),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().min(0, "Price must be 0 or greater"),
  compareAtPrice: z.coerce.number().min(0).optional(),
  category: z.string().min(2, "Category is required"),
  subCategory: z.string().optional(),
  brand: z.string().optional(),
  images: z.array(z.string().min(1)).default([]),
  variants: z.array(z.string().min(1)).default([]),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative").default(0),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export type ProductFormValues = z.infer<typeof productSchema>;
